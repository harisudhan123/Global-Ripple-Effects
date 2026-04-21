# 🌍 Global Ripple Effects: War Impact on World Economy

An interactive fullstack web simulation platform that models how armed conflict between major nations sends cascading economic shockwaves across the globe — from oil prices and inflation to trade routes and stock markets.

---

## 📸 Pages

| Page | Description |
|------|-------------|
| **Home** | Project overview, mechanism cards, scenario previews |
| **Dashboard** | Live charts (oil, inflation, stocks), metrics, winners & losers |
| **World Map** | Leaflet.js interactive map with country impact markers |
| **Analysis** | Cause-effect chains, country profiles, historical data, sector table |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, JavaScript (Vanilla) |
| Charts | [Chart.js](https://www.chartjs.org/) |
| Map | [Leaflet.js](https://leafletjs.com/) + OpenStreetMap |
| Backend | Python [Flask](https://flask.palletsprojects.com/) |
| Database | [MongoDB Atlas](https://www.mongodb.com/atlas) |
| CORS | Flask-CORS |

---

## 📁 Project Structure

```
Global-Ripple-Effects/
├── backend/
│   ├── app.py            # Flask entry point — serves frontend + API
│   ├── routes.py         # REST API endpoints
│   ├── models.py         # MongoDB connection + seed data
│   └── requirements.txt  # Python dependencies
├── frontend/
│   ├── index.html        # Home page
│   ├── dashboard.html    # Simulation dashboard
│   ├── map.html          # World map
│   ├── analysis.html     # Cause-effect analysis
│   ├── styles.css        # Stylesheet (classic, neutral design)
│   └── script.js         # Frontend JS (charts, API calls, Leaflet map)
├── start_server.bat      # One-click launcher (Windows)
├── .gitignore
└── README.md
```

---

## ⚙️ Setup & Run

### Prerequisites
- Python 3.8+
- pip
- MongoDB Atlas account (or local MongoDB)

### 1. Clone the repository
```bash
git clone https://github.com/harisudhan123/Global-Ripple-Effects.git
cd Global-Ripple-Effects
```

### 2. Configure MongoDB
Open `backend/models.py` and set your MongoDB connection string:
```python
MONGO_URI = "your-mongodb-connection-string"
```

### 3. Install dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 4. Start the server
```bash
python app.py
```
Or on Windows, double-click **`start_server.bat`**.

### 5. Open in browser
```
http://localhost:5000
```
The database is **auto-seeded** on first run — no manual setup needed.

---

## 🔌 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Home page |
| `/dashboard` | GET | Dashboard page |
| `/map` | GET | World map page |
| `/analysis` | GET | Analysis page |
| `/scenario/<level>` | GET | Simulation data (`low` / `medium` / `high`) |
| `/countries` | GET | All 20 countries with base data |
| `/health` | GET | Health check |

### Sample Response — `/scenario/high`
```json
{
  "level": "high",
  "oil_price": 130,
  "oil_price_trend": [80, 90, 100, 110, 118, 125, 130, 132, 130, 128, 130, 131],
  "inflation": { "US": 8.5, "India": 14.2, "EU": 10.1, "China": 6.3 },
  "stock_indices": {
    "labels": ["Jan","Feb","Mar","Apr","May","Jun"],
    "SP500": [4800, 4500, 4200, 3900, 3700, 3750],
    "Nifty": [21000, 20000, 18900, 17800, 17000, 17200],
    "DAX": [16500, 15700, 14800, 14000, 13400, 13600]
  },
  "trade_disruption": 52,
  "market_sentiment": "Panic",
  "countries": [ ... ]
}
```

---

## 🧮 Simulation Logic

```
Low Conflict    → Oil: $80/bbl  | Inflation multiplier: ×1.1 | Trade disruption: 10%
Medium Conflict → Oil: $100/bbl | Inflation multiplier: ×1.3 | Trade disruption: 28%
High Conflict   → Oil: $130/bbl | Inflation multiplier: ×1.6 | Trade disruption: 52%
```

**Country impact formula:**
- **Oil importers** → higher oil dependency = higher inflation impact
- **Oil exporters** → benefit from higher prices (negative impact score)
- **Belligerents** → extreme inflation + economic isolation

---

## 🗺️ Countries Covered (20)

United States, India, China, Germany, Japan, Saudi Arabia, Russia, Iran, UAE, Brazil, South Korea, France, United Kingdom, Canada, Australia, Pakistan, Turkey, Norway, Iraq, South Africa

---

## 📊 Features

- ✅ 3 conflict scenarios (Low / Medium / High) with live chart updates
- ✅ Oil price trend chart (12-month)
- ✅ Inflation comparison bar chart (US, India, EU, China)
- ✅ Stock indices line chart (S&P 500, Nifty 50, DAX)
- ✅ Interactive Leaflet.js world map with color-coded markers
- ✅ Country impact table (sorted by severity)
- ✅ Winners & Losers analysis
- ✅ 4 cause-effect chain diagrams
- ✅ Historical precedents table (6 real conflicts)
- ✅ Sector-by-sector impact matrix (10 sectors × 3 levels)
- ✅ MongoDB Atlas integration with auto-seeding

---

## 📄 License

MIT License — free to use and modify.

---

*Built for Hackathon 2025 — Simulating global economic consequences of armed conflict.*
