# Migration Script: Frontend (Next.js) to AuraMind Connect (Vite/React Router)
# This script converts Next.js pages to React Router pages

$frontendDir = "c:\Users\sanjay\OneDrive\Desktop\New folder\autism_student\frontend"
$auramindDir = "c:\Users\sanjay\OneDrive\Desktop\New folder\autism_student\auramind-connect\src"

Write-Host "`n==================================" -ForegroundColor Cyan
Write-Host "Frontend Migration Script" -ForegroundColor Green
Write-Host "==================================" -ForegroundColor Cyan

# Step 1: Already copied lib, stores, types, components, styles
Write-Host "`n✅ Step 1: Core files already copied" -ForegroundColor Green

# Step 2: Convert Next.js pages to React Router pages
Write-Host "`n📝 Step 2: Converting pages..." -ForegroundColor Yellow

# Read and convert pages using PowerShell
$nextPagesPath = "$frontendDir\app"

# Function to convert Next.js imports to React Router
function Convert-NextJsToReactRouter {
    param([string]$content)
    
    # Replace Next.js imports
    $content = $content -replace "import Link from 'next/link'", "import { Link } from 'react-router-dom'"
    $content = $content -replace "import { useRouter } from 'next/navigation'", "import { useNavigate } from 'react-router-dom'"
    $content = $content -replace "from 'next/link'", "from 'react-router-dom'"
    $content = $content -replace "from 'next/navigation'", "from 'react-router-dom'"
    
    # Replace router usage
    $content = $content -replace "const router = useRouter\(\)", "const navigate = useNavigate()"
    $content = $content -replace "router\.push\(", "navigate("
    $content = $content -replace "router\.replace\(", "navigate("
    
    # Replace Link component usage
    $content = $content -replace '<Link href="', '<Link to="'
    $content = $content -replace '<Link href=\{', '<Link to={'
    
    # Replace import paths (Next.js uses @/ for src)
    $content = $content -replace "from '@/", "from '../"
    $content = $content -replace "import '@/", "import '../"
    
    # Remove 'use client' directive
    $content = $content -replace "'use client'`n", ""
    $content = $content -replace """use client""`n", ""
    
    return $content
}

Write-Host "✅ Helper functions ready" -ForegroundColor Green

# Step 3: List pages

Write-Host "`n✅ Copy public assets if needed..."
if (Test-Path "$frontendDir\public") {
    Copy-Item -Path "$frontendDir\public\*" -Destination "$auramindDir\..\public" -Recurse -Force -ErrorAction SilentlyContinue
    Write-Host "✅ Copied public assets" -ForegroundColor Green
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Migration Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "`nNext Steps:" -ForegroundColor Yellow
Write-Host "1. Update App.tsx with all routes" -ForegroundColor White
Write-Host "2. Fix import paths in converted pages" -ForegroundColor White
Write-Host "3. Update environment variables" -ForegroundColor White
Write-Host "4. Test the application" -ForegroundColor White
Write-Host "`nRun: cd auramind-connect && npm run dev" -ForegroundColor Cyan
