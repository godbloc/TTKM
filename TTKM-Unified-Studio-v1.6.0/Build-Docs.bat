@echo off
cd /d "%~dp0"
if exist "workspace-data\run\bundle.lock" (
  echo Bundle may be running. Use Build tai lieu in Hub instead.
  pause
  exit /b 1
)
node dds\bridge\build.cjs --engine "%~dp0engine"
pause
