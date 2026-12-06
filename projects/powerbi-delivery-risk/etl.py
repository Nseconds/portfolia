"""
Olist delivery-risk ETL + ML
----------------------------
Turns the 8 raw Olist CSVs into a Power BI-ready star schema, and adds an ML
"late-delivery risk" score that is computed only from facts known when the
order is placed (so it could be used to warn customers / reroute in advance).

    pip install -r requirements.txt
    python etl.py            # writes data/model/*.csv + docs/model_report.json

Output tables (load these into Power BI):
    fact_orders.csv        one row per order (grain: order)
    fact_order_items.csv   one row per item   (grain: order line)
    dim_date.csv           calendar 2016-2018
    dim_customer.csv       customer city/state/region
    dim_seller.csv         seller city/state/region
    dim_product.csv        product category (English) + size/weight
    dim_state.csv          27 Brazilian states with region and lat/lon
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import average_precision_score, roc_auc_score

ROOT = Path(__file__).parent
RAW, OUT, DOCS = ROOT / "data/raw", ROOT / "data/model", ROOT / "docs"
OUT.mkdir(parents=True, exist_ok=True)
DOCS.mkdir(exist_ok=True)

# State -> (name, region, lat, lon) — capitals' approximate coordinates for map visuals
STATES = {
    "AC": ("Acre", "North", -9.97, -67.81), "AL": ("Alagoas", "Northeast", -9.67, -35.74),
    "AM": ("Amazonas", "North", -3.12, -60.02), "AP": ("Amapá", "North", 0.03, -51.07),
    "BA": ("Bahia", "Northeast", -12.97, -38.50), "CE": ("Ceará", "Northeast", -3.73, -38.52),
    "DF": ("Distrito Federal", "Center-West", -15.79, -47.88), "ES": ("Espírito Santo", "Southeast", -20.32, -40.34),
    "GO": ("Goiás", "Center-West", -16.68, -49.25), "MA": ("Maranhão", "Northeast", -2.53, -44.30),
    "MG": ("Minas Gerais", "Southeast", -19.92, -43.94), "MS": ("Mato Grosso do Sul", "Center-West", -20.44, -54.65),
    "MT": ("Mato Grosso", "Center-West", -15.60, -56.10), "PA": ("Pará", "North", -1.46, -48.49),
    "PB": ("Paraíba", "Northeast", -7.12, -34.86), "PE": ("Pernambuco", "Northeast", -8.05, -34.88),
    "PI": ("Piauí", "Northeast", -5.09, -42.80), "PR": ("Paraná", "South", -25.43, -49.27),
    "RJ": ("Rio de Janeiro", "Southeast", -22.91, -43.17), "RN": ("Rio Grande do Norte", "Northeast", -5.79, -35.21),
    "RO": ("Rondônia", "North", -8.76, -63.90), "RR": ("Roraima", "North", 2.82, -60.67),
    "RS": ("Rio Grande do Sul", "South", -30.03, -51.23), "SC": ("Santa Catarina", "South", -27.59, -48.55),
    "SE": ("Sergipe", "Northeast", -10.91, -37.07), "SP": ("São Paulo", "Southeast", -23.55, -46.63),
    "TO": ("Tocantins", "North", -10.18, -48.33),
}


def read(name: str, **kw) -> pd.DataFrame:
    return pd.read_csv(RAW / f"{name}.csv", **kw)


def haversine(lat1, lon1, lat2, lon2):
    r = np.radians
    a = np.sin(r(lat2 - lat1) / 2) ** 2 + np.cos(r(lat1)) * np.cos(r(lat2)) * np.sin(r(lon2 - lon1) / 2) ** 2
    return 6371 * 2 * np.arcsin(np.sqrt(a))


def main() -> None:
    ts = ["order_purchase_timestamp", "order_approved_at", "order_delivered_carrier_date",
          "order_delivered_customer_date", "order_estimated_delivery_date"]
    orders = read("olist_orders_dataset", parse_dates=ts)
    items = read("olist_order_items_dataset", parse_dates=["shipping_limit_date"])
    pays = read("olist_order_payments_dataset")
    reviews = read("olist_order_reviews_dataset", parse_dates=["review_creation_date"])
    customers = read("olist_customers_dataset")
    sellers = read("olist_sellers_dataset")
    products = read("olist_products_dataset")
    cat_en = read("product_category_name_translation")

    # ---------------- dimensions
    dim_state = pd.DataFrame([(k, *v) for k, v in STATES.items()], columns=["state", "state_name", "region", "lat", "lon"])

    products = products.merge(cat_en, on="product_category_name", how="left")
    products["category"] = (products["product_category_name_english"].fillna(products["product_category_name"]).fillna("unknown")
                            .str.replace("_", " ").str.title())
    products["volume_cm3"] = products["product_length_cm"] * products["product_height_cm"] * products["product_width_cm"]
    dim_product = products[["product_id", "category", "product_weight_g", "volume_cm3", "product_photos_qty"]].rename(
        columns={"product_weight_g": "weight_g", "product_photos_qty": "photos"})

    dim_customer = customers.drop_duplicates("customer_id")[["customer_id", "customer_unique_id", "customer_city", "customer_state"]]
    dim_customer = dim_customer.rename(columns={"customer_city": "city", "customer_state": "state"})
    dim_customer["city"] = dim_customer["city"].str.title()
    dim_seller = sellers.rename(columns={"seller_city": "city", "seller_state": "state"})[["seller_id", "city", "state"]]
    dim_seller["city"] = dim_seller["city"].str.title()

    # ---------------- item-level fact
    fi = items.merge(dim_product[["product_id", "category", "weight_g", "volume_cm3"]], on="product_id", how="left")
    fi = fi.merge(dim_seller[["seller_id", "state"]].rename(columns={"state": "seller_state"}), on="seller_id", how="left")
    fact_items = fi[["order_id", "order_item_id", "product_id", "seller_id", "category", "price", "freight_value", "shipping_limit_date"]].copy()
    fact_items["line_revenue"] = fact_items["price"] + fact_items["freight_value"]

    # ---------------- order-level fact
    agg = fi.groupby("order_id").agg(
        items=("order_item_id", "count"), product_value=("price", "sum"), freight=("freight_value", "sum"),
        weight_g=("weight_g", "sum"), volume_cm3=("volume_cm3", "sum"), sellers=("seller_id", "nunique"),
        main_seller=("seller_id", "first"), seller_state=("seller_state", "first"), main_category=("category", "first"),
        shipping_limit=("shipping_limit_date", "max"),
    ).reset_index()
    pay = pays.groupby("order_id").agg(paid=("payment_value", "sum"), installments=("payment_installments", "max"),
                                       payment_type=("payment_type", lambda s: s.value_counts().index[0])).reset_index()
    rev = (reviews.sort_values("review_creation_date").drop_duplicates("order_id", keep="last")
           [["order_id", "review_score", "review_comment_message"]])
    rev["has_comment"] = rev.pop("review_comment_message").notna().astype(int)

    f = (orders.merge(agg, on="order_id", how="inner").merge(pay, on="order_id", how="left").merge(rev, on="order_id", how="left")
         .merge(dim_customer[["customer_id", "state"]].rename(columns={"state": "customer_state"}), on="customer_id", how="left"))

    d = f["order_delivered_customer_date"]
    f["purchase_date"] = f["order_purchase_timestamp"].dt.normalize()
    f["promised_days"] = (f["order_estimated_delivery_date"] - f["order_purchase_timestamp"]).dt.total_seconds() / 86400
    f["approval_hours"] = (f["order_approved_at"] - f["order_purchase_timestamp"]).dt.total_seconds() / 3600
    f["handling_days"] = (f["order_delivered_carrier_date"] - f["order_approved_at"]).dt.total_seconds() / 86400
    f["transit_days"] = (d - f["order_delivered_carrier_date"]).dt.total_seconds() / 86400
    f["delivery_days"] = (d - f["order_purchase_timestamp"]).dt.total_seconds() / 86400
    f["days_vs_promise"] = (d.dt.normalize() - f["order_estimated_delivery_date"].dt.normalize()).dt.days
    f["is_delivered"] = (f["order_status"].eq("delivered") & d.notna()).astype(int)
    f["is_late"] = np.where(f["is_delivered"] == 1, (f["days_vs_promise"] > 0).astype(int), np.nan)
    f["seller_shipped_late"] = np.where(f["order_delivered_carrier_date"].notna(),
                                        (f["order_delivered_carrier_date"] > f["shipping_limit"]).astype(int), np.nan)
    f["same_state"] = (f["customer_state"] == f["seller_state"]).astype(int)
    geo = dim_state.set_index("state")
    f["distance_km"] = haversine(f["seller_state"].map(geo["lat"]), f["seller_state"].map(geo["lon"]),
                                 f["customer_state"].map(geo["lat"]), f["customer_state"].map(geo["lon"])).round(0)
    f["freight_ratio"] = (f["freight"] / f["product_value"].replace(0, np.nan)).round(4)
    f["route"] = f["seller_state"] + " → " + f["customer_state"]
    dv = f["days_vs_promise"]
    f["lateness_bucket"] = np.select(
        [f["is_delivered"] == 0, dv <= -15, dv <= -8, dv <= 0, dv <= 3, dv <= 7],
        ["Not delivered", "1. Early 15+ days", "2. Early 8-14 days", "3. Early 0-7 days", "4. Late 1-3 days", "5. Late 4-7 days"],
        "6. Late 8+ days")

    # ---------------- ML: late-delivery risk, using only what is known at purchase time
    feats = ["promised_days", "distance_km", "same_state", "freight", "freight_ratio", "product_value", "items", "sellers",
             "weight_g", "volume_cm3", "installments", "month", "weekday", "hour", "customer_state", "seller_state", "main_category",
             "payment_type"]
    f["month"] = f["order_purchase_timestamp"].dt.month
    f["weekday"] = f["order_purchase_timestamp"].dt.weekday
    f["hour"] = f["order_purchase_timestamp"].dt.hour
    cats = ["customer_state", "seller_state", "main_category", "payment_type"]
    X = f[feats].copy()
    for c in cats:
        X[c] = X[c].astype("category")
    lab = f["is_late"].notna()
    cut = pd.Timestamp("2018-04-01")  # temporal split: train on the past, test on the future
    tr = lab & (f["order_purchase_timestamp"] < cut)
    te = lab & (f["order_purchase_timestamp"] >= cut)
    model = HistGradientBoostingClassifier(max_iter=400, learning_rate=0.05, max_leaf_nodes=31, l2_regularization=1.0,
                                           categorical_features="from_dtype", class_weight="balanced", random_state=7)
    model.fit(X[tr], f.loc[tr, "is_late"].astype(int))
    p_te = model.predict_proba(X[te])[:, 1]
    y_te = f.loc[te, "is_late"].astype(int)
    auc, ap = roc_auc_score(y_te, p_te), average_precision_score(y_te, p_te)
    top = pd.Series(p_te).rank(pct=True).values >= 0.9
    top_rate = float(y_te.values[top].mean())
    report = {
        "train_orders": int(tr.sum()), "test_orders": int(te.sum()), "split": f"train < {cut.date()} <= test",
        "late_rate_test": round(float(y_te.mean()), 4), "roc_auc": round(auc, 3), "average_precision": round(ap, 3),
        "late_rate_in_top10pct_risk": round(top_rate, 4), "lift_top10pct": round(top_rate / float(y_te.mean()), 2),
        "features": feats,
    }
    # final model on all labelled data -> score every order
    model.fit(X[lab], f.loc[lab, "is_late"].astype(int))
    f["late_risk"] = model.predict_proba(X)[:, 1].round(4)
    # bands by rank (scores use class weighting, so they rank orders well but are not calibrated probabilities)
    pct = f["late_risk"].rank(pct=True)
    f["risk_band"] = np.select([pct >= 0.9, pct >= 0.7], ["High", "Medium"], "Low")
    f["late_risk_out_of_time"] = np.nan
    f.loc[te, "late_risk_out_of_time"] = p_te.round(4)  # honest scores for the test period

    keep = ["order_id", "customer_id", "main_seller", "order_status", "purchase_date", "order_purchase_timestamp",
            "order_estimated_delivery_date", "order_delivered_customer_date", "customer_state", "seller_state", "route",
            "same_state", "distance_km", "main_category", "items", "sellers", "product_value", "freight", "freight_ratio", "paid",
            "payment_type", "installments", "promised_days", "approval_hours", "handling_days", "transit_days", "delivery_days",
            "days_vs_promise", "lateness_bucket", "is_delivered", "is_late", "seller_shipped_late", "review_score", "has_comment", "late_risk",
            "risk_band", "late_risk_out_of_time"]
    fact = f[keep].rename(columns={"main_seller": "seller_id", "order_purchase_timestamp": "purchased_at",
                                   "order_estimated_delivery_date": "promised_date", "order_delivered_customer_date": "delivered_at"})
    for c in ["promised_days", "approval_hours", "handling_days", "transit_days", "delivery_days"]:
        fact[c] = fact[c].round(2)

    dates = pd.date_range("2016-09-01", "2018-12-31")
    dim_date = pd.DataFrame({"date": dates})
    dim_date["year"] = dates.year
    dim_date["quarter"] = "Q" + dates.quarter.astype(str)
    dim_date["month_num"] = dates.month
    dim_date["month"] = dates.strftime("%b")
    dim_date["year_month"] = dates.strftime("%Y-%m")
    dim_date["weekday_num"] = dates.weekday + 1
    dim_date["weekday"] = dates.strftime("%a")
    dim_date["is_weekend"] = (dates.weekday >= 5).astype(int)

    for name, df in [("fact_orders", fact), ("fact_order_items", fact_items), ("dim_date", dim_date), ("dim_customer", dim_customer),
                     ("dim_seller", dim_seller), ("dim_product", dim_product), ("dim_state", dim_state)]:
        df.to_csv(OUT / f"{name}.csv", index=False, date_format="%Y-%m-%d %H:%M:%S")
        print(f"{name:18} {len(df):>7,} rows")

    # headline numbers for the README (computed, not typed)
    dl = fact[fact.is_delivered == 1]
    report["headlines"] = {
        "orders": int(len(fact)), "delivered": int(len(dl)), "revenue_brl": round(float(fact.paid.sum()), 0),
        "late_rate": round(float(dl.is_late.mean()), 4),
        "avg_review_on_time": round(float(dl.loc[dl.is_late == 0, "review_score"].mean()), 2),
        "avg_review_late": round(float(dl.loc[dl.is_late == 1, "review_score"].mean()), 2),
        "one_star_share_on_time": round(float((dl.loc[dl.is_late == 0, "review_score"] == 1).mean()), 4),
        "one_star_share_late": round(float((dl.loc[dl.is_late == 1, "review_score"] == 1).mean()), 4),
        "avg_delivery_days": round(float(dl.delivery_days.mean()), 1), "avg_promised_days": round(float(dl.promised_days.mean()), 1),
        "late_rate_same_state": round(float(dl.loc[dl.same_state == 1, "is_late"].mean()), 4),
        "late_rate_cross_state": round(float(dl.loc[dl.same_state == 0, "is_late"].mean()), 4),
        "late_rate_when_seller_shipped_late": round(float(dl.loc[dl.seller_shipped_late == 1, "is_late"].mean()), 4),
        "late_rate_when_seller_on_time": round(float(dl.loc[dl.seller_shipped_late == 0, "is_late"].mean()), 4),
        "worst_states_late_rate": dl.groupby("customer_state").is_late.mean().sort_values(ascending=False).head(5).round(3).to_dict(),
        "nov_2017_black_friday_late_rate": round(float(dl[dl.purchased_at.dt.strftime("%Y-%m") == "2017-11"].is_late.mean()), 4),
    }
    (DOCS / "model_report.json").write_text(json.dumps(report, indent=2, ensure_ascii=False))
    print(json.dumps({k: v for k, v in report.items() if k != "features"}, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
