# ========================================================
# smokerX private chat - PowerShell Launcher
# ========================================================

Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "       STARTING SMOKERX PRIVATE CHAT APPLICATION        " -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

# Start backend in a separate terminal process
Write-Host "[1/3] Launching Node.js Backend on port 5000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location backend; npm run dev"

Start-Sleep -Seconds 2

# Start frontend in a separate terminal process
Write-Host "[2/3] Launching React Vite Frontend on port 5173..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location frontend; npm run dev"

Start-Sleep -Seconds 3

# Open default browser
Write-Host "[3/3] Opening browser at http://localhost:5173..." -ForegroundColor Green
Start-Process "http://localhost:5173"

Write-Host ""
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host " smokerX private chat is running!                       " -ForegroundColor Green
Write-Host " Frontend: http://localhost:5173                         " -ForegroundColor White
Write-Host " Backend:  http://localhost:5000                         " -ForegroundColor White
Write-Host " PDF Guide: smokerX_private_chat_guide.pdf               " -ForegroundColor White
Write-Host "========================================================" -ForegroundColor Cyan
