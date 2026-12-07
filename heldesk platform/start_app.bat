@echo off
echo ===================================================
echo Starting AI-ITSM Helpdesk Platform
echo ===================================================

echo [1/2] Starting FastAPI Backend on port 8000...
start "AI-ITSM Backend (FastAPI)" cmd /k "cd /d "%~dp0backend" && python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"

echo [2/2] Starting React Frontend on port 5173...
start "AI-ITSM Frontend (React/Vite)" cmd /k "cd /d "%~dp0frontend" && npm run dev"

timeout /t 3 /nobreak >nul
echo Opening application in your default web browser...
start http://localhost:5173

echo ===================================================
echo AI-ITSM Helpdesk is now running!
echo Frontend: http://localhost:5173
echo Backend API Docs: http://localhost:8000/docs
echo ===================================================
pause
