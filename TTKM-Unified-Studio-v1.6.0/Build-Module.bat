@echo off
setlocal
cd /d "%~dp0"
if "%~2"=="" (
  echo Usage: Build-Module.bat "publisher\sources\node-editor-ux" "D:\TTKM\editor-update.ttkm-module.zip"
  pause
  exit /b 1
)
node publisher\build-module.cjs "%~1" "%~2"
if errorlevel 1 exit /b 1
