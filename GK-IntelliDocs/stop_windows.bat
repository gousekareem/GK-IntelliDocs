@echo off
title GK IntelliDocs — Stopping
echo Stopping GK IntelliDocs servers...
taskkill /f /fi "WINDOWTITLE eq GK IntelliDocs*" >nul 2>&1
:: Also kill by port if needed
for /f "tokens=5" %%a in ('netstat -aon ^| find ":8000" ^| find "LISTENING"') do (
    taskkill /f /pid %%a >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon ^| find ":5173" ^| find "LISTENING"') do (
    taskkill /f /pid %%a >nul 2>&1
)
echo Done. All servers stopped.
timeout /t 2
