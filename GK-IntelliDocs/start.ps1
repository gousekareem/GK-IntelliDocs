# GK IntelliDocs — PowerShell Start Script
# Run with: .\start.ps1

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "   GK IntelliDocs — Starting Application" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# Check backend setup
if (-not (Test-Path "backend\venv")) {
    Write-Host "[ERROR] Virtual environment not found. Run install_windows.bat first." -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# Start Backend
Write-Host "[1/2] Starting Backend API (port 8000)..." -ForegroundColor Yellow
$backend = Start-Process -FilePath "cmd.exe" -ArgumentList "/k", "cd backend && venv\Scripts\activate && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000" -PassThru -WindowStyle Normal

Start-Sleep -Seconds 3

# Start Frontend
Write-Host "[2/2] Starting Frontend (port 5173)..." -ForegroundColor Yellow
$frontend = Start-Process -FilePath "cmd.exe" -ArgumentList "/k", "cd frontend && npm run dev" -PassThru -WindowStyle Normal

Start-Sleep -Seconds 3

Write-Host ""
Write-Host "============================================================" -ForegroundColor Green
Write-Host "   GK IntelliDocs is RUNNING!" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green
Write-Host ""
Write-Host "   Frontend : http://localhost:5173" -ForegroundColor White
Write-Host "   Backend  : http://localhost:8000" -ForegroundColor White
Write-Host "   API Docs : http://localhost:8000/docs" -ForegroundColor White
Write-Host ""

# Open browser
Start-Process "http://localhost:5173"

Write-Host "Press Enter to stop both servers..." -ForegroundColor Gray
Read-Host

# Cleanup
Stop-Process -Id $backend.Id -Force -ErrorAction SilentlyContinue
Stop-Process -Id $frontend.Id -Force -ErrorAction SilentlyContinue
Write-Host "Servers stopped." -ForegroundColor Yellow
