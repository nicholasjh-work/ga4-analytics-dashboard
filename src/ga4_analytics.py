"""
GA4 Analytics Engine.

Computes web analytics metrics from GA4-schema event data:
- E-commerce funnel (view_item -> add_to_cart -> checkout -> purchase)
- Channel attribution with revenue
- Device and geo breakdown
- Cohort retention curves
- Product performance
- Monthly KPI trends
"""

import json
import logging
from pathlib import Path

import pandas as pd
import numpy as np

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

DATA_DIR = Path(__file__).parent.parent / "data"


def load_data() -> dict[str, pd.DataFrame]:
    logger.info("Loading GA4 data...")
    events = pd.read_csv(DATA_DIR / "ga4_events.csv", low_memory=False)
    users = pd.read_csv(DATA_DIR / "ga4_users.csv")
    purchases = pd.read_csv(DATA_DIR / "ga4_purchases.csv")

    events["event_timestamp"] = pd.to_datetime(events["event_timestamp"])
    events["session_date"] = pd.to_datetime(events["session_date"])

    logger.info(f"Loaded: {len(events):,} events, {len(users):,} users, {len(purchases):,} purchases")
    return {"events": events, "users": users, "purchases": purchases}


def compute_ecommerce_funnel(events: pd.DataFrame) -> list[dict]:
    """E-commerce conversion funnel."""
    funnel_events = ["session_start", "view_item_list", "view_item", "add_to_cart", "begin_checkout", "purchase"]
    funnel_labels = ["Session Start", "View Item List", "View Item", "Add to Cart", "Begin Checkout", "Purchase"]

    # Count unique sessions that reached each stage
    session_events = events.groupby("ga_session_id")["event_name"].apply(set).reset_index()

    results = []
    for stage, label in zip(funnel_events, funnel_labels):
        count = session_events["event_name"].apply(lambda x: stage in x).sum()
        results.append({"stage": stage, "label": label, "sessions": int(count)})

    total = results[0]["sessions"]
    for r in results:
        r["pct_of_total"] = round(r["sessions"] / total * 100, 1) if total > 0 else 0

    for i in range(1, len(results)):
        prev = results[i - 1]["sessions"]
        r = results[i]
        r["stage_conversion"] = round(r["sessions"] / prev * 100, 1) if prev > 0 else 0

    results[0]["stage_conversion"] = 100.0
    return results


def compute_channel_attribution(events: pd.DataFrame, purchases: pd.DataFrame) -> list[dict]:
    """Channel-level metrics with revenue attribution."""
    sessions = events[events["event_name"] == "session_start"].copy()
    all_sessions = events.groupby("ga_session_id").agg(
        pageviews=("event_name", lambda x: (x == "page_view").sum()),
        total_engagement=("engagement_time_msec", "sum"),
    ).reset_index()

    session_info = sessions.merge(all_sessions, on="ga_session_id", how="left")

    # Add purchase flag
    purchase_sessions = events[events["event_name"] == "purchase"]["ga_session_id"].unique()
    session_info["converted"] = session_info["ga_session_id"].isin(purchase_sessions)

    # Revenue by session
    purchase_rev = purchases.groupby("user_pseudo_id")["revenue"].sum().reset_index()
    purchase_rev.columns = ["user_pseudo_id", "total_revenue"]

    channel_key = session_info.groupby("traffic_source").agg(
        sessions=("ga_session_id", "count"),
        conversions=("converted", "sum"),
        avg_pageviews=("pageviews", "mean"),
        avg_engagement_sec=("total_engagement", lambda x: (x / 1000).mean()),
    ).reset_index()

    # Revenue per channel
    purchase_events = events[events["event_name"] == "purchase"][["ga_session_id", "revenue"]].copy()
    purchase_events["revenue"] = pd.to_numeric(purchase_events["revenue"], errors="coerce").fillna(0)
    session_source = sessions[["ga_session_id", "traffic_source"]]
    rev_by_channel = purchase_events.merge(session_source, on="ga_session_id", how="left")
    rev_agg = rev_by_channel.groupby("traffic_source")["revenue"].sum().reset_index()

    channel_key = channel_key.merge(rev_agg, on="traffic_source", how="left").fillna(0)
    channel_key["conversion_rate"] = (channel_key["conversions"] / channel_key["sessions"] * 100).round(2)
    channel_key["avg_pageviews"] = channel_key["avg_pageviews"].round(1)
    channel_key["avg_engagement_sec"] = channel_key["avg_engagement_sec"].round(0).astype(int)
    channel_key["revenue"] = channel_key["revenue"].round(2)

    return channel_key.sort_values("sessions", ascending=False).to_dict(orient="records")


def compute_device_metrics(events: pd.DataFrame) -> list[dict]:
    sessions = events[events["event_name"] == "session_start"].copy()
    purchase_sessions = set(events[events["event_name"] == "purchase"]["ga_session_id"].unique())

    sessions["converted"] = sessions["ga_session_id"].isin(purchase_sessions)

    metrics = sessions.groupby("device_category").agg(
        sessions=("ga_session_id", "count"),
        conversions=("converted", "sum"),
    ).reset_index()
    metrics["conversion_rate"] = (metrics["conversions"] / metrics["sessions"] * 100).round(2)
    metrics["share_pct"] = (metrics["sessions"] / metrics["sessions"].sum() * 100).round(1)
    return metrics.to_dict(orient="records")


