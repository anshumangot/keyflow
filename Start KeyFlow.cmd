@echo off
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (
  echo Python is required for the local launcher. You can also use the hosted app.
  pause
  exit /b 1
)
start "KeyFlow local server" python -m http.server 8000 --bind 127.0.0.1
timeout /t 2 /nobreak >nul
start "" http://localhost:8000/
