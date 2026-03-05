@echo off
echo.
echo ========================================
echo   Starting Next.js Frontend
echo ========================================
echo.
echo Backend: http://127.0.0.1:8000
echo Frontend will start on port 3002
echo (Ports 3000 and 3001 are used by auramind-connect)
echo.
cd /d "%~dp0frontend"
echo Installing dependencies...
call npm install
echo.
echo Starting Next.js development server...
call npm run dev
pause
