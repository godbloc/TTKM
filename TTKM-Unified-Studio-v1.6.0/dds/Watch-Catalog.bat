@echo off
setlocal
cd /d "%~dp0"
if "%~1"=="" (
  set /p "SOURCE=Public SDK Catalog JSON file path: "
) else (
  set "SOURCE=%~1"
)
node bridge\build.cjs --catalog "%SOURCE%" --watch
pause
