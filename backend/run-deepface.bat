@echo off
REM Run FastAPI backend using isolated DeepFace Python 3.11 environment
REM This script ensures accurate emotion detection with pre-trained DeepFace models

echo.
echo ========================================
echo  Autism Student Learning System
echo  DeepFace Edition (Python 3.11)
echo ========================================
echo.

REM Check if .venv-deepface exists
if not exist ".venv-deepface" (
    echo ERROR: .venv-deepface environment not found!
    echo.
    echo Please create it first with:
    echo   py -3.11 -m venv .venv-deepface
    echo   .venv-deepface\Scripts\pip install -r requirements-deepface.txt
    echo.
    pause
    exit /b 1
)

echo [*] Found isolated DeepFace environment
echo.

REM Set Python to use .venv-deepface
set PYTHON_PATH=.venv-deepface\Scripts\python.exe
set TF_CPP_MIN_LOG_LEVEL=3
set TF_ENABLE_ONEDNN_OPTS=0

REM Verify DeepFace is installed
echo [*] Verifying DeepFace installation...
%PYTHON_PATH% -c "from deepface import DeepFace; print('[OK] DeepFace 0.0.93 ready')"

if errorlevel 1 (
    echo ERROR: DeepFace is not installed or not accessible!
    pause
    exit /b 1
)

echo.
echo ========================================
echo [*] Starting FastAPI server...
echo [*] URL: http://localhost:8000
echo [*] Docs: http://localhost:8000/api/docs
echo ========================================
echo.

%PYTHON_PATH% -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

pause