def compute_geo_metrics(events: pd.DataFrame) -> list[dict]:
    sessions = events[events["event_name"] == "session_start"].copy()
    purchase_sessions = set(events[events["event_name"] == "purchase"]["ga_session_id"].unique())
    sessions["converted"] = sessions["ga_session_id"].isin(purchase_sessions)

    metrics = sessions.groupby("country").agg(
        sessions=("ga_session_id", "count"),
        conversions=("converted", "sum"),
    ).reset_index()
    metrics["conversion_rate"] = (metrics["conversions"] / metrics["sessions"] * 100).round(2)
    return metrics.sort_values("sessions", ascending=False).head(10).to_dict(orient="records")


def compute_product_performance(events: pd.DataFrame) -> list[dict]:
    """Top products by views, add-to-carts, and purchases."""
    product_events = events[events["item_name"].notna()].copy()

    views = product_events[product_events["event_name"] == "view_item"].groupby("item_name").size().reset_index(name="views")
    adds = product_events[product_events["event_name"] == "add_to_cart"].groupby("item_name").size().reset_index(name="add_to_carts")

    products = views.merge(adds, on="item_name", how="left").fillna(0)
    products["add_to_carts"] = products["add_to_carts"].astype(int)
    products["atc_rate"] = (products["add_to_carts"] / products["views"] * 100).round(1)

    # Get price
    prices = product_events[product_events["event_name"] == "view_item"].groupby("item_name")["item_price"].first().reset_index()
    products = products.merge(prices, on="item_name", how="left")

    return products.sort_values("views", ascending=False).to_dict(orient="records")


def compute_monthly_trends(events: pd.DataFrame, purchases: pd.DataFrame) -> list[dict]:
    sessions = events[events["event_name"] == "session_start"].copy()
    purchase_sessions = set(events[events["event_name"] == "purchase"]["ga_session_id"].unique())
    sessions["converted"] = sessions["ga_session_id"].isin(purchase_sessions)

    monthly = sessions.groupby("session_month").agg(
        sessions=("ga_session_id", "count"),
        unique_users=("user_pseudo_id", "nunique"),
        conversions=("converted", "sum"),
    ).reset_index()

    monthly_rev = purchases.groupby("purchase_month")["revenue"].sum().reset_index()
    monthly_rev.columns = ["session_month", "revenue"]

    monthly = monthly.merge(monthly_rev, on="session_month", how="left").fillna(0)
    monthly["conversion_rate"] = (monthly["conversions"] / monthly["sessions"] * 100).round(2)
    monthly["revenue"] = monthly["revenue"].round(2)
    monthly["aov"] = (monthly["revenue"] / monthly["conversions"].replace(0, np.nan)).round(2).fillna(0)

    return monthly.sort_values("session_month").to_dict(orient="records")


def compute_user_journey(events: pd.DataFrame) -> list[dict]:
    """Landing page to purchase journey analysis."""
    sessions_start = events[events["event_name"] == "session_start"][["ga_session_id", "page_path"]].copy()
    sessions_start.columns = ["ga_session_id", "landing_page"]

    purchase_sessions = set(events[events["event_name"] == "purchase"]["ga_session_id"].unique())
    sessions_start["converted"] = sessions_start["ga_session_id"].isin(purchase_sessions)

    landing = sessions_start.groupby("landing_page").agg(
        sessions=("ga_session_id", "count"),
        conversions=("converted", "sum"),
    ).reset_index()
    landing["conversion_rate"] = (landing["conversions"] / landing["sessions"] * 100).round(2)

    return landing.sort_values("sessions", ascending=False).head(10).to_dict(orient="records")


def run_all_analytics() -> dict:
    data = load_data()

    results = {
        "ecommerce_funnel": compute_ecommerce_funnel(data["events"]),
        "channel_attribution": compute_channel_attribution(data["events"], data["purchases"]),
        "device_metrics": compute_device_metrics(data["events"]),
        "geo_metrics": compute_geo_metrics(data["events"]),
        "product_performance": compute_product_performance(data["events"]),
        "monthly_trends": compute_monthly_trends(data["events"], data["purchases"]),
        "user_journey": compute_user_journey(data["events"]),
    }

    # Summary
    results["summary"] = {
        "total_users": int(data["users"].shape[0]),
        "total_sessions": int(data["events"][data["events"]["event_name"] == "session_start"].shape[0]),
        "total_events": int(data["events"].shape[0]),
        "total_purchases": int(data["purchases"].shape[0]),
        "total_revenue": round(float(data["purchases"]["revenue"].sum()), 2),
        "avg_order_value": round(float(data["purchases"]["revenue"].mean()), 2),
        "purchase_conversion_rate": round(data["purchases"].shape[0] / data["events"][data["events"]["event_name"] == "session_start"].shape[0] * 100, 2),
    }

    return results


def export_analytics_json(output_path: Path | None = None) -> Path:
    results = run_all_analytics()
    output = output_path or DATA_DIR / "ga4_analytics.json"
    with open(output, "w") as f:
        json.dump(results, f, indent=2, default=str)
    logger.info(f"Exported GA4 analytics to {output}")
    return output


if __name__ == "__main__":
    export_analytics_json()
