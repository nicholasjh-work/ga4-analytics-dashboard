"""Tests for GA4 analytics pipeline."""

import json
from pathlib import Path

import pandas as pd
import pytest

DATA_DIR = Path(__file__).parent.parent / "data"


@pytest.fixture
def events():
    return pd.read_csv(DATA_DIR / "ga4_events.csv", low_memory=False)


@pytest.fixture
def users():
    return pd.read_csv(DATA_DIR / "ga4_users.csv")


@pytest.fixture
def purchases():
    return pd.read_csv(DATA_DIR / "ga4_purchases.csv")


@pytest.fixture
def analytics():
    with open(DATA_DIR / "ga4_analytics.json") as f:
        return json.load(f)


class TestDataGeneration:
    def test_user_count(self, users):
        assert len(users) == 8_000

    def test_events_have_required_columns(self, events):
        required = {"event_name", "user_pseudo_id", "ga_session_id", "event_timestamp", "session_date"}
        assert required.issubset(set(events.columns))

    def test_purchases_have_revenue(self, purchases):
        assert (purchases["revenue"] > 0).all()

    def test_purchase_sessions_exist_in_events(self, purchases, events):
        purchase_sessions = set(purchases["user_pseudo_id"])
        event_users = set(events["user_pseudo_id"])
        assert purchase_sessions.issubset(event_users)

    def test_event_types_valid(self, events):
        valid = {"session_start", "page_view", "scroll", "view_item", "add_to_cart",
                 "begin_checkout", "purchase", "view_item_list", "select_item",
                 "search", "view_promotion", "select_promotion", "user_engagement", "first_visit"}
        actual = set(events["event_name"].unique())
        assert actual.issubset(valid)


class TestAnalytics:
    def test_funnel_monotonically_decreasing(self, analytics):
        funnel = analytics["ecommerce_funnel"]
        counts = [f["sessions"] for f in funnel]
        for i in range(1, len(counts)):
            assert counts[i] <= counts[i - 1]

    def test_channel_attribution_has_revenue(self, analytics):
        for ch in analytics["channel_attribution"]:
            assert "revenue" in ch
            assert ch["revenue"] >= 0

    def test_monthly_trends_12_months(self, analytics):
        assert len(analytics["monthly_trends"]) == 12

    def test_summary_revenue_positive(self, analytics):
        assert analytics["summary"]["total_revenue"] > 0

    def test_product_performance_not_empty(self, analytics):
        assert len(analytics["product_performance"]) > 0
        for p in analytics["product_performance"]:
            assert p["views"] > 0

    def test_conversion_rate_reasonable(self, analytics):
        cvr = analytics["summary"]["purchase_conversion_rate"]
        assert 0.5 < cvr < 10.0
