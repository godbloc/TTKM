@echo off
setlocal
cd /d "%~dp0"
title TTKM Unified Studio
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 22.13 or newer is required. Install Node.js then run this file again.
  pause
  exit /b 1
)
node hub\start.cjs
if errorlevel 1 (
  echo TTKM failed to start. Check the message above and README.md.
)
pause
