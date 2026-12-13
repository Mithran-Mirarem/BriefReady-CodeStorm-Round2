@echo off
cd /d "%~dp0"
echo Checking JavaScript syntax...
node --check app.js
if errorlevel 1 goto failed
echo.
echo Running core workflow smoke tests...
node smoke_test.js
if errorlevel 1 goto failed
echo.
echo Running Round 1 improvement feature tests...
node feature_test.js
if errorlevel 1 goto failed
echo.
echo Running four-domain accuracy regression tests...
node quality_test.js
if errorlevel 1 goto failed
echo.
echo All automated checks passed.
pause
exit /b 0
:failed
echo One or more tests failed. See output above.
pause
exit /b 1
