@echo off
cd /d "%~dp0\..\.."
node architecture/phase1/baseline.cjs || exit /b 1
node architecture/phase2/test.cjs || exit /b 1
pause
