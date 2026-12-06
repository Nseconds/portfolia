"""Render PNG previews of the 4 dashboard pages from the model tables (a guide for building them in Power BI)."""
import json
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

ROOT = Path(__file__).parent
M = ROOT / "data/model"
OUT = ROOT / "docs/preview"
OUT.mkdir(parents=True, exist_ok=True)
C = {"blue": "#2E5EAA", "amber": "#F2A541", "red": "#D64550", "green": "#2E9E6A", "grey": "#9AA5B1", "ink": "#1F2933", "bg": "#F5F7FA"}
plt.rcParams.update({"font.family": "DejaVu Sans", "axes.spines.top": False, "axes.spines.right": False, "axes.titleweight": "bold",
                     "axes.titlesize": 11, "axes.labelsize": 9, "xtick.labelsize": 8, "ytick.labelsize": 8, "axes.edgecolor": "#CBD2D9"})

f = pd.read_csv(M / "fact_orders.csv", parse_dates=["purchase_date"])
st = pd.read_csv(M / "dim_state.csv")
d = f[f.is_delivered == 1].copy()
d["ym"] = d.purchase_date.dt.to_period("M").dt.to_timestamp()
d = d[(d.ym >= "2017-01-01") & (d.ym <= "2018-08-01")]


def page(title, subtitle):
    fig = plt.figure(figsize=(16, 9), facecolor=C["bg"])
    fig.text(0.03, 0.95, title, fontsize=20, weight="bold", color=C["ink"])
    fig.text(0.03, 0.915, subtitle, fontsize=11, color="#52606D")
    fig.text(0.97, 0.02, "Preview rendered in Python from the same tables. Build it in Power BI with docs/BUILD_GUIDE.md",
             ha="right", fontsize=8, color="#7B8794")
    return fig


def card(fig, x, y, label, value, color=C["ink"]):
    ax = fig.add_axes([x, y, 0.17, 0.1])
    ax.set_facecolor("white"); ax.set_xticks([]); ax.set_yticks([])
    for s in ax.spines.values():
        s.set_visible(True); s.set_color("#E4E7EB")
    ax.text(0.06, 0.62, value, fontsize=22, weight="bold", color=color, transform=ax.transAxes)
    ax.text(0.06, 0.2, label, fontsize=9.5, color="#52606D", transform=ax.transAxes)


def pct(x):
    return f"{x * 100:.1f}%"


# ---------------- Page 1: Executive overview
late = d.is_late.mean()
fig = page("Delivery Promise Overview", f"{len(d):,} delivered orders · Jan 2017 to Aug 2018 · Olist marketplace, Brazil")
card(fig, 0.03, 0.78, "Revenue (BRL)", f"{f.paid.sum() / 1e6:.2f} M")
card(fig, 0.22, 0.78, "On-time rate", pct(1 - late), C["green"])
card(fig, 0.41, 0.78, "Avg review (1-5)", f"{d.review_score.mean():.2f}")
card(fig, 0.60, 0.78, "Review: on time vs late", f"{d[d.is_late == 0].review_score.mean():.1f} vs {d[d.is_late == 1].review_score.mean():.1f}", C["red"])
card(fig, 0.79, 0.78, "Promised vs actual days", f"{d.promised_days.mean():.0f} vs {d.delivery_days.mean():.0f}")
ax = fig.add_axes([0.04, 0.1, 0.55, 0.58])
m = d.groupby("ym").agg(late=("is_late", "mean"), n=("order_id", "size"))
ax2 = ax.twinx()
ax2.bar(m.index, m.n, width=20, color=C["blue"], alpha=0.18)
ax2.set_ylabel("Delivered orders", color=C["grey"]); ax2.spines["top"].set_visible(False)
ax.plot(m.index, m.late * 100, color=C["red"], lw=2.5, marker="o", ms=4, zorder=5)
ax.set_zorder(ax2.get_zorder() + 1); ax.patch.set_visible(False)
ax.set_ylabel("Late rate %"); ax.set_title("Late rate by purchase month (line) and volume (bars)", loc="left")
pk = m.late.idxmax(); ax.annotate(f"Peak {pct(m.late.max())}", (pk, m.late.max() * 100), xytext=(10, 8), textcoords="offset points", fontsize=8, color=C["red"])
ax = fig.add_axes([0.66, 0.1, 0.31, 0.58])
s = d.groupby("customer_state").is_late.mean().sort_values().tail(12)
ax.barh(s.index, s * 100, color=[C["red"] if v >= 0.1 else C["amber"] if v >= 0.07 else C["green"] for v in s])
ax.set_title("Late rate by customer state (worst 12)", loc="left"); ax.set_xlabel("Late rate %")
fig.savefig(OUT / "1_overview.png", dpi=110); plt.close(fig)

