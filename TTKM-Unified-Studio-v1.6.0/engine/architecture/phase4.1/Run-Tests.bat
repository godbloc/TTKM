@echo off
cd /d "%~dp0..\.."
node architecture\phase4.1\test-content.cjs || exit /b 1
node architecture\phase4.1\test-media-http.cjs || exit /b 1
node architecture\phase4\test-platform.cjs || exit /b 1
node architecture\phase4\test-http.cjs || exit /b 1
echo Phase 4.1 tests passed.
pause
