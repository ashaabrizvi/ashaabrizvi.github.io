"""Why did December sales fall 58%? A KPI diagnosis on public retail data.

Data: Online Retail, UCI Machine Learning Repository (CC BY 4.0), doi.org/10.24432/C5BW33
Run:  python analysis.py online-retail.csv > ../../_data/retail_kpi.json
"""
import json
import sys

import pandas as pd

df = pd.read_csv(sys.argv[1], dtype={"InvoiceNo": str, "StockCode": str})
df["ts"] = pd.to_datetime(df["InvoiceDate"], format="%m/%d/%Y %H:%M")
rows_raw = len(df)
df = df.drop_duplicates()
rows_dedup = len(df)

# Product codes start with five digits; the rest are fees, postage and manual adjustments.
df = df[df["StockCode"].str.match(r"^\d{5}")].copy()
df["value"] = df["Quantity"] * df["UnitPrice"]
is_cancel = df["InvoiceNo"].str.startswith("C")
sales = df[~is_cancel & (df["Quantity"] > 0) & (df["UnitPrice"] > 0)].copy()
cancels = df[is_cancel].copy()
sales["month"] = sales["ts"].dt.strftime("%Y-%m")
first_month = sales.groupby("CustomerID")["ts"].min().dt.strftime("%Y-%m")


def window(frame, month):
    return frame[(frame["ts"] >= f"2011-{month}-01") & (frame["ts"] < f"2011-{month}-10")]


def summary(frame):
    revenue, orders = frame["value"].sum(), frame["InvoiceNo"].nunique()
    return {"revenue": round(revenue), "orders": orders, "aov": round(revenue / orders, 2),
            "trading_days": frame["ts"].dt.date.nunique()}


def step(before, after):
    b, a = summary(before), summary(after)
    return {"nov": b, "dec": a, "change_pct": round((a["revenue"] / b["revenue"] - 1) * 100, 1)}


def segment(frame):
    known = frame["CustomerID"].map(first_month)
    kind = known.eq(frame["month"]).map({True: "New customers", False: "Returning customers"})
    return kind.where(known.notna(), "No customer ID")


nov_all, dec_all = sales[sales["month"] == "2011-11"], sales[sales["month"] == "2011-12"]
nov, dec = window(sales, "11"), window(sales, "12")

# The largest December order, and the cancellation that mirrors it.
big = dec.loc[dec["value"].idxmax()]
match = cancels[(cancels["StockCode"] == big["StockCode"]) & (cancels["Quantity"] == -big["Quantity"])
                & (cancels["CustomerID"] == big["CustomerID"])].iloc[0]
dec_clean = dec[dec["InvoiceNo"] != big["InvoiceNo"]]


def split(key):
    n, d = nov.groupby(key(nov))["value"].sum(), dec_clean.groupby(key(dec_clean))["value"].sum()
    return [{"name": k, "nov": round(n[k]), "dec": round(d[k]), "diff": round(d[k] - n[k])} for k in n.index]


out = {
    "rows_raw": rows_raw, "duplicates_removed": rows_raw - rows_dedup, "data_ends": str(df["ts"].max()),
    "monthly": [{"month": m, "revenue": round(v)} for m, v in sales.groupby("month")["value"].sum().items()],
    "reported": step(nov_all, dec_all), "same_days": step(nov, dec), "cleaned": step(nov, dec_clean),
    "cancelled_order": {"value": round(big["value"]), "quantity": int(big["Quantity"]), "placed": str(big["ts"]),
                        "cancelled": str(match["ts"]), "invoice": big["InvoiceNo"], "cancel_invoice": match["InvoiceNo"]},
    "by_customer": split(segment),
    "by_market": split(lambda f: f["Country"].eq("United Kingdom").map({True: "United Kingdom", False: "International"})),
    "net_of_all_cancellations_pct": round(((dec["value"].sum() + window(cancels, "12")["value"].sum())
                                          / (nov["value"].sum() + window(cancels, "11")["value"].sum()) - 1) * 100, 1),
}
json.dump(out, sys.stdout, indent=2)
