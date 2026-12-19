@echo off
setlocal
cd /d "%~dp0"
echo ========================================
echo BRIEFREADY - CODE STORM ROUND 3 TESTS
echo ========================================
node --check app.js
if errorlevel 1 goto failed
node smoke_test.js
if errorlevel 1 goto failed
node feature_test.js
if errorlevel 1 goto failed
node quality_test.js
if errorlevel 1 goto failed
node round3_feature_test.js
if errorlevel 1 goto failed
echo.
echo ALL ROUND 2 + ROUND 3 AUTOMATED TEST SUITES PASSED.
pause
exit /b 0
:failed
echo.
echo A TEST FAILED. Review the output above.
pause
exit /b 1
