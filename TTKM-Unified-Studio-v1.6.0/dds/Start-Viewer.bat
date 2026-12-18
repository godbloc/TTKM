@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js not found. Open index.html and select this folder instead.
  start "" "%~dp0index.html"
  pause
  exit /b 0
)
start "" http://127.0.0.1:6992/
node viewer\serve.cjs 6992
pause
