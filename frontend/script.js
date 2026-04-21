/**
 * Global Ripple Effects — Frontend Script
 * Handles: Dashboard charts, map rendering, scenario API calls
 */

const API_BASE = "";

/* ============================================================
   Utility helpers
============================================================ */
function showLoading() {
  const el = document.getElementById("loadingOverlay");
  if (el) el.classList.add("visible");
}
function hideLoading() {
  const el = document.getElementById("loadingOverlay");
  if (el) el.classList.remove("visible");
}

async function fetchScenario(level) {
  const res = await fetch(`${API_BASE}/scenario/${level}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

async function fetchCountries() {
  const res = await fetch(`${API_BASE}/countries`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

/* ============================================================
   DASHBOARD
============================================================ */
let oilChart = null;
let inflationChart = null;
let stockChart = null;
let currentLevel = "medium";

function initDashboard() {
  buildOilChart();
  buildInflationChart();
  buildStockChart();
  loadScenario("medium");

  // Scenario button listeners
  document.querySelectorAll(".scenario-btn[data-level]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".scenario-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const level = btn.getAttribute("data-level");
      currentLevel = level;
      loadScenario(level);
    });
  });
}

async function loadScenario(level) {
  showLoading();
  try {
    const data = await fetchScenario(level);
    updateMetrics(data, level);
    updateOilChart(data);
    updateInflationChart(data);
    updateStockChart(data, level);
    updateCountryTable(data.countries || []);
    updateBanner(level, data.description);
  } catch (err) {
    console.error("Failed to load scenario:", err);
    alert("⚠️ Could not connect to the backend API.\nMake sure Flask is running on http://localhost:5000");
  } finally {
    hideLoading();
  }
}

/* ---- Metrics ---- */
function updateMetrics(data, level) {
  const baselineOil = 80;
  const oilPct = Math.round(((data.oil_price - baselineOil) / baselineOil) * 100);
  const avgInflation = Object.values(data.inflation).reduce((a, b) => a + b, 0) / Object.values(data.inflation).length;

  setText("metricOil", `$${data.oil_price}`);
  setText("metricInflation", `${avgInflation.toFixed(1)}%`);
  setText("metricTrade", `${data.trade_disruption}%`);
  setText("metricSentiment", data.market_sentiment);
  setText("metricOilChange", `↑ +${oilPct}% vs baseline`);

  const sentimentMap = {
    low: { label: "↑ Slight risk-off", cls: "up" },
    medium: { label: "↑ Risk-off mode", cls: "up" },
    high: { label: "🚨 Extreme fear", cls: "up" },
  };
  const s = sentimentMap[level] || sentimentMap.medium;
  const sentEl = document.getElementById("metricSentimentChange");
  if (sentEl) { sentEl.textContent = s.label; sentEl.className = `metric-change ${s.cls}`; }

  // Oil chart label
  setText("oilChartLabel", `$${data.oil_price}/bbl`);
  setText("stockLabel", capitalize(level) + " Conflict");
}

/* ---- Banner ---- */
function updateBanner(level, desc) {
  const banner = document.getElementById("scenarioBanner");
  const title = document.getElementById("bannerTitle");
  const descEl = document.getElementById("bannerDesc");
  if (banner) {
    banner.className = `scenario-banner ${level} mt-2`;
    if (title) title.textContent = `${capitalize(level)} Conflict:`;
    if (descEl) descEl.textContent = desc;
  }
}

/* ---- Oil Chart ---- */
function buildOilChart() {
  const ctx = document.getElementById("oilChart");
  if (!ctx) return;
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  oilChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: months,
      datasets: [{
        label: "Oil Price ($/bbl)",
        data: Array(12).fill(80),
        borderColor: "#2e6da4",
        backgroundColor: "rgba(46,109,164,0.08)",
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        tension: 0.4,
        fill: true,
      }],
    },
    options: chartOptions("$/bbl"),
  });
}

function updateOilChart(data) {
  if (!oilChart) return;
  oilChart.data.datasets[0].data = data.oil_price_trend;
  oilChart.update("active");
}

/* ---- Inflation Chart ---- */
function buildInflationChart() {
  const ctx = document.getElementById("inflationChart");
  if (!ctx) return;
  inflationChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["United States", "India", "EU", "China"],
      datasets: [{
        label: "Inflation (%)",
        data: [5.5, 9.8, 6.8, 3.9],
        backgroundColor: ["#4a8fc1", "#c0392b", "#2e6da4", "#d35400"],
        borderRadius: 5,
      }],
    },
    options: {
      ...chartOptions("%"),
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx) => ` ${ctx.parsed.y.toFixed(1)}%`,
          },
        },
      },
    },
  });
}

function updateInflationChart(data) {
  if (!inflationChart) return;
  inflationChart.data.datasets[0].data = [
    data.inflation.US,
    data.inflation.India,
    data.inflation.EU,
    data.inflation.China,
  ];
  inflationChart.update("active");
}

/* ---- Stock Chart ---- */
function buildStockChart() {
  const ctx = document.getElementById("stockChart");
  if (!ctx) return;
  stockChart = new Chart(ctx, {
    type: "line",
    data: {
      labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      datasets: [
        { label: "S&P 500", data: [], borderColor: "#2e6da4", backgroundColor: "transparent", borderWidth: 2, tension: 0.4, pointRadius: 3 },
        { label: "Nifty 50", data: [], borderColor: "#c0392b", backgroundColor: "transparent", borderWidth: 2, tension: 0.4, pointRadius: 3 },
        { label: "DAX", data: [], borderColor: "#1e7e34", backgroundColor: "transparent", borderWidth: 2, tension: 0.4, pointRadius: 3 },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "top", labels: { font: { size: 12 }, color: "#374151", padding: 16 } },
        tooltip: { mode: "index", intersect: false },
      },
      scales: {
        x: { grid: { color: "rgba(0,0,0,0.04)" }, ticks: { color: "#6b7280", font: { size: 11 } } },
        y: {
          grid: { color: "rgba(0,0,0,0.04)" },
          ticks: {
            color: "#6b7280",
            font: { size: 11 },
            callback: (v) => v.toLocaleString(),
          },
        },
      },
    },
  });
}

function updateStockChart(data, level) {
  if (!stockChart) return;
  const s = data.stock_indices;
  stockChart.data.labels = s.labels;
  stockChart.data.datasets[0].data = s.SP500;
  stockChart.data.datasets[1].data = s.Nifty;
  stockChart.data.datasets[2].data = s.DAX;
  stockChart.update("active");
}

/* ---- Country Table ---- */
function updateCountryTable(countries) {
  const tbody = document.getElementById("countryTableBody");
  if (!tbody) return;
  if (!countries.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:2rem;color:var(--neutral-400);">No data available.</td></tr>`;
    return;
  }
  const sorted = [...countries].sort((a, b) => Math.abs(b.adjusted_impact) - Math.abs(a.adjusted_impact));
  tbody.innerHTML = sorted.map((c) => {
    const depStr = c.oil_dependency > 0 ? `${c.oil_dependency}% import` : `${Math.abs(c.oil_dependency)}% export`;
    const infColor = c.adjusted_inflation > 10 ? "var(--danger)" : c.adjusted_inflation > 5 ? "#d35400" : "var(--success)";
    const impact = c.adjusted_impact;
    const impColor = impact < 0 ? "var(--success)" : impact >= 7 ? "var(--danger)" : impact >= 4 ? "#d35400" : "var(--neutral-700)";
    const typePill = { importer: "pill-red", exporter: "pill-green", belligerent: "pill-red", neutral: "pill-gray" }[c.type] || "pill-gray";
    return `
      <tr>
        <td style="font-weight:600;">${c.name}</td>
        <td><span class="impact-pill ${typePill}" style="padding:0.2rem 0.6rem; border-radius:12px; font-size:0.72rem; font-weight:700;">${capitalize(c.type)}</span></td>
        <td style="text-align:right;">${depStr}</td>
        <td style="text-align:right; font-weight:600; color:${infColor};">${c.adjusted_inflation.toFixed(1)}%</td>
        <td style="text-align:right; font-weight:700; color:${impColor};">${impact > 0 ? "▲ " : "▼ "}${Math.abs(impact)}</td>
      </tr>`;
  }).join("");
}

