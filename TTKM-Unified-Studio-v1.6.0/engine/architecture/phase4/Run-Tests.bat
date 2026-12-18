@echo off
cd /d "%~dp0..\.."
node architecture\phase4\test-platform.cjs || exit /b 1
node architecture\phase4\test-http.cjs || exit /b 1
echo Phase 4 tests passed.
pause
