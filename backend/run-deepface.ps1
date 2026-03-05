# Run FastAPI backend using isolated DeepFace Python 3.11 environment
# This script ensures accurate emotion detection with pre-trained DeepFace models

Write-Host "🚀 Starting Autism Student Learning System (DeepFace Edition)" -ForegroundColor Cyan
Write-Host "Environment: Isolated Python 3.11 + DeepFace 0.0.93" -ForegroundColor Green
Write-Host ""

# Get the script directory
$scriptDir = Split-Path -Parent -Path $MyInvocation.MyCommand.Definition
$backendDir = $scriptDir

# Check if .venv-deepface exists
$venvPath = Join-Path $backendDir ".venv-deepface"
if (-not (Test-Path $venvPath)) {
    Write-Host "❌ Error: .venv-deepface environment not found!" -ForegroundColor Red
    Write-Host "Please run setup first: py -3.11 -m venv .venv-deepface" -ForegroundColor Yellow
    exit 1
}

Write-Host "✓ Found isolated DeepFace environment at: $venvPath" -ForegroundColor Green

# Set Python path to use .venv-deepface
$pythonExe = Join-Path $venvPath "Scripts\python.exe"
$pipExe = Join-Path $venvPath "Scripts\pip.exe"

Write-Host "✓ Python executable: $pythonExe" -ForegroundColor Green

# Verify DeepFace installation
Write-Host ""
Write-Host "Verifying DeepFace installation..." -ForegroundColor Cyan
& $pythonExe -c "from deepface import DeepFace; print('✓ DeepFace 0.0.93 ready for emotion detection')" 2>&1

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ DeepFace not properly installed!" -ForegroundColor Red
    exit 1
}

# Set environment variables for TensorFlow
$env:TF_CPP_MIN_LOG_LEVEL = "3"
$env:TF_ENABLE_ONEDNN_OPTS = "0"

Write-Host ""
Write-Host "Starting FastAPI server..." -ForegroundColor Cyan
Write-Host "Server URL: http://localhost:8000" -ForegroundColor Yellow
Write-Host "API Docs: http://localhost:8000/api/docs" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

# Run the server using the DeepFace environment
Set-Location $backendDir
& $pythonExe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

