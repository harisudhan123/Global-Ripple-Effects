from pymongo import MongoClient
import os

MONGO_URI = os.environ.get("MONGO_URI", "mongodb+srv://hackathon:harisudhan@harisudhan.hzjwee.mongodb.net/")
DB_NAME = "war_economy_db"

client = MongoClient(MONGO_URI)
db = client[DB_NAME]

countries_collection = db["countries"]
scenarios_collection = db["scenarios"]

COUNTRIES_SEED = [
    {"name": "United States", "code": "US", "lat": 37.09, "lon": -95.71, "oil_dependency": 20, "base_inflation": 3.5, "impact_score": 5, "type": "importer"},
    {"name": "India", "code": "IN", "lat": 20.59, "lon": 78.96, "oil_dependency": 85, "base_inflation": 6.5, "impact_score": 8, "type": "importer"},
    {"name": "China", "code": "CN", "lat": 35.86, "lon": 104.19, "oil_dependency": 72, "base_inflation": 2.1, "impact_score": 7, "type": "importer"},
    {"name": "Germany", "code": "DE", "lat": 51.16, "lon": 10.45, "oil_dependency": 65, "base_inflation": 4.2, "impact_score": 7, "type": "importer"},
    {"name": "Japan", "code": "JP", "lat": 36.20, "lon": 138.25, "oil_dependency": 90, "base_inflation": 2.0, "impact_score": 9, "type": "importer"},
    {"name": "Saudi Arabia", "code": "SA", "lat": 23.89, "lon": 45.08, "oil_dependency": -90, "base_inflation": 1.2, "impact_score": -8, "type": "exporter"},
    {"name": "Russia", "code": "RU", "lat": 61.52, "lon": 105.31, "oil_dependency": -80, "base_inflation": 7.5, "impact_score": -6, "type": "exporter"},
    {"name": "Iran", "code": "IR", "lat": 32.42, "lon": 53.68, "oil_dependency": -85, "base_inflation": 40.0, "impact_score": 10, "type": "belligerent"},
    {"name": "UAE", "code": "AE", "lat": 23.42, "lon": 53.84, "oil_dependency": -75, "base_inflation": 2.5, "impact_score": -7, "type": "exporter"},
    {"name": "Brazil", "code": "BR", "lat": -14.23, "lon": -51.92, "oil_dependency": 10, "base_inflation": 5.0, "impact_score": 3, "type": "neutral"},
    {"name": "South Korea", "code": "KR", "lat": 35.90, "lon": 127.76, "oil_dependency": 88, "base_inflation": 3.1, "impact_score": 8, "type": "importer"},
    {"name": "France", "code": "FR", "lat": 46.22, "lon": 2.21, "oil_dependency": 60, "base_inflation": 3.8, "impact_score": 6, "type": "importer"},
    {"name": "United Kingdom", "code": "GB", "lat": 55.37, "lon": -3.43, "oil_dependency": 50, "base_inflation": 4.5, "impact_score": 5, "type": "importer"},
    {"name": "Canada", "code": "CA", "lat": 56.13, "lon": -106.34, "oil_dependency": -20, "base_inflation": 2.8, "impact_score": -3, "type": "exporter"},
    {"name": "Australia", "code": "AU", "lat": -25.27, "lon": 133.77, "oil_dependency": 30, "base_inflation": 3.0, "impact_score": 4, "type": "neutral"},
    {"name": "Pakistan", "code": "PK", "lat": 30.37, "lon": 69.34, "oil_dependency": 80, "base_inflation": 28.0, "impact_score": 9, "type": "importer"},
    {"name": "Turkey", "code": "TR", "lat": 38.96, "lon": 35.24, "oil_dependency": 70, "base_inflation": 65.0, "impact_score": 8, "type": "importer"},
    {"name": "Norway", "code": "NO", "lat": 60.47, "lon": 8.46, "oil_dependency": -95, "base_inflation": 3.3, "impact_score": -9, "type": "exporter"},
    {"name": "Iraq", "code": "IQ", "lat": 33.22, "lon": 43.67, "oil_dependency": -88, "base_inflation": 6.0, "impact_score": -7, "type": "exporter"},
    {"name": "South Africa", "code": "ZA", "lat": -30.55, "lon": 22.93, "oil_dependency": 55, "base_inflation": 5.5, "impact_score": 6, "type": "importer"},
]

SCENARIOS_SEED = [
    {
        "level": "low",
        "oil_price": 80,
        "oil_price_trend": [72, 74, 75, 77, 78, 80, 80, 79, 80, 81, 80, 80],
        "inflation": {"US": 3.8, "India": 7.2, "EU": 4.5, "China": 2.5},
        "stock_indices": {
            "labels": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
            "SP500": [4800, 4780, 4750, 4720, 4690, 4710],
            "Nifty": [21000, 20800, 20600, 20400, 20300, 20350],
            "DAX": [16500, 16300, 16100, 15900, 15800, 15850],
        },
        "trade_disruption": 10,
        "market_sentiment": "Cautious",
        "description": "Minor regional skirmish with limited global spillover."
    },
    {
        "level": "medium",
        "oil_price": 100,
        "oil_price_trend": [80, 84, 88, 92, 96, 100, 102, 101, 100, 100, 99, 100],
        "inflation": {"US": 5.5, "India": 9.8, "EU": 6.8, "China": 3.9},
        "stock_indices": {
            "labels": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
            "SP500": [4800, 4650, 4500, 4400, 4380, 4420],
            "Nifty": [21000, 20400, 19800, 19400, 19200, 19300],
            "DAX": [16500, 16000, 15500, 15100, 14900, 15000],
        },
        "trade_disruption": 28,
        "market_sentiment": "Bearish",
        "description": "Active armed conflict disrupting key shipping lanes and oil routes."
    },
    {
        "level": "high",
        "oil_price": 130,
        "oil_price_trend": [80, 90, 100, 110, 118, 125, 130, 132, 130, 128, 130, 131],
        "inflation": {"US": 8.5, "India": 14.2, "EU": 10.1, "China": 6.3},
        "stock_indices": {
            "labels": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
            "SP500": [4800, 4500, 4200, 3900, 3700, 3750],
            "Nifty": [21000, 20000, 18900, 17800, 17000, 17200],
            "DAX": [16500, 15700, 14800, 14000, 13400, 13600],
        },
        "trade_disruption": 52,
        "market_sentiment": "Panic",
        "description": "Full-scale war causing massive oil supply shock and global recession fears."
    },
]


def seed_database():
    """Seeds initial data into MongoDB if collections are empty."""
    if countries_collection.count_documents({}) == 0:
        countries_collection.insert_many(COUNTRIES_SEED)
        print("✅ Countries seeded.")
    else:
        print("ℹ️  Countries already seeded.")

    if scenarios_collection.count_documents({}) == 0:
        scenarios_collection.insert_many(SCENARIOS_SEED)
        print("✅ Scenarios seeded.")
    else:
        print("ℹ️  Scenarios already seeded.")


if __name__ == "__main__":
    seed_database()
