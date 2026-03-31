import { useState } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, AreaChart, Area, PieChart, Pie } from "recharts";

const D = {"ecommerce_funnel":[{"stage":"session_start","label":"Session Start","sessions":119232,"pct_of_total":100.0,"stage_conversion":100.0},{"stage":"view_item_list","label":"View Item List","sessions":45466,"pct_of_total":38.1,"stage_conversion":38.1},{"stage":"view_item","label":"View Item","sessions":34846,"pct_of_total":29.2,"stage_conversion":76.6},{"stage":"add_to_cart","label":"Add to Cart","sessions":11913,"pct_of_total":10.0,"stage_conversion":34.2},{"stage":"begin_checkout","label":"Begin Checkout","sessions":5410,"pct_of_total":4.5,"stage_conversion":45.4},{"stage":"purchase","label":"Purchase","sessions":3549,"pct_of_total":3.0,"stage_conversion":65.6}],"channel_attribution":[{"traffic_source":"google","sessions":64845,"conversions":1947,"avg_pageviews":3.4,"avg_engagement_sec":341,"revenue":51294.0,"conversion_rate":3.0},{"traffic_source":"(direct)","sessions":28674,"conversions":838,"avg_pageviews":3.3,"avg_engagement_sec":342,"revenue":22615.32,"conversion_rate":2.92},{"traffic_source":"youtube.com","sessions":7176,"conversions":204,"avg_pageviews":3.4,"avg_engagement_sec":345,"revenue":5897.12,"conversion_rate":2.84},{"traffic_source":"newsletter","sessions":5995,"conversions":192,"avg_pageviews":3.3,"avg_engagement_sec":337,"revenue":4997.45,"conversion_rate":3.2},{"traffic_source":"facebook.com","sessions":4859,"conversions":141,"avg_pageviews":3.4,"avg_engagement_sec":345,"revenue":3399.01,"conversion_rate":2.9},{"traffic_source":"twitter.com","sessions":3664,"conversions":116,"avg_pageviews":3.3,"avg_engagement_sec":336,"revenue":3452.37,"conversion_rate":3.17},{"traffic_source":"partners","sessions":2417,"conversions":80,"avg_pageviews":3.4,"avg_engagement_sec":347,"revenue":2543.88,"conversion_rate":3.31},{"traffic_source":"bing","sessions":2370,"conversions":78,"avg_pageviews":3.4,"avg_engagement_sec":341,"revenue":1983.97,"conversion_rate":3.29}],"device_metrics":[{"device_category":"desktop","sessions":59541,"conversions":1734,"conversion_rate":2.91,"share_pct":49.6},{"device_category":"mobile","sessions":49171,"conversions":1495,"conversion_rate":3.04,"share_pct":41.0},{"device_category":"tablet","sessions":11288,"conversions":367,"conversion_rate":3.25,"share_pct":9.4}],"geo_metrics":[{"country":"United States","sessions":64640,"conversions":1913,"conversion_rate":2.96},{"country":"Other","sessions":13396,"conversions":400,"conversion_rate":2.99},{"country":"India","sessions":9623,"conversions":279,"conversion_rate":2.9},{"country":"United Kingdom","sessions":7560,"conversions":228,"conversion_rate":3.02},{"country":"Canada","sessions":5799,"conversions":184,"conversion_rate":3.17},{"country":"Japan","sessions":5189,"conversions":164,"conversion_rate":3.16},{"country":"Australia","sessions":3990,"conversions":126,"conversion_rate":3.16},{"country":"Germany","sessions":3718,"conversions":106,"conversion_rate":2.85},{"country":"France","sessions":3227,"conversions":107,"conversion_rate":3.32},{"country":"Brazil","sessions":2858,"conversions":89,"conversion_rate":3.11}],"product_performance":[{"item_name":"Google Sticker Sheet","views":5082,"add_to_carts":1518,"atc_rate":29.9,"item_price":1.99},{"item_name":"Google Unisex Eco Tee","views":4275,"add_to_carts":1269,"atc_rate":29.7,"item_price":22.99},{"item_name":"Android Sticker Sheet","views":4222,"add_to_carts":1204,"atc_rate":28.5,"item_price":2.99},{"item_name":"Google Tumbler","views":3838,"add_to_carts":1128,"atc_rate":29.4,"item_price":18.99},{"item_name":"Google Water Bottle","views":3405,"add_to_carts":1069,"atc_rate":31.4,"item_price":14.99},{"item_name":"Google Twill Cap","views":3270,"add_to_carts":994,"atc_rate":30.4,"item_price":10.99},{"item_name":"Google Recycled Tote","views":3001,"add_to_carts":902,"atc_rate":30.1,"item_price":9.99},{"item_name":"Google Campus Bike Tee","views":2516,"add_to_carts":733,"atc_rate":29.1,"item_price":18.99},{"item_name":"Google Notebook Set","views":2489,"add_to_carts":776,"atc_rate":31.2,"item_price":12.99},{"item_name":"Google Slim Laptop Sleeve","views":2065,"add_to_carts":626,"atc_rate":30.3,"item_price":29.99},{"item_name":"Google Long Sleeve Tee","views":1725,"add_to_carts":492,"atc_rate":28.5,"item_price":26.99},{"item_name":"Google Laptop Backpack","views":1662,"add_to_carts":496,"atc_rate":29.8,"item_price":79.99},{"item_name":"Google Zip Hoodie","views":1642,"add_to_carts":495,"atc_rate":30.1,"item_price":55.99},{"item_name":"Google Kick Ball","views":1604,"add_to_carts":499,"atc_rate":31.1,"item_price":6.99},{"item_name":"Google Laptop Charger","views":1274,"add_to_carts":422,"atc_rate":33.1,"item_price":49.99}],"monthly_trends":[{"session_month":"2025-01","sessions":10083,"unique_users":5730,"conversions":317,"revenue":8230.67,"conversion_rate":3.14,"aov":25.96},{"session_month":"2025-02","sessions":9234,"unique_users":5465,"conversions":261,"revenue":6934.39,"conversion_rate":2.83,"aov":26.57},{"session_month":"2025-03","sessions":10278,"unique_users":5853,"conversions":294,"revenue":7628.03,"conversion_rate":2.86,"aov":25.95},{"session_month":"2025-04","sessions":9794,"unique_users":5648,"conversions":265,"revenue":6253.43,"conversion_rate":2.71,"aov":23.6},{"session_month":"2025-05","sessions":10236,"unique_users":5771,"conversions":311,"revenue":7703.74,"conversion_rate":3.04,"aov":24.77},{"session_month":"2025-06","sessions":9798,"unique_users":5680,"conversions":302,"revenue":7757.85,"conversion_rate":3.08,"aov":25.69},{"session_month":"2025-07","sessions":10278,"unique_users":5787,"conversions":294,"revenue":7947.08,"conversion_rate":2.86,"aov":27.03},{"session_month":"2025-08","sessions":10349,"unique_users":5812,"conversions":320,"revenue":9584.49,"conversion_rate":3.09,"aov":29.95},{"session_month":"2025-09","sessions":9990,"unique_users":5702,"conversions":292,"revenue":7490.98,"conversion_rate":2.92,"aov":25.65},{"session_month":"2025-10","sessions":10221,"unique_users":5783,"conversions":323,"revenue":9300.47,"conversion_rate":3.16,"aov":28.79},{"session_month":"2025-11","sessions":9715,"unique_users":5626,"conversions":310,"revenue":8133.8,"conversion_rate":3.19,"aov":26.24},{"session_month":"2025-12","sessions":10024,"unique_users":5740,"conversions":307,"revenue":7821.86,"conversion_rate":3.06,"aov":25.48}],"user_journey":[{"landing_page":"/","sessions":28164,"conversions":883,"conversion_rate":3.14},{"landing_page":"/google+redesign/apparel","sessions":11252,"conversions":333,"conversion_rate":2.96},{"landing_page":"/google+redesign/bags","sessions":8468,"conversions":259,"conversion_rate":3.06},{"landing_page":"/basket","sessions":8398,"conversions":261,"conversion_rate":3.11},{"landing_page":"/google+redesign/drinkware","sessions":7115,"conversions":203,"conversion_rate":2.85},{"landing_page":"/google+redesign/bestsellers","sessions":7088,"conversions":217,"conversion_rate":3.06},{"landing_page":"/google+redesign/new","sessions":6952,"conversions":200,"conversion_rate":2.88},{"landing_page":"/google+redesign/electronics","sessions":5676,"conversions":181,"conversion_rate":3.19},{"landing_page":"/google+redesign/apparel/mens","sessions":5661,"conversions":167,"conversion_rate":2.95},{"landing_page":"/google+redesign/sale","sessions":5593,"conversions":172,"conversion_rate":3.08}],"summary":{"total_users":8000,"total_sessions":120000,"total_events":1059596,"total_purchases":3549,"total_revenue":94786.79,"avg_order_value":26.71,"purchase_conversion_rate":2.96}};

