"""
Generate realistic GA4-style event data matching the BigQuery export schema.

Models the Google Merchandise Store (Google's public GA4 demo property).
Produces events, user properties, and e-commerce data in the same shape
as the ga4_obfuscated_sample_ecommerce BigQuery dataset.

This data can be swapped with real BigQuery data by changing the loader
in analytics.py without modifying any downstream code.
"""

import csv
import hashlib
import json
import logging
import random
import uuid
from dataclasses import dataclass
from datetime import datetime, timedelta
from pathlib import Path
from typing import Any

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

OUTPUT_DIR = Path(__file__).parent.parent / "data"
SEED = 42
NUM_USERS = 8_000
NUM_SESSIONS = 120_000
DATE_START = datetime(2025, 1, 1)
DATE_END = datetime(2025, 12, 31)

# GA4 event types for e-commerce
EVENT_TYPES = [
    "session_start",
    "page_view",
    "scroll",
    "view_item",
    "add_to_cart",
    "begin_checkout",
    "purchase",
    "view_item_list",
    "select_item",
    "search",
    "view_promotion",
    "select_promotion",
    "user_engagement",
    "first_visit",
]

TRAFFIC_SOURCES = [
    {"source": "google", "medium": "organic", "campaign": "(not set)", "weight": 0.32},
    {"source": "(direct)", "medium": "(none)", "campaign": "(not set)", "weight": 0.24},
    {"source": "google", "medium": "cpc", "campaign": "brand_search", "weight": 0.14},
    {"source": "google", "medium": "cpc", "campaign": "shopping_feed", "weight": 0.08},
    {"source": "youtube.com", "medium": "referral", "campaign": "(not set)", "weight": 0.06},
    {"source": "newsletter", "medium": "email", "campaign": "weekly_deals", "weight": 0.05},
    {"source": "facebook.com", "medium": "referral", "campaign": "(not set)", "weight": 0.04},
    {"source": "twitter.com", "medium": "social", "campaign": "(not set)", "weight": 0.03},
    {"source": "bing", "medium": "organic", "campaign": "(not set)", "weight": 0.02},
    {"source": "partners", "medium": "affiliate", "campaign": "tech_blogs", "weight": 0.02},
]

DEVICE_CATEGORIES = [("desktop", 0.48), ("mobile", 0.42), ("tablet", 0.10)]
OPERATING_SYSTEMS = [("Android", 0.32), ("iOS", 0.28), ("Windows", 0.25), ("Macintosh", 0.12), ("Linux", 0.03)]
BROWSERS = [("Chrome", 0.58), ("Safari", 0.25), ("Edge", 0.09), ("Firefox", 0.06), ("Samsung Internet", 0.02)]

COUNTRIES = [
    ("United States", 0.55), ("India", 0.08), ("United Kingdom", 0.06),
    ("Canada", 0.05), ("Japan", 0.04), ("Germany", 0.03),
    ("France", 0.03), ("Australia", 0.03), ("Brazil", 0.02),
    ("Other", 0.11),
]

US_REGIONS = [
    ("California", 0.18), ("New York", 0.12), ("Texas", 0.10),
    ("Florida", 0.08), ("Illinois", 0.06), ("Pennsylvania", 0.05),
    ("Ohio", 0.04), ("Georgia", 0.04), ("Massachusetts", 0.04),
    ("Other US", 0.29),
]

