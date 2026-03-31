<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/nh-logo-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/nh-logo-light.svg">
    <img alt="NH" src="assets/nh-logo-dark.svg" width="80">
  </picture>
</p>

<h1 align="center">ga4-analytics-dashboard</h1>
<p align="center"><strong>E-commerce performance insights from GA4 event data (Google Merchandise Store model)</strong></p>

<p align="center">
  <a href="https://ga4insights.nicholashidalgo.com"><img src="https://img.shields.io/badge/Live_Demo-blue?style=for-the-badge" alt="Demo"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.11-3776AB?style=flat&logo=python&logoColor=white" alt="Python">
  <img src="https://img.shields.io/badge/pandas-150458?style=flat&logo=pandas&logoColor=white" alt="pandas">
  <img src="https://img.shields.io/badge/GA4-E37400?style=flat&logo=google-analytics&logoColor=white" alt="GA4">
  <img src="https://img.shields.io/badge/BigQuery-669DF6?style=flat&logo=googlebigquery&logoColor=white" alt="BigQuery">
  <img src="https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black" alt="React">
  <img src="https://img.shields.io/badge/Recharts-22b5bf?style=flat" alt="Recharts">
</p>

---

### What This Is

Full analytics pipeline from GA4 event-level data to interactive e-commerce dashboard. Data schema matches the BigQuery `ga4_obfuscated_sample_ecommerce` dataset (Google Merchandise Store). Swap the data loader to connect to real BigQuery exports without changing any downstream code.

### What It Demonstrates

- **E-commerce funnel** (session_start -> view_item_list -> view_item -> add_to_cart -> begin_checkout -> purchase)
- **Channel attribution** with revenue (Google organic/CPC, direct, YouTube, newsletter, social, affiliate)
- **Product performance** (views, add-to-cart rates, price points)
- **Geographic analysis** (sessions and conversion by country)
- **User journey** (landing page to purchase conversion paths)
- **Monthly KPI trends** (sessions, revenue, CVR, AOV)
- **Device breakdown** (desktop, mobile, tablet)

### Data Pipeline

```
GA4 Event Generator (Python, matches BigQuery export schema)
    → 8K users, 120K sessions, 1M+ events, 3.5K purchases, $94.8K revenue
    → CSV exports (ga4_users, ga4_events, ga4_purchases)

Analytics Engine (pandas)
    → E-commerce funnel computation
    → Channel attribution with revenue
    → Product-level performance
    → Geographic and device metrics
    → Monthly trend aggregation
    → JSON export for dashboard

React Dashboard (Recharts)
    → 6-tab interactive analytics interface
    → Funnel, channels, products, geo, trends
```

### Connecting to Real BigQuery Data

Replace the CSV loader in `src/ga4_analytics.py` with a BigQuery client:

```python
from google.cloud import bigquery

client = bigquery.Client()
query = """
SELECT * FROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_*`
WHERE _TABLE_SUFFIX BETWEEN '20210101' AND '20211231'
"""
events = client.query(query).to_dataframe()
```

### Quickstart

```bash
git clone https://github.com/nicholasjh-work/ga4-analytics-dashboard.git
cd ga4-analytics-dashboard
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python src/generate_ga4_data.py
python src/ga4_analytics.py
pytest tests/ -v
```

### Key Findings

| Metric | Value | Insight |
|---|---|---|
| Purchase CVR | 2.96% | Healthy for e-commerce |
| Session to Browse drop | 62% never browse | Product discovery is the #1 lever |
| Checkout to Purchase | 65.6% completion | Strong checkout flow |
| Google (organic+CPC) revenue share | 54% | Heavy Google dependence |
| Top ATC rate | Google Water Bottle 31.4% | Low-price items convert best |

---

<p align="center">
  <a href="https://www.linkedin.com/in/nicholashidalgo"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn"></a>&nbsp;&nbsp;
  <a href="https://nicholashidalgo.com"><img src="https://img.shields.io/badge/Website-000000?style=for-the-badge&logo=About.me&logoColor=white" alt="Website"></a>&nbsp;&nbsp;
  <a href="mailto:analytics@nicholashidalgo.com"><img src="https://img.shields.io/badge/Email-D14836?style=for-the-badge&logo=gmail&logoColor=white" alt="Email"></a>
</p>
