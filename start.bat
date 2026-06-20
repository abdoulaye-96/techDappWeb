@echo off
echo ============================================
echo   UCHK University - Demarrage des services
echo ============================================

echo.
echo [1/3] Demarrage du Backend Spring Boot...
start "UCHK Backend" cmd /k "cd backend && mvnw.cmd spring-boot:run"

timeout /t 15 /nobreak

echo.
echo [2/3] Demarrage du Middleware Express...
start "UCHK Middleware" cmd /k "cd middleware && npm start"

timeout /t 3 /nobreak

echo.
echo [3/3] Demarrage du Frontend Angular...
start "UCHK Frontend" cmd /k "cd frontend && npx ng serve --open"

echo.
echo ============================================
echo Services demarres :
echo   Backend  : http://localhost:8080/api
echo   Middleware: http://localhost:3000
echo   Frontend : http://localhost:4200
echo ============================================
pause
