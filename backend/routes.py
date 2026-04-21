from flask import Blueprint, jsonify
from models import countries_collection, scenarios_collection

api = Blueprint("api", __name__)


@api.route("/scenario/<level>", methods=["GET"])
def get_scenario(level):
    """
    Returns simulation data for a given conflict level.
    level: low | medium | high
    """
    level = level.lower()
    if level not in ["low", "medium", "high"]:
        return jsonify({"error": "Invalid scenario level. Use: low, medium, or high"}), 400

    scenario = scenarios_collection.find_one({"level": level}, {"_id": 0})
    if not scenario:
        return jsonify({"error": "Scenario not found"}), 404

    # Compute per-country impact values based on scenario
    multiplier = {"low": 1.1, "medium": 1.3, "high": 1.6}[level]
    countries = list(countries_collection.find({}, {"_id": 0}))
    for country in countries:
        dep = country.get("oil_dependency", 0)
        base_inf = country.get("base_inflation", 3.0)
        c_type = country.get("type", "neutral")

        if c_type == "exporter":
            adjusted_impact = round(country["impact_score"] * multiplier * -1, 1)
            adjusted_inflation = round(base_inf * 0.9, 2)
        elif c_type == "belligerent":
            adjusted_impact = round(country["impact_score"] * multiplier, 1)
            adjusted_inflation = round(base_inf * multiplier * 1.2, 2)
        elif c_type == "importer":
            dep_factor = dep / 100
            adjusted_impact = round(country["impact_score"] * multiplier * dep_factor, 1)
            adjusted_inflation = round(base_inf * (1 + (multiplier - 1) * dep_factor), 2)
        else:
            adjusted_impact = round(country["impact_score"] * (multiplier - 0.9), 1)
            adjusted_inflation = round(base_inf * 1.05, 2)

        country["adjusted_impact"] = min(adjusted_impact, 10)
        country["adjusted_inflation"] = adjusted_inflation

    scenario["countries"] = countries
    return jsonify(scenario), 200


@api.route("/countries", methods=["GET"])
def get_countries():
    """Returns all countries with their base oil_dependency and impact_score."""
    countries = list(countries_collection.find({}, {"_id": 0}))
    return jsonify(countries), 200


@api.route("/health", methods=["GET"])
def health_check():
    return jsonify({"status": "ok", "message": "War Economy API is running"}), 200