# ---------------- Page 2: Where the delay happens
fig = page("Where the Delay Happens", "Approval → seller handling → carrier transit, and which routes break the promise")
card(fig, 0.03, 0.78, "Avg approval (hours)", f"{d.approval_hours.mean():.1f}")
card(fig, 0.22, 0.78, "Avg seller handling (days)", f"{d.handling_days.mean():.1f}")
card(fig, 0.41, 0.78, "Avg carrier transit (days)", f"{d.transit_days.mean():.1f}")
sl = d.dropna(subset=["seller_shipped_late"])
card(fig, 0.60, 0.78, "Late rate if seller ships late", pct(sl[sl.seller_shipped_late == 1].is_late.mean()), C["red"])
card(fig, 0.79, 0.78, "...if seller ships on time", pct(sl[sl.seller_shipped_late == 0].is_late.mean()), C["green"])
ax = fig.add_axes([0.04, 0.1, 0.42, 0.58])
mm = d.groupby("ym")[["handling_days", "transit_days"]].mean()
ax.stackplot(mm.index, mm.handling_days, mm.transit_days, colors=[C["amber"], C["blue"]], alpha=0.85, labels=["Seller handling", "Carrier transit"])
ax.legend(loc="upper right", fontsize=8, frameon=False); ax.set_ylabel("Days"); ax.set_title("Days spent per stage by month", loc="left")
ax = fig.add_axes([0.53, 0.1, 0.44, 0.58])
top = d.customer_state.value_counts().head(10).index
srcs = d.seller_state.value_counts().head(6).index
hm = d[d.customer_state.isin(top) & d.seller_state.isin(srcs)].pivot_table(index="seller_state", columns="customer_state", values="is_late", aggfunc="mean")
hm = hm.loc[srcs, top] * 100
im = ax.imshow(hm.values, cmap="RdYlGn_r", vmin=0, vmax=20, aspect="auto")
ax.set_xticks(range(len(top)), top); ax.set_yticks(range(len(srcs)), srcs)
for i in range(hm.shape[0]):
    for j in range(hm.shape[1]):
        v = hm.values[i, j]
        if not np.isnan(v):
            ax.text(j, i, f"{v:.0f}", ha="center", va="center", fontsize=8, color="white" if v > 12 else C["ink"])
ax.set_xlabel("Customer state"); ax.set_ylabel("Seller state"); ax.set_title("Late rate % by route (matrix with conditional colour)", loc="left")
fig.savefig(OUT / "2_delay.png", dpi=110); plt.close(fig)

# ---------------- Page 3: Customer experience
fig = page("Late Delivery = Lost Customer", "How the review score falls as an order misses its promised date")
bk = d.groupby("lateness_bucket").agg(n=("order_id", "size"), rev=("review_score", "mean"), one=("review_score", lambda s: (s == 1).mean()))
card(fig, 0.03, 0.78, "1-star share, on time", pct(d[d.is_late == 0].review_score.eq(1).mean()), C["green"])
card(fig, 0.22, 0.78, "1-star share, late", pct(d[d.is_late == 1].review_score.eq(1).mean()), C["red"])
card(fig, 0.41, 0.78, "1-star share, 8+ days late", pct(bk.loc["6. Late 8+ days", "one"]), C["red"])
card(fig, 0.60, 0.78, "Late orders", f"{int(d.is_late.sum()):,}")
card(fig, 0.79, 0.78, "Review gap (points)", f"{d[d.is_late == 0].review_score.mean() - d[d.is_late == 1].review_score.mean():.2f}", C["red"])
ax = fig.add_axes([0.04, 0.1, 0.5, 0.58])
lab = [b.split(". ")[1] for b in bk.index]
cols = [C["green"]] * 3 + [C["amber"], C["red"], C["red"]]
ax.bar(lab, bk.one * 100, color=cols)
for i, v in enumerate(bk.one * 100):
    ax.text(i, v + 1, f"{v:.0f}%", ha="center", fontsize=9, weight="bold")
