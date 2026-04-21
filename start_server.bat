@echo off
echo ===================================================
echo  Global Ripple Effects - Starting Backend Server
echo ===================================================
echo.

cd /d "%~dp0backend"

echo Installing Python dependencies...
pip install -r requirements.txt

echo.
echo Starting Flask API on http://localhost:5000 ...
echo Open frontend\index.html in your browser after this starts.
echo Press Ctrl+C to stop the server.
echo.
python app.py

pause