/* ---- Chart defaults ---- */
function chartOptions(unit) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.parsed.y} ${unit}`,
        },
      },
    },
    scales: {
      x: { grid: { color: "rgba(0,0,0,0.04)" }, ticks: { color: "#6b7280", font: { size: 11 } } },
      y: { grid: { color: "rgba(0,0,0,0.04)" }, ticks: { color: "#6b7280", font: { size: 11 } } },
    },
  };
}

/* ============================================================
   MAP
============================================================ */
let leafletMap = null;
let markersLayer = null;
let mapCurrentLevel = "medium";

function initMap() {
  // Init Leaflet map
  leafletMap = L.map("map", {
    center: [20, 10],
    zoom: 2,
    minZoom: 1,
    maxZoom: 6,
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(leafletMap);

  markersLayer = L.layerGroup().addTo(leafletMap);

  // Scenario buttons on map page
  document.querySelectorAll("#mapScenarioButtons .scenario-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#mapScenarioButtons .scenario-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const level = btn.getAttribute("data-level");
      mapCurrentLevel = level;
      loadMap(level);
    });
  });

  loadMap("medium");
}

async function loadMap(level) {
  try {
    const data = await fetchScenario(level);
    const countries = data.countries || [];
    renderMarkers(countries, level);
    renderImpactLists(countries);
    updateMapBanner(level, data.description);
  } catch (err) {
    console.error("Map load failed:", err);
    alert("⚠️ Could not connect to the backend API.\nMake sure Flask is running on http://localhost:5000");
  }
}

function updateMapBanner(level, desc) {
  const banner = document.getElementById("mapBanner");
  const descEl = document.getElementById("mapScenarioDescText");
  if (banner) banner.className = `scenario-banner ${level}`;
  if (banner) banner.innerHTML = `<strong>${capitalize(level)} Conflict:</strong> ${desc}`;
  if (descEl) descEl.textContent = `Showing economic impact under ${capitalize(level)} Conflict scenario.`;
}

function getMarkerColor(country) {
  if (country.type === "belligerent") return "#4b5563";        // grey
  const score = country.adjusted_impact;
  if (score < 0) return "#2563eb";                             // blue = benefit
  if (score >= 7) return "#dc2626";                            // red = high impact
  if (score >= 4) return "#f59e0b";                            // yellow = medium
  return "#16a34a";                                            // green = low
}

function getImpactLabel(country) {
  if (country.type === "belligerent") return "Conflict Zone";
  const score = country.adjusted_impact;
  if (score < 0) return "Economic Benefit";
  if (score >= 7) return "High Impact";
  if (score >= 4) return "Medium Impact";
  return "Low Impact";
}

function renderMarkers(countries, level) {
  markersLayer.clearLayers();
  countries.forEach((c) => {
    if (!c.lat || !c.lon) return;
    const color = getMarkerColor(c);
    const label = getImpactLabel(c);
    const depStr = c.oil_dependency > 0
      ? `${c.oil_dependency}% imported`
      : `${Math.abs(c.oil_dependency)}% exported`;

    const marker = L.circleMarker([c.lat, c.lon], {
      radius: 10,
      fillColor: color,
      color: "#ffffff",
      weight: 2,
      opacity: 1,
      fillOpacity: 0.85,
    });

    marker.bindPopup(`
      <div class="popup-country">${c.name}</div>
      <div class="popup-row">
        <span class="popup-label">Classification</span>
        <span class="popup-val">${capitalize(c.type)}</span>
      </div>
      <div class="popup-row">
        <span class="popup-label">Oil Dependency</span>
        <span class="popup-val">${depStr}</span>
      </div>
      <div class="popup-row">
        <span class="popup-label">Impact Score</span>
        <span class="popup-val">${c.adjusted_impact > 0 ? "▲" : "▼"} ${Math.abs(c.adjusted_impact)} / 10</span>
      </div>
      <div class="popup-row">
        <span class="popup-label">Projected Inflation</span>
        <span class="popup-val">${c.adjusted_inflation.toFixed(1)}%</span>
      </div>
      <div style="margin-top:6px;">
        <span class="popup-badge impact-${label.toLowerCase().replace(" ", "-")}">${label}</span>
      </div>
    `);

    marker.bindTooltip(`<b>${c.name}</b> — ${label}`, { direction: "top" });
    marker.addTo(markersLayer);
  });
}

function renderImpactLists(countries) {
  const impacted = document.getElementById("mostImpacted");
  const benefited = document.getElementById("mostBenefited");
  if (!impacted || !benefited) return;

  const harmed = countries.filter((c) => c.adjusted_impact > 0)
    .sort((a, b) => b.adjusted_impact - a.adjusted_impact)
    .slice(0, 5);

  const helped = countries.filter((c) => c.adjusted_impact < 0)
    .sort((a, b) => a.adjusted_impact - b.adjusted_impact)
    .slice(0, 5);

  impacted.innerHTML = harmed.map((c) => `
    <div class="stat-row">
      <span class="label">${c.name}</span>
      <span class="value" style="color:var(--danger);">Impact ▲ ${c.adjusted_impact} | Inflation ${c.adjusted_inflation.toFixed(1)}%</span>
    </div>`).join("");

  benefited.innerHTML = helped.map((c) => `
    <div class="stat-row">
      <span class="label">${c.name}</span>
      <span class="value" style="color:var(--success);">Benefit ▼ ${Math.abs(c.adjusted_impact)} | Inflation ${c.adjusted_inflation.toFixed(1)}%</span>
    </div>`).join("");
}

/* ============================================================
   Helpers
============================================================ */
function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Pill class used in table (defined globally for reuse)
const impactPillClass = {
  "High Impact": "pill-red",
  "Medium Impact": "pill-orange",
  "Low Impact": "pill-green",
  "Economic Benefit": "pill-blue",
  "Conflict Zone": "pill-gray",
};
