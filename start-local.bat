@echo off
cd /d "%~dp0"
where py >nul 2>nul
if not errorlevel 1 goto usepy
where python >nul 2>nul
if not errorlevel 1 goto usepython
echo Python not found. Open index.html for a basic preview or use VS Code Live Server.
pause
exit /b
:usepy
start "" http://localhost:8000
py -m http.server 8000 --bind 127.0.0.1
exit /b
:usepython
start "" http://localhost:8000
python -m http.server 8000 --bind 127.0.0.1