# Product catalog (Google Merchandise Store items)
PRODUCTS = [
    {"id": "GGOEGAAX0104", "name": "Google Twill Cap", "category": "Apparel/Headgear", "price": 10.99, "weight": 0.08},
    {"id": "GGOEGBRA037499", "name": "Google Laptop Backpack", "category": "Bags", "price": 79.99, "weight": 0.04},
    {"id": "GGOEGDHC074099", "name": "Google Sticker Sheet", "category": "Accessories/Stickers", "price": 1.99, "weight": 0.12},
    {"id": "GGOEGAAX0351", "name": "Google Unisex Eco Tee", "category": "Apparel/T-Shirts", "price": 22.99, "weight": 0.10},
    {"id": "GGOEGHPB071610", "name": "Google Tumbler", "category": "Drinkware", "price": 18.99, "weight": 0.09},
    {"id": "GGOEGBRJ037399", "name": "Google Slim Laptop Sleeve", "category": "Bags", "price": 29.99, "weight": 0.05},
    {"id": "GGOEGAAX0568", "name": "Google Zip Hoodie", "category": "Apparel/Outerwear", "price": 55.99, "weight": 0.04},
    {"id": "GGOEGDHJ082499", "name": "Android Sticker Sheet", "category": "Accessories/Stickers", "price": 2.99, "weight": 0.10},
    {"id": "GGOEGHPJ080310", "name": "Google Water Bottle", "category": "Drinkware", "price": 14.99, "weight": 0.08},
    {"id": "GGOEGAAX0596", "name": "Google Campus Bike Tee", "category": "Apparel/T-Shirts", "price": 18.99, "weight": 0.06},
    {"id": "GGOEGBJR014199", "name": "Google Recycled Tote", "category": "Bags", "price": 9.99, "weight": 0.07},
    {"id": "GGOEGCBB074199", "name": "Google Laptop Charger", "category": "Electronics", "price": 49.99, "weight": 0.03},
    {"id": "GGOEGOAA078099", "name": "Google Notebook Set", "category": "Office", "price": 12.99, "weight": 0.06},
    {"id": "GGOEGAAX0284", "name": "Google Long Sleeve Tee", "category": "Apparel/T-Shirts", "price": 26.99, "weight": 0.04},
    {"id": "GGOEGKAA019299", "name": "Google Kick Ball", "category": "Lifestyle", "price": 6.99, "weight": 0.04},
]

PAGE_PATHS = [
    ("/", 0.20), ("/google+redesign/apparel", 0.08), ("/google+redesign/bags", 0.06),
    ("/google+redesign/drinkware", 0.05), ("/google+redesign/electronics", 0.04),
    ("/google+redesign/office", 0.03), ("/google+redesign/lifestyle", 0.03),
    ("/basket", 0.06), ("/checkout", 0.03), ("/ordercomplete", 0.01),
    ("/google+redesign/apparel/mens", 0.04), ("/google+redesign/apparel/womens", 0.03),
    ("/google+redesign/new", 0.05), ("/google+redesign/sale", 0.04),
    ("/google+redesign/bestsellers", 0.05), ("/about", 0.02),
    ("/store-policies", 0.01), ("/help", 0.02),
]


def weighted_choice(choices):
    if isinstance(choices[0], dict):
        items = choices
        weights = [c["weight"] for c in choices]
        return random.choices(items, weights=weights, k=1)[0]
    items, weights = zip(*choices)
    return random.choices(items, weights=weights, k=1)[0]


def generate_user_id(index: int) -> str:
    return hashlib.md5(f"ga4_user_{index}_{SEED}".encode()).hexdigest()[:20]


def generate_users(n: int) -> list[dict]:
    logger.info(f"Generating {n} GA4 users...")
    users = []
    for i in range(n):
        country = weighted_choice(COUNTRIES)
        region = weighted_choice(US_REGIONS) if country == "United States" else "(not set)"
        first_seen = DATE_START + timedelta(days=random.randint(0, (DATE_END - DATE_START).days))

        users.append({
            "user_pseudo_id": generate_user_id(i),
            "first_seen_date": first_seen.strftime("%Y-%m-%d"),
            "device_category": weighted_choice(DEVICE_CATEGORIES),
            "operating_system": weighted_choice(OPERATING_SYSTEMS),
            "browser": weighted_choice(BROWSERS),
            "country": country,
            "region": region,
            "is_new_user": random.random() < 0.45,
        })
    return users


