@echo off
setlocal EnableDelayedExpansion
title GK IntelliDocs — Starting...

echo.
echo ============================================================
echo   GK IntelliDocs — Starting Application
echo ============================================================
echo.

:: Check if setup was done
if not exist backend\venv (
    echo [ERROR] Virtual environment not found!
    echo Please run install_windows.bat first.
    pause
    exit /b 1
)

if not exist frontend\node_modules (
    echo [ERROR] Node modules not found!
    echo Please run install_windows.bat first.
    pause
    exit /b 1
)

echo Starting backend API server...
start "GK IntelliDocs — Backend API" cmd /k "cd backend && venv\Scripts\activate && echo. && echo Backend starting at http://localhost:8000 && echo API Docs at http://localhost:8000/docs && echo. && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

:: Wait for backend to start
echo Waiting for backend to initialize...
timeout /t 4 /nobreak >nul

echo Starting frontend dev server...
start "GK IntelliDocs — Frontend" cmd /k "cd frontend && echo. && echo Frontend starting at http://localhost:5173 && echo. && npm run dev"

:: Wait for frontend to start
timeout /t 3 /nobreak >nul

echo.
echo ============================================================
echo   GK IntelliDocs is starting up!
echo ============================================================
echo.
echo   Frontend : http://localhost:5173
echo   Backend  : http://localhost:8000
echo   API Docs : http://localhost:8000/docs
echo.
echo Opening browser...
timeout /t 2 /nobreak >nul
start http://localhost:5173

echo.
echo Both servers are running in separate windows.
echo Close those windows to stop the servers.
echo.
pause
