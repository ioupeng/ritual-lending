@echo off
cd /d E:\HermesProject\ritual-lending\frontend

echo ========================================
echo  Ritual Lending Pool - 一键部署
echo ========================================
echo.
echo [1/4] 检查 ngrok...
where ngrok >nul 2>nul
if %errorlevel% neq 0 (
    echo   ngrok 未安装，正在下载...
    curl -sL https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-windows-amd64.zip -o ngrok.zip
    tar -xf ngrok.zip
    del ngrok.zip
    echo   ngrok 已下载
)
echo.
echo [2/4] 构建前端...
call npx next build
if not exist ".next\static\css\app" mkdir ".next\static\css\app"
for %%f in (.next\static\css\*.css) do copy /Y "%%f" ".next\static\css\app\layout.css" >nul

echo.
echo [3/4] 启动本地服务...
start "RitualLending" cmd /c "npx next start -p 3009"

echo [4/4] 启动公网隧道...
echo.
echo ========================================
echo  你的网站链接将在下面显示:
echo  按 Ctrl+C 可停止
echo ========================================
echo.
ngrok http 3009 --log=stdout