ax.set_ylabel("% of orders rated 1 star"); ax.set_title("1-star share by delivery vs promise", loc="left")
ax = fig.add_axes([0.61, 0.1, 0.36, 0.58])
ss = d.groupby("customer_state").agg(days=("delivery_days", "mean"), rev=("review_score", "mean"), n=("order_id", "size"))
ax.scatter(ss.days, ss.rev, s=ss.n / 60 + 20, color=C["blue"], alpha=0.6, edgecolor="white")
for s_, r in ss.iterrows():
    if r.n > 2500 or r.days > 20:
        ax.annotate(s_, (r.days, r.rev), fontsize=8, xytext=(4, 2), textcoords="offset points")
ax.set_xlabel("Avg delivery days"); ax.set_ylabel("Avg review"); ax.set_title("States: slower delivery, lower reviews (bubble = orders)", loc="left")
fig.savefig(OUT / "3_experience.png", dpi=110); plt.close(fig)

# ---------------- Page 4: ML late-risk radar
rep = json.loads((ROOT / "docs/model_report.json").read_text())
fig = page("Late-Risk Radar (Machine Learning)", "Gradient-boosting model scores every order at purchase time, before anything ships")
card(fig, 0.03, 0.78, "ROC-AUC (future months)", f"{rep['roc_auc']:.2f}")
card(fig, 0.22, 0.78, "Late rate, test period", pct(rep["late_rate_test"]))
card(fig, 0.41, 0.78, "Late rate, top 10% risk", pct(rep["late_rate_in_top10pct_risk"]), C["red"])
card(fig, 0.60, 0.78, "Lift of top 10%", f"{rep['lift_top10pct']:.1f}x", C["blue"])
op = f[(f.is_delivered == 0) & ~f.order_status.isin(["canceled", "unavailable"])]
card(fig, 0.79, 0.78, "Open orders, high risk", f"{int((op.risk_band == 'High').sum()):,} of {len(op):,}")
ax = fig.add_axes([0.04, 0.1, 0.36, 0.58])
t = f.dropna(subset=["late_risk_out_of_time"]).copy()
t["decile"] = pd.qcut(t.late_risk_out_of_time.rank(method="first"), 10, labels=range(1, 11))
dec = t.groupby("decile", observed=True).is_late.mean() * 100
ax.bar(dec.index.astype(int), dec.values, color=[C["red"] if i == 10 else C["blue"] for i in dec.index.astype(int)])
ax.axhline(rep["late_rate_test"] * 100, color=C["grey"], ls="--", lw=1); ax.text(1, rep["late_rate_test"] * 100 + 0.3, "average", fontsize=8, color=C["grey"])
ax.set_xlabel("Risk decile (10 = riskiest)"); ax.set_ylabel("Actual late rate %"); ax.set_title("Out-of-time check: Apr-Aug 2018 orders", loc="left")
ax = fig.add_axes([0.46, 0.1, 0.51, 0.58]); ax.axis("off")
rt = f[f.is_delivered == 1].groupby("route").agg(orders=("order_id", "size"), risk=("late_risk", "mean"), late=("is_late", "mean"))
rt = rt[rt.orders >= 150].sort_values("risk", ascending=False).head(10)
rows = [[r, f"{int(v.orders):,}", f"{v.risk:.2f}", pct(v.late)] for r, v in rt.iterrows()]
tb = ax.table(cellText=rows, colLabels=["Route", "Orders", "Avg risk score", "Actual late rate"], loc="upper center", cellLoc="left", colLoc="left")
tb.auto_set_font_size(False); tb.set_fontsize(9.5); tb.scale(1, 1.75)
for (i, j), cell in tb.get_celld().items():
    cell.set_edgecolor("#E4E7EB")
    if i == 0:
        cell.set_facecolor("#E8EEF8"); cell.set_text_props(weight="bold")
ax.set_title("Riskiest routes (150+ orders)", loc="left")
fig.savefig(OUT / "4_risk.png", dpi=110); plt.close(fig)
print("previews ->", OUT)