def generate_ga4_events(users: list[dict], n_sessions: int) -> tuple[list[dict], list[dict]]:
    """Generate GA4 event-level data and purchase records."""
    logger.info(f"Generating {n_sessions} GA4 sessions...")
    events = []
    purchases = []
    total_days = (DATE_END - DATE_START).days

    for _ in range(n_sessions):
        user = random.choice(users)
        session_date = DATE_START + timedelta(
            days=random.randint(0, total_days),
            hours=random.randint(6, 23),
            minutes=random.randint(0, 59),
        )
        ga_session_id = random.randint(1_000_000, 9_999_999)
        traffic = weighted_choice(TRAFFIC_SOURCES)

        # Session flow: session_start -> page_views -> maybe view_item -> maybe add_to_cart -> maybe purchase
        event_time = session_date
        is_new = user["is_new_user"] and random.random() < 0.3

        base_event = {
            "user_pseudo_id": user["user_pseudo_id"],
            "ga_session_id": ga_session_id,
            "device_category": user["device_category"],
            "operating_system": user["operating_system"],
            "browser": user["browser"],
            "country": user["country"],
            "region": user["region"],
            "traffic_source": traffic["source"],
            "traffic_medium": traffic["medium"],
            "traffic_campaign": traffic["campaign"],
            "session_date": session_date.strftime("%Y-%m-%d"),
            "session_month": session_date.strftime("%Y-%m"),
        }

        # First visit event
        if is_new:
            events.append({**base_event, "event_name": "first_visit", "event_timestamp": event_time.strftime("%Y-%m-%d %H:%M:%S"), "page_path": "/", "engagement_time_msec": 0})
            event_time += timedelta(seconds=1)

        # Session start
        landing = weighted_choice(PAGE_PATHS)
        events.append({**base_event, "event_name": "session_start", "event_timestamp": event_time.strftime("%Y-%m-%d %H:%M:%S"), "page_path": landing, "engagement_time_msec": 0})
        event_time += timedelta(seconds=random.randint(1, 3))

        # Page views (1-12 per session)
        num_pageviews = max(1, int(random.gauss(3.5, 2.5)))
        num_pageviews = min(num_pageviews, 12)

        items_viewed = []
        items_in_cart = []
        did_purchase = False

        for pv_idx in range(num_pageviews):
            page = weighted_choice(PAGE_PATHS)
            eng_time = random.randint(3000, 120000)

            events.append({**base_event, "event_name": "page_view", "event_timestamp": event_time.strftime("%Y-%m-%d %H:%M:%S"), "page_path": page, "engagement_time_msec": eng_time})
            event_time += timedelta(seconds=random.randint(5, 60))

            # Scroll event (40% chance per page)
            if random.random() < 0.4:
                events.append({**base_event, "event_name": "scroll", "event_timestamp": event_time.strftime("%Y-%m-%d %H:%M:%S"), "page_path": page, "engagement_time_msec": random.randint(1000, 5000)})
                event_time += timedelta(seconds=random.randint(2, 10))

            # User engagement
            if random.random() < 0.6:
                events.append({**base_event, "event_name": "user_engagement", "event_timestamp": event_time.strftime("%Y-%m-%d %H:%M:%S"), "page_path": page, "engagement_time_msec": eng_time})

            # Product interaction on category/product pages
            if "apparel" in page or "bags" in page or "drinkware" in page or "bestsellers" in page or "new" in page:
                if random.random() < 0.35:
                    events.append({**base_event, "event_name": "view_item_list", "event_timestamp": event_time.strftime("%Y-%m-%d %H:%M:%S"), "page_path": page, "engagement_time_msec": 0})
                    event_time += timedelta(seconds=random.randint(2, 8))

                if random.random() < 0.25:
                    product = weighted_choice([{**p, "weight": p["weight"]} for p in PRODUCTS])
                    events.append({**base_event, "event_name": "view_item", "event_timestamp": event_time.strftime("%Y-%m-%d %H:%M:%S"), "page_path": page, "engagement_time_msec": random.randint(5000, 30000), "item_id": product["id"], "item_name": product["name"], "item_category": product["category"], "item_price": product["price"]})
                    items_viewed.append(product)
                    event_time += timedelta(seconds=random.randint(10, 45))

                    # Add to cart (30% of view_item)
                    if random.random() < 0.30:
                        qty = random.choices([1, 2, 3], weights=[0.75, 0.20, 0.05], k=1)[0]
                        events.append({**base_event, "event_name": "add_to_cart", "event_timestamp": event_time.strftime("%Y-%m-%d %H:%M:%S"), "page_path": "/basket", "engagement_time_msec": 0, "item_id": product["id"], "item_name": product["name"], "item_category": product["category"], "item_price": product["price"], "item_quantity": qty})
                        items_in_cart.append({**product, "quantity": qty})
                        event_time += timedelta(seconds=random.randint(3, 10))

            # Search event
            if page == "/" and random.random() < 0.08:
                events.append({**base_event, "event_name": "search", "event_timestamp": event_time.strftime("%Y-%m-%d %H:%M:%S"), "page_path": page, "engagement_time_msec": 0})

        # Checkout and purchase flow
        if items_in_cart and random.random() < 0.45:
            events.append({**base_event, "event_name": "begin_checkout", "event_timestamp": event_time.strftime("%Y-%m-%d %H:%M:%S"), "page_path": "/checkout", "engagement_time_msec": random.randint(10000, 60000)})
            event_time += timedelta(seconds=random.randint(30, 180))

            # Purchase (65% of begin_checkout)
            if random.random() < 0.65:
                did_purchase = True
                total_revenue = sum(item["price"] * item["quantity"] for item in items_in_cart)
                tax = round(total_revenue * 0.085, 2)
                shipping = 5.99 if total_revenue < 50 else 0
                transaction_id = f"T-{uuid.uuid4().hex[:8].upper()}"

                events.append({
                    **base_event,
                    "event_name": "purchase",
                    "event_timestamp": event_time.strftime("%Y-%m-%d %H:%M:%S"),
                    "page_path": "/ordercomplete",
                    "engagement_time_msec": 0,
                    "transaction_id": transaction_id,
                    "revenue": round(total_revenue, 2),
                    "tax": tax,
                    "shipping": shipping,
                })

                purchases.append({
                    "transaction_id": transaction_id,
                    "user_pseudo_id": user["user_pseudo_id"],
                    "purchase_timestamp": event_time.strftime("%Y-%m-%d %H:%M:%S"),
                    "purchase_date": event_time.strftime("%Y-%m-%d"),
                    "purchase_month": event_time.strftime("%Y-%m"),
                    "revenue": round(total_revenue, 2),
                    "tax": tax,
                    "shipping": shipping,
                    "total": round(total_revenue + tax + shipping, 2),
                    "items_count": len(items_in_cart),
                    "traffic_source": traffic["source"],
                    "traffic_medium": traffic["medium"],
                    "device_category": user["device_category"],
                    "country": user["country"],
                })

    logger.info(f"Generated {len(events)} events, {len(purchases)} purchases")
    return events, purchases


