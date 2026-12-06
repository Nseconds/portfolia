"""Download the public Olist dataset (CC BY-NC-SA 4.0, by Olist on Kaggle) from a GitHub mirror into data/raw."""
import urllib.request
from pathlib import Path

BASE = "https://raw.githubusercontent.com/spdrio/Brazilian-E-Commerce-Public-Dataset-by-Olist/master/files/"
FILES = ["olist_customers_dataset", "olist_order_items_dataset", "olist_order_payments_dataset", "olist_order_reviews_dataset",
         "olist_orders_dataset", "olist_products_dataset", "olist_sellers_dataset", "product_category_name_translation"]
out = Path(__file__).parent / "data/raw"
out.mkdir(parents=True, exist_ok=True)
for f in FILES:
    dest = out / f"{f}.csv"
    if not dest.exists():
        print("downloading", f)
        urllib.request.urlretrieve(BASE + f + ".csv", dest)
print("done ->", out)
