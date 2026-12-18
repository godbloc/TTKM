@echo off
cd /d "%~dp0\..\.."
node architecture\phase3\test-registry.cjs || exit /b 1
node architecture\phase3\example-consumer.cjs || exit /b 1
node architecture\phase2\test.cjs || exit /b 1
node app\tests\web-api.cjs || exit /b 1
echo Phase 3 tests passed.
