@echo off
setlocal
cd /d "%~dp0"
node hub\check-locks.cjs
pause
