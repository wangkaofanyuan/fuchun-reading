@echo off
chcp 65001 >nul
title 富春江六站本機伺服器
cd /d "%~dp0"
echo ===============================================
echo  富春江六站〈與宋元思書〉閱讀評量 - 本機版
echo ===============================================
echo.
where python >nul 2>nul
if %errorlevel%==0 (
  echo 正在啟動伺服器，瀏覽器將開啟 http://localhost:8000/
  echo 若瀏覽器先顯示無法連線，請按 F5 重新整理一次。
  echo 關閉此視窗即可停止伺服器。
  echo.
  start http://localhost:8000/
  python -m http.server 8000
  goto :end
)
where py >nul 2>nul
if %errorlevel%==0 (
  echo 正在啟動伺服器，瀏覽器將開啟 http://localhost:8000/
  echo 若瀏覽器先顯示無法連線，請按 F5 重新整理一次。
  echo 關閉此視窗即可停止伺服器。
  echo.
  start http://localhost:8000/
  py -m http.server 8000
  goto :end
)
where npx >nul 2>nul
if %errorlevel%==0 (
  echo 正在啟動伺服器，瀏覽器將開啟 http://localhost:8000/
  echo 若瀏覽器先顯示無法連線，請按 F5 重新整理一次。
  echo 關閉此視窗即可停止伺服器。
  echo.
  start http://localhost:8000/
  npx -y http-server -p 8000
  goto :end
)
echo [錯誤] 找不到 Python 或 Node.js，無法啟動本機伺服器。
echo 請依「使用說明.txt」安裝 Python（安裝時勾選 Add Python to PATH），
echo 或改用 VS Code 的 Live Server 擴充套件開啟本資料夾。
echo.
pause
:end
