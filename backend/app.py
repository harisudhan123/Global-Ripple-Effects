import os
from flask import Flask, send_from_directory
from flask_cors import CORS
from models import seed_database
from routes import api

# Resolve the frontend folder (one level up from backend/)
FRONTEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "frontend"))

app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")
CORS(app)

# Register API blueprint
app.register_blueprint(api)

# Serve frontend pages
@app.route("/")
def index():
    return send_from_directory(FRONTEND_DIR, "index.html")

@app.route("/dashboard")
def dashboard():
    return send_from_directory(FRONTEND_DIR, "dashboard.html")

@app.route("/map")
def map_page():
    return send_from_directory(FRONTEND_DIR, "map.html")

@app.route("/analysis")
def analysis():
    return send_from_directory(FRONTEND_DIR, "analysis.html")

# Catch-all: serve any static asset (css, js, etc.)
@app.route("/<path:filename>")
def static_files(filename):
    return send_from_directory(FRONTEND_DIR, filename)

if __name__ == "__main__":
    print("🌍 Seeding database...")
    seed_database()
    print("🚀 Starting Global Ripple Effects API...")
    print(f"🌐 Open http://localhost:5000 in your browser")
    app.run(debug=True, host="0.0.0.0", port=5000)