def write_csv(data: list[dict], filepath: Path) -> None:
    if not data:
        return
    filepath.parent.mkdir(parents=True, exist_ok=True)
    all_keys = set()
    for row in data:
        all_keys.update(row.keys())
    all_keys = sorted(all_keys)

    with open(filepath, "w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=all_keys, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(data)
    logger.info(f"Wrote {len(data)} rows to {filepath}")


def main():
    random.seed(SEED)
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    users = generate_users(NUM_USERS)
    write_csv(users, OUTPUT_DIR / "ga4_users.csv")

    events, purchases = generate_ga4_events(users, NUM_SESSIONS)
    write_csv(events, OUTPUT_DIR / "ga4_events.csv")
    write_csv(purchases, OUTPUT_DIR / "ga4_purchases.csv")

    # Summary
    event_counts = {}
    for e in events:
        event_counts[e["event_name"]] = event_counts.get(e["event_name"], 0) + 1

    logger.info("--- GA4 Data Summary ---")
    logger.info(f"Users:     {len(users):,}")
    logger.info(f"Events:    {len(events):,}")
    logger.info(f"Purchases: {len(purchases):,}")
    logger.info(f"Revenue:   ${sum(p['revenue'] for p in purchases):,.2f}")
    for ename, count in sorted(event_counts.items(), key=lambda x: -x[1])[:10]:
        logger.info(f"  {ename:25s} {count:>8,}")


if __name__ == "__main__":
    main()
