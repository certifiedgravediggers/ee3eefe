# Encrypted Chat Application Setup Script (PowerShell)
# This script helps you set up the development environment on Windows

$ErrorActionPreference = "Stop"

Write-Host "🔐 Encrypted Chat Application Setup" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
try {
    $nodeVersion = node -v
    $nodeMajor = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
    
    if ($nodeMajor -lt 18) {
        Write-Host "❌ Node.js version 18+ required (you have $nodeVersion)" -ForegroundColor Red
        exit 1
    }
    
    Write-Host "✓ Node.js $nodeVersion detected" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is not installed" -ForegroundColor Red
    Write-Host "Please install Node.js 18+ from https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Check if npm is installed
try {
    $npmVersion = npm -v
    Write-Host "✓ npm $npmVersion detected" -ForegroundColor Green
} catch {
    Write-Host "❌ npm is not installed" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Install dependencies
Write-Host "📦 Installing dependencies..." -ForegroundColor Cyan
Write-Host ""

Write-Host "Installing root dependencies..."
npm install

Write-Host ""
Write-Host "Installing client dependencies..."
Set-Location client
npm install
Set-Location ..

Write-Host ""
Write-Host "Installing server dependencies..."
Set-Location server
npm install
Set-Location ..

Write-Host ""
Write-Host "✓ Dependencies installed" -ForegroundColor Green
Write-Host ""

# Setup environment files
Write-Host "⚙️  Setting up environment files..." -ForegroundColor Cyan
Write-Host ""

# Server .env
if (-not (Test-Path "server\.env")) {
    Write-Host "Creating server\.env from template..."
    Copy-Item "server\.env.example" "server\.env"
    
    # Generate JWT secret
    $bytes = New-Object byte[] 32
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($bytes)
    $jwtSecret = [Convert]::ToBase64String($bytes)
    
    # Update .env file
    $envContent = Get-Content "server\.env"
    $envContent = $envContent -replace 'JWT_SECRET=.*', "JWT_SECRET=$jwtSecret"
    Set-Content "server\.env" $envContent
    
    Write-Host "✓ Created server\.env with generated JWT secret" -ForegroundColor Green
} else {
    Write-Host "⚠ server\.env already exists, skipping" -ForegroundColor Yellow
}

# Client .env
if (-not (Test-Path "client\.env")) {
    Write-Host "Creating client\.env from template..."
    Copy-Item "client\.env.example" "client\.env"
    Write-Host "✓ Created client\.env" -ForegroundColor Green
} else {
    Write-Host "⚠ client\.env already exists, skipping" -ForegroundColor Yellow
}

Write-Host ""

# Database setup
Write-Host "🗄️  Database Configuration" -ForegroundColor Cyan
Write-Host ""
Write-Host "Choose your database:"
Write-Host "1) SQLite (recommended for development)"
Write-Host "2) PostgreSQL (recommended for production)"
$dbChoice = Read-Host "Enter choice [1-2]"

if ($dbChoice -eq "2") {
    Write-Host ""
    Write-Host "PostgreSQL Configuration"
    Write-Host "------------------------"
    
    $dbHost = Read-Host "Database host [localhost]"
    if ([string]::IsNullOrWhiteSpace($dbHost)) { $dbHost = "localhost" }
    
    $dbPort = Read-Host "Database port [5432]"
    if ([string]::IsNullOrWhiteSpace($dbPort)) { $dbPort = "5432" }
    
    $dbName = Read-Host "Database name [encrypted_chat]"
    if ([string]::IsNullOrWhiteSpace($dbName)) { $dbName = "encrypted_chat" }
    
    $dbUser = Read-Host "Database user [postgres]"
    if ([string]::IsNullOrWhiteSpace($dbUser)) { $dbUser = "postgres" }
    
    $dbPass = Read-Host "Database password" -AsSecureString
    $dbPassPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
        [Runtime.InteropServices.Marshal]::SecureStringToBSTR($dbPass)
    )
    
    $databaseUrl = "postgresql://${dbUser}:${dbPassPlain}@${dbHost}:${dbPort}/${dbName}"
    
    # Update server\.env
    $envContent = Get-Content "server\.env"
    $envContent = $envContent -replace 'DATABASE_URL=.*', "DATABASE_URL=$databaseUrl"
    Set-Content "server\.env" $envContent
    
    Write-Host "✓ PostgreSQL configured" -ForegroundColor Green
    Write-Host ""
    Write-Host "Note: Make sure PostgreSQL is running and the database exists" -ForegroundColor Yellow
    Write-Host "Create database with: createdb $dbName"
} else {
    Write-Host "✓ Using SQLite (database.sqlite will be created automatically)" -ForegroundColor Green
}

Write-Host ""
Write-Host "✅ Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Next Steps:" -ForegroundColor Cyan
Write-Host "-------------"
Write-Host ""
Write-Host "1. Review configuration files:"
Write-Host "   - server\.env (backend configuration)"
Write-Host "   - client\.env (frontend configuration)"
Write-Host ""
Write-Host "2. Start the development servers:"
Write-Host "   npm run dev"
Write-Host ""
Write-Host "3. Open your browser:"
Write-Host "   http://localhost:5173"
Write-Host ""
Write-Host "4. Create an account and start chatting!"
Write-Host ""
Write-Host "📚 Documentation:"
Write-Host "   - README.md - Setup and usage"
Write-Host "   - DEPLOYMENT.md - Production deployment"
Write-Host "   - ARCHITECTURE.md - Technical details"
Write-Host "   - SECURITY.md - Security information"
Write-Host ""
Write-Host "🐛 Issues? Check the troubleshooting section in README.md"
Write-Host ""
Write-Host "Happy chatting! 🎉" -ForegroundColor Green
