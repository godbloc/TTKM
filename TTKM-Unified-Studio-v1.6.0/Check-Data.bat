@echo off
setlocal
cd /d "%~dp0"
node hub\configure-data.cjs --check
pause
