@echo off
title smokerX private chat - Launcher
color 0A

echo ========================================================
echo        STARTING SMOKERX PRIVATE CHAT APPLICATION
echo ========================================================
echo.
echo [1/3] Launching Node.js Backend Server (Port 5000)...
start "smokerX Backend Server" cmd /k "cd backend && npm run dev"

timeout /t 2 /nobreak >nul

echo [2/3] Launching React Frontend Client (Port 5173)...
start "smokerX Frontend Client" cmd /k "cd frontend && npm run dev"

timeout /t 3 /nobreak >nul

echo [3/3] Opening browser at http://localhost:5173...
start http://localhost:5173

echo.
echo ========================================================
echo    Application is now running!
echo    - Frontend : http://localhost:5173
echo    - Backend  : http://localhost:5000
echo    - Guide    : smokerX_private_chat_guide.pdf
echo ========================================================
echo Close the two command prompt windows to stop the servers.
pause