const fmt = n => n >= 1e6 ? `${(n/1e6).toFixed(1)}M` : n >= 1e3 ? `${(n/1e3).toFixed(0)}K` : String(n);
const fmtUsd = n => n >= 1e3 ? `$${(n/1e3).toFixed(1)}K` : `$${n.toFixed(2)}`;
const SRC_COLORS = {"google":"#4285F4","(direct)":"#34A853","youtube.com":"#FF0000","newsletter":"#9C27B0","facebook.com":"#1877F2","twitter.com":"#1DA1F2","partners":"#FF6F00","bing":"#008373"};
const FUNNEL_COLORS = ["#1e88e5","#5e35b1","#8e24aa","#e53935","#f4511e","#43a047"];

function KPI({ label, value, sub, color }) {
  return (
    <div style={{ padding: "18px 22px", background: "var(--card)", borderRadius: 10, border: "1px solid var(--border)" }}>
      <div style={{ fontSize: 11, fontWeight: 500, color: "var(--dim)", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: color || "var(--fg)", fontVariantNumeric: "tabular-nums" }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: "var(--dim)", marginTop: 3 }}>{sub}</div>}
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div style={{ background: "var(--card)", borderRadius: 10, border: "1px solid var(--border)", padding: 22, overflow: "hidden" }}>
      {title && <div style={{ fontSize: 13, fontWeight: 600, color: "var(--fg)", marginBottom: 14, letterSpacing: "-0.01em" }}>{title}</div>}
      {children}
    </div>
  );
}

