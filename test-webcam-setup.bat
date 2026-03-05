@echo off
REM Quick Test Script for Webcam Emotion Detection
REM Run this to verify the setup is working

echo.
echo ================================================================================
echo          WEBCAM EMOTION DETECTION - QUICK TEST SCRIPT
echo ================================================================================
echo.

REM Check if backend is running
echo [1/3] Checking if backend is running on localhost:8000...
curl -s -I http://localhost:8000/api/docs > nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Backend is RUNNING on http://localhost:8000
) else (
    echo ❌ Backend is NOT RUNNING
    echo.
    echo Please start the backend first:
    echo   cd backend
    echo   python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
    echo.
)

REM Check if frontend is running  
echo.
echo [2/3] Checking if frontend is running on localhost:8080...
curl -s -I http://localhost:8080 > nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Frontend is RUNNING on http://localhost:8080
) else (
    echo ❌ Frontend is NOT RUNNING
    echo.
    echo Please start the frontend in a new terminal:
    echo   cd auramind-connect
    echo   npm run dev
    echo.
)

REM Test API endpoint
echo.
echo [3/3] Testing emotion detection endpoint...
REM Create a minimal test image request (this will fail but shows if endpoint exists)
powershell -Command "
try {
    \$response = Invoke-WebRequest -Uri 'http://localhost:8000/api/emotion/detect' `
        -Method POST `
        -ContentType 'application/json' `
        -Body '{\"frame_data\": \"test\", \"session_id\": 1}' `
        -TimeoutSec 5
    Write-Host '✅ Emotion detection API is responding'
} catch {
    if (\$_.Exception.Response.StatusCode.Value -eq 0) {
        Write-Host '❌ Cannot connect to backend API'
    } else {
        Write-Host '✅ Emotion detection API endpoint exists (Status: ' \$_.Exception.Response.StatusCode ')'
    }
}
" 2>nul

echo.
echo ================================================================================
echo                              NEXT STEPS
echo ================================================================================
echo.
echo 1. Open Chrome browser
echo 2. Navigate to: http://localhost:8080
echo 3. Go to: Dashboard -> Emotion Detection
echo 4. Click: ▶️ Start Detection
echo 5. Grant camera permission when prompted
echo 6. See webcam preview appear!
echo.
echo ================================================================================
echo.
pause
