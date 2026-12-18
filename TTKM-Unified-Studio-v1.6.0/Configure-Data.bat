@echo off
setlocal
cd /d "%~dp0"
title TTKM Data Binding
where node >nul 2>nul
if errorlevel 1 (
 echo Node.js 22.13 or newer is required.
 pause
 exit /b 1
)
node hub\configure-data.cjs
pause
