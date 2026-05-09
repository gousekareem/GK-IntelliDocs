@echo off
setlocal EnableDelayedExpansion
title GK IntelliDocs — Windows Setup

echo.
echo ============================================================
echo   GK IntelliDocs — Windows Setup Script
echo ============================================================
echo.

:: ── Check Python ─────────────────────────────────────────────
echo [1/5] Checking Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python not found!
    echo Please install Python 3.10+ from https://www.python.org/downloads/
    echo Make sure to check "Add Python to PATH" during installation.
    pause
    exit /b 1
)
for /f "tokens=2" %%i in ('python --version') do set PYVER=%%i
echo [OK] Python %PYVER% found

:: ── Check Node.js ─────────────────────────────────────────────
echo [2/5] Checking Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js not found!
    echo Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)
for /f %%i in ('node --version') do set NODEVER=%%i
echo [OK] Node.js %NODEVER% found

:: ── Backend setup ─────────────────────────────────────────────
echo [3/5] Setting up Python backend...
cd backend

if not exist venv (
    echo Creating Python virtual environment...
    python -m venv venv
    if errorlevel 1 (
        echo [ERROR] Failed to create virtual environment
        pause
        exit /b 1
    )
)

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo Installing Python dependencies (this may take 3-5 minutes)...
pip install --upgrade pip --quiet
pip install -r requirements.txt --quiet
if errorlevel 1 (
    echo [ERROR] Failed to install Python dependencies
    echo Try running: pip install -r requirements.txt
    pause
    exit /b 1
)
echo [OK] Backend dependencies installed

:: ── Copy .env if not exists ────────────────────────────────────
if not exist .env (
    copy .env.example .env
    echo [OK] Created .env file — please edit it with your API keys!
) else (
    echo [OK] .env file already exists
)

cd ..

:: ── Frontend setup ────────────────────────────────────────────
echo [4/5] Setting up React frontend...
cd frontend

echo Installing Node.js dependencies...
npm install --silent
if errorlevel 1 (
    echo [ERROR] Failed to install frontend dependencies
    pause
    exit /b 1
)
echo [OK] Frontend dependencies installed

cd ..

echo [5/5] Setup complete!
echo.
echo ============================================================
echo   SETUP COMPLETE!
echo ============================================================
echo.
echo NEXT STEPS:
echo.
echo 1. Edit backend\.env with your API keys:
echo    - GEMINI_API_KEY  : Get free at https://aistudio.google.com/
echo    - GROQ_API_KEY    : Get free at https://console.groq.com/
echo    - Or use Ollama   : https://ollama.ai/ (100%% local, no key needed)
echo.
echo 2. Run the app:
echo    Double-click start_windows.bat
echo    OR run manually:
echo      Terminal 1: cd backend ^&^& venv\Scripts\activate ^&^& uvicorn app.main:app --reload
echo      Terminal 2: cd frontend ^&^& npm run dev
echo.
echo 3. Open browser: http://localhost:5173
echo.
pause
