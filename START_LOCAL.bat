@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  start "BriefReady Server" cmd /k "cd /d ""%~dp0"" && py -m http.server 8000 --bind 127.0.0.1"
) else (
  start "BriefReady Server" cmd /k "cd /d ""%~dp0"" && python -m http.server 8000 --bind 127.0.0.1"
)
echo Starting the local BriefReady server...
timeout /t 2 /nobreak >nul
start "" http://localhost:8000
echo.
echo Keep the BriefReady Server window open while using the application.
echo Close the server window when you finish testing.
pause
endlocal
