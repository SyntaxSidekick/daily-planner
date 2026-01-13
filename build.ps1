# Build Script for Production Deployment

Write-Host "Building Daily Planner for production..." -ForegroundColor Green

# Build the project
npm run build

if ($LASTEXITCODE -eq 0) {
    Write-Host "`nBuild completed successfully!" -ForegroundColor Green
    Write-Host "`nDeployment Instructions:" -ForegroundColor Yellow
    Write-Host "1. Upload contents of 'dist' folder to your web root" -ForegroundColor White
    Write-Host "2. Upload 'api' folder to your web root" -ForegroundColor White
    Write-Host "3. Import 'database/schema.sql' to your MySQL database" -ForegroundColor White
    Write-Host "4. Update database credentials in 'api/index.php'" -ForegroundColor White
    Write-Host "`nYour static files are ready in the 'dist' folder!" -ForegroundColor Green
} else {
    Write-Host "`nBuild failed. Please check the errors above." -ForegroundColor Red
}
