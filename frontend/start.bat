@echo off
cd /d E:\HermesProject\ritual-lending\frontend

echo ========================================
echo  Ritual Lending Pool - Frontend Starter
echo ========================================
echo.

echo [1/3] Building Next.js...
call npx next build
if %errorlevel% neq 0 (
    echo Build failed!
    pause
    exit /b %errorlevel%
)

echo.
echo [2/3] Fixing CSS path...
if not exist ".next\static\css\app" mkdir ".next\static\css\app"
for %%f in (.next\static\css\*.css) do (
    if "%%~nf"=="layout" goto :skip
)
for %%f in (.next\static\css\*.css) do (
    copy /Y "%%f" ".next\static\css\app\layout.css" >nul
    echo   Copied %%~nxf -^> layout.css
    goto :copied
)
:skip
echo   layout.css already exists
:copied
echo CSS path fixed.

echo.
echo [3/3] Server: http://localhost:3000
echo.
npx next start -p 3000
pause
