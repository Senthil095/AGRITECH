@echo off
echo ========================================
echo  AGRITECH AI - Complete Startup
echo ========================================
echo.
echo Starting Backend and Frontend servers...
echo.

REM Start backend in new window
start "AGRITECH Backend" cmd /k "cd /d %~dp0 && .\venv\Scripts\activate && cd backend && python main.py"

REM Wait 2 seconds for backend to start
timeout /t 2 /nobreak >nul

REM Start frontend in new window
start "AGRITECH Frontend" cmd /k "cd /d %~dp0 && .\venv\Scripts\activate && python serve_frontend.py"

REM Wait 2 seconds for frontend to start
timeout /t 2 /nobreak >nul

echo.
echo ========================================
echo  Servers Started!
echo ========================================
echo.
echo Backend:  http://127.0.0.1:8000
echo Frontend: http://localhost:3000
echo.
echo Opening browser...
echo.

REM Open browser
start http://localhost:3000/index.html

echo.
echo ========================================
echo  Ready to Use!
echo ========================================
echo.
echo Close this window when done.
echo Press any key to stop servers...
pause >nul

REM Stop servers by closing their windows
taskkill /FI "WINDOWTITLE eq AGRITECH Backend*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq AGRITECH Frontend*" /F >nul 2>&1

echo.
echo Servers stopped.
