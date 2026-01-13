# Quick Start Script

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "  Daily Planner - Quick Start" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check if XAMPP is running
Write-Host "Checking XAMPP status..." -ForegroundColor Yellow
$apacheRunning = Get-Process -Name "httpd" -ErrorAction SilentlyContinue
$mysqlRunning = Get-Process -Name "mysqld" -ErrorAction SilentlyContinue

if (-not $apacheRunning) {
    Write-Host "❌ Apache is not running. Please start XAMPP Control Panel and start Apache." -ForegroundColor Red
    Write-Host ""
} else {
    Write-Host "✅ Apache is running" -ForegroundColor Green
}

if (-not $mysqlRunning) {
    Write-Host "❌ MySQL is not running. Please start XAMPP Control Panel and start MySQL." -ForegroundColor Red
    Write-Host ""
} else {
    Write-Host "✅ MySQL is running" -ForegroundColor Green
}

Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. Import database/schema.sql into MySQL via phpMyAdmin" -ForegroundColor White
Write-Host "   URL: http://localhost/phpmyadmin" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Start the development server:" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Open your browser to:" -ForegroundColor White
Write-Host "   http://localhost:3000" -ForegroundColor Gray
Write-Host ""
Write-Host "4. Go to Settings and add your OpenAI API key" -ForegroundColor White
Write-Host "   Get it from: https://platform.openai.com/api-keys" -ForegroundColor Gray
Write-Host ""

if ($apacheRunning -and $mysqlRunning) {
    Write-Host "Ready to start! Run: npm run dev" -ForegroundColor Green
} else {
    Write-Host "Please start XAMPP services first!" -ForegroundColor Red
}
