@echo off
setlocal
cd /d "%~dp0"
if "%~1"=="" (
  set /p "SOURCE=Trusted extracted TTKM Engine/SDK folder: "
) else (
  set "SOURCE=%~1"
)
node bridge\build.cjs --engine "%SOURCE%" --watch
pause