const TABS = ["Overview", "Funnel", "Channels", "Products", "Geo", "Trends"];

function Overview() {
  const s = D.summary;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14 }}>
        <KPI label="Sessions" value={fmt(s.total_sessions)} sub="Jan-Dec 2025" />
        <KPI label="Users" value={fmt(s.total_users)} />
        <KPI label="Events" value={fmt(s.total_events)} />
        <KPI label="Purchases" value={fmt(s.total_purchases)} color="#43a047" />
        <KPI label="Revenue" value={fmtUsd(s.total_revenue)} color="#1e88e5" />
        <KPI label="CVR" value={`${s.purchase_conversion_rate}%`} color="#8e24aa" />
        <KPI label="AOV" value={`$${s.avg_order_value}`} />
      </div>
      <Card title="Monthly Revenue">
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={D.monthly_trends} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <defs><linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1e88e5" stopOpacity={0.3}/><stop offset="100%" stopColor="#1e88e5" stopOpacity={0.02}/></linearGradient></defs>
            <CartesianGrid stroke="var(--grid)" strokeDasharray="3 3" />
            <XAxis dataKey="session_month" tick={{ fontSize: 11, fill: "var(--dim)" }} tickFormatter={v => v.slice(5)} />
            <YAxis tick={{ fontSize: 11, fill: "var(--dim)" }} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
            <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} formatter={v => [`$${Number(v).toLocaleString()}`, "Revenue"]} />
            <Area type="monotone" dataKey="revenue" stroke="#1e88e5" fill="url(#gRev)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </Card>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Card title="Device Split">
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={D.device_metrics} dataKey="sessions" nameKey="device_category" cx="50%" cy="50%" outerRadius={70} label={({ device_category, share_pct }) => `${device_category} ${share_pct}%`} labelLine={false} fontSize={11}>
                {D.device_metrics.map((_, i) => <Cell key={i} fill={["#1e88e5","#8e24aa","#f4511e"][i]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Top Landing Pages (CVR)">
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {D.user_journey.slice(0, 6).map(p => (
              <div key={p.landing_page} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, padding: "6px 0", borderBottom: "1px solid var(--border)" }}>
                <span style={{ color: "var(--fg)", fontWeight: 500, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.landing_page === "/" ? "Homepage" : p.landing_page.split("/").pop()}</span>
                <span style={{ color: "var(--dim)" }}>{fmt(p.sessions)} sess / <span style={{ color: "#43a047", fontWeight: 600 }}>{p.conversion_rate}%</span></span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function FunnelView() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Card title="E-Commerce Conversion Funnel">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={D.ecommerce_funnel} layout="vertical" margin={{ top: 5, right: 30, bottom: 5, left: 110 }}>
            <CartesianGrid stroke="var(--grid)" strokeDasharray="3 3" />
            <XAxis type="number" tick={{ fontSize: 11, fill: "var(--dim)" }} tickFormatter={fmt} />
            <YAxis type="category" dataKey="label" tick={{ fontSize: 12, fill: "var(--fg)" }} width={100} />
            <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} formatter={v => [fmt(v), "Sessions"]} />
            <Bar dataKey="sessions" radius={[0,6,6,0]}>
              {D.ecommerce_funnel.map((_, i) => <Cell key={i} fill={FUNNEL_COLORS[i]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>
      <Card title="Stage Conversion Rates">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12 }}>
          {D.ecommerce_funnel.slice(1).map((s, i) => (
            <div key={s.stage} style={{ padding: 14, borderRadius: 8, border: "1px solid var(--border)", textAlign: "center" }}>
              <div style={{ fontSize: 10, color: "var(--dim)", marginBottom: 4 }}>{s.label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: FUNNEL_COLORS[i + 1] }}>{s.stage_conversion}%</div>
              <div style={{ fontSize: 10, color: "var(--dim)" }}>{fmt(s.sessions)} sessions</div>
            </div>
          ))}
        </div>
      </Card>
      <Card title="Funnel Insight">
        <div style={{ padding: "14px 18px", background: "rgba(30,136,229,0.06)", borderRadius: 8, border: "1px solid rgba(30,136,229,0.15)", fontSize: 13, lineHeight: 1.7, color: "var(--fg)" }}>
          <strong>Biggest drop-off: Session Start to View Item List (38.1%).</strong> 62% of sessions never browse products. The second major drop is View Item to Add to Cart (34.2%). Once users begin checkout, 65.6% complete purchase, which is healthy. Priority: improve product discovery from landing pages to increase the browse-to-view rate.
        </div>
      </Card>
    </div>
  );
}

function ChannelsView() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Card title="Channel Attribution">
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border)" }}>
              {["Source","Sessions","Conversions","Revenue","CVR","Avg Pages","Engagement"].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "6px 10px", fontSize: 10, color: "var(--dim)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.03em" }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {D.channel_attribution.map(c => (
                <tr key={c.traffic_source} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "8px 10px", fontWeight: 600 }}><span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 2, background: SRC_COLORS[c.traffic_source] || "#666", marginRight: 8 }} />{c.traffic_source}</td>
                  <td style={{ padding: "8px 10px" }}>{fmt(c.sessions)}</td>
                  <td style={{ padding: "8px 10px" }}>{fmt(c.conversions)}</td>
                  <td style={{ padding: "8px 10px", color: "#1e88e5", fontWeight: 600 }}>{fmtUsd(c.revenue)}</td>
                  <td style={{ padding: "8px 10px", fontWeight: 600, color: c.conversion_rate > 3.1 ? "#43a047" : "var(--fg)" }}>{c.conversion_rate}%</td>
                  <td style={{ padding: "8px 10px" }}>{c.avg_pageviews}</td>
                  <td style={{ padding: "8px 10px" }}>{c.avg_engagement_sec}s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card title="Revenue by Source">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={D.channel_attribution} margin={{ top: 5, right: 20, bottom: 50, left: 0 }}>
            <CartesianGrid stroke="var(--grid)" strokeDasharray="3 3" />
            <XAxis dataKey="traffic_source" tick={{ fontSize: 11, fill: "var(--dim)", angle: -30, textAnchor: "end" }} height={50} />
            <YAxis tick={{ fontSize: 11, fill: "var(--dim)" }} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
            <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} formatter={v => [`$${Number(v).toLocaleString()}`, "Revenue"]} />
            <Bar dataKey="revenue" name="Revenue" radius={[6,6,0,0]}>
              {D.channel_attribution.map((c, i) => <Cell key={i} fill={SRC_COLORS[c.traffic_source] || "#666"} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

function ProductsView() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Card title="Product Performance (Views vs Add-to-Cart Rate)">
        <ResponsiveContainer width="100%" height={420}>
          <BarChart data={D.product_performance.slice(0, 10)} layout="vertical" margin={{ top: 5, right: 30, bottom: 5, left: 160 }}>
            <CartesianGrid stroke="var(--grid)" strokeDasharray="3 3" />
            <XAxis type="number" tick={{ fontSize: 11, fill: "var(--dim)" }} />
            <YAxis type="category" dataKey="item_name" tick={{ fontSize: 11, fill: "var(--fg)" }} width={150} />
            <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
            <Bar dataKey="views" name="Views" fill="#1e88e5" radius={[0,6,6,0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
      <Card title="Add-to-Cart Rate by Product">
        <ResponsiveContainer width="100%" height={420}>
          <BarChart data={D.product_performance.slice(0, 10)} layout="vertical" margin={{ top: 5, right: 30, bottom: 5, left: 160 }}>
            <CartesianGrid stroke="var(--grid)" strokeDasharray="3 3" />
            <XAxis type="number" tick={{ fontSize: 11, fill: "var(--dim)" }} domain={[25, 35]} />
            <YAxis type="category" dataKey="item_name" tick={{ fontSize: 11, fill: "var(--fg)" }} width={150} />
            <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
            <Bar dataKey="atc_rate" name="ATC Rate (%)" fill="#43a047" radius={[0,6,6,0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

function GeoView() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Card title="Sessions and Conversions by Country">
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead><tr style={{ borderBottom: "2px solid var(--border)" }}>
              {["Country","Sessions","Conversions","CVR"].map(h => (
                <th key={h} style={{ textAlign: "left", padding: "6px 10px", fontSize: 10, color: "var(--dim)", fontWeight: 600, textTransform: "uppercase" }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {D.geo_metrics.map(g => (
                <tr key={g.country} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "8px 10px", fontWeight: 600 }}>{g.country}</td>
                  <td style={{ padding: "8px 10px" }}>{fmt(g.sessions)}</td>
                  <td style={{ padding: "8px 10px" }}>{fmt(g.conversions)}</td>
                  <td style={{ padding: "8px 10px", fontWeight: 600, color: g.conversion_rate > 3.1 ? "#43a047" : "var(--fg)" }}>{g.conversion_rate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card title="Sessions by Country">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={D.geo_metrics} margin={{ top: 5, right: 20, bottom: 50, left: 0 }}>
            <CartesianGrid stroke="var(--grid)" strokeDasharray="3 3" />
            <XAxis dataKey="country" tick={{ fontSize: 10, fill: "var(--dim)", angle: -30, textAnchor: "end" }} height={60} />
            <YAxis tick={{ fontSize: 11, fill: "var(--dim)" }} tickFormatter={fmt} />
            <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
            <Bar dataKey="sessions" fill="#5e35b1" radius={[6,6,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

function TrendsView() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Card title="Monthly Sessions and Users">
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={D.monthly_trends} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid stroke="var(--grid)" strokeDasharray="3 3" />
            <XAxis dataKey="session_month" tick={{ fontSize: 11, fill: "var(--dim)" }} tickFormatter={v => v.slice(5)} />
            <YAxis tick={{ fontSize: 11, fill: "var(--dim)" }} tickFormatter={fmt} />
            <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
            <Line type="monotone" dataKey="sessions" stroke="#1e88e5" strokeWidth={2} dot={{ r: 3 }} name="Sessions" />
            <Line type="monotone" dataKey="unique_users" stroke="#8e24aa" strokeWidth={2} dot={{ r: 3 }} name="Users" />
          </LineChart>
        </ResponsiveContainer>
      </Card>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Card title="Conversion Rate Trend">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={D.monthly_trends} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid stroke="var(--grid)" strokeDasharray="3 3" />
              <XAxis dataKey="session_month" tick={{ fontSize: 11, fill: "var(--dim)" }} tickFormatter={v => v.slice(5)} />
              <YAxis tick={{ fontSize: 11, fill: "var(--dim)" }} domain={[2.5, 3.5]} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
              <Line type="monotone" dataKey="conversion_rate" stroke="#43a047" strokeWidth={2} dot={{ r: 3 }} name="CVR %" />
            </LineChart>
          </ResponsiveContainer>
        </Card>
        <Card title="Avg Order Value Trend">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={D.monthly_trends} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <CartesianGrid stroke="var(--grid)" strokeDasharray="3 3" />
              <XAxis dataKey="session_month" tick={{ fontSize: 11, fill: "var(--dim)" }} tickFormatter={v => v.slice(5)} />
              <YAxis tick={{ fontSize: 11, fill: "var(--dim)" }} domain={[20, 32]} tickFormatter={v => `$${v}`} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} formatter={v => [`$${v}`, "AOV"]} />
              <Line type="monotone" dataKey="aov" stroke="#f4511e" strokeWidth={2} dot={{ r: 3 }} name="AOV" />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}

const TAB_MAP = { Overview, Funnel: FunnelView, Channels: ChannelsView, Products: ProductsView, Geo: GeoView, Trends: TrendsView };

export default function App() {
  const [tab, setTab] = useState("Overview");
  const View = TAB_MAP[tab];
  return (
    <div style={{ "--bg": "#0f1117", "--card": "#181b25", "--border": "#262a37", "--fg": "#e1e5ee", "--dim": "#6b7280", "--grid": "rgba(107,114,128,0.1)", minHeight: "100vh", background: "var(--bg)", color: "var(--fg)", fontFamily: "'IBM Plex Sans', -apple-system, sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "22px 18px" }}>
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: "#1e88e5", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 3 }}>GA4 Web Analytics</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: 0, letterSpacing: "-0.02em" }}>E-Commerce Performance Dashboard</h1>
          <div style={{ fontSize: 12, color: "var(--dim)", marginTop: 5 }}>8K users / 120K sessions / 1M+ events / 3.5K purchases / $94.8K revenue</div>
        </div>
        <div style={{ display: "flex", gap: 2, marginBottom: 24, borderBottom: "1px solid var(--border)", overflowX: "auto" }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ padding: "9px 16px", border: "none", borderBottom: tab === t ? "2px solid #1e88e5" : "2px solid transparent", background: "transparent", color: tab === t ? "#1e88e5" : "var(--dim)", fontSize: 13, fontWeight: tab === t ? 600 : 400, cursor: "pointer", whiteSpace: "nowrap" }}>{t}</button>
          ))}
        </div>
        <View />
        <div style={{ marginTop: 40, paddingTop: 20, borderTop: "1px solid var(--border)", display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--dim)" }}>
          <div>Built by Nicholas Hidalgo / GA4 schema data (Google Merchandise Store model)</div>
          <div>Python + pandas + React + Recharts / github.com/nicholasjh-work/ga4-analytics-dashboard</div>
        </div>
      </div>
    </div>
  );
}
