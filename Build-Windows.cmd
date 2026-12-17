@echo off
cd /d "%~dp0"
call npm ci --include=optional || goto fail
call npm run win || goto fail
start "" explorer "%cd%\release"
exit /b 0
:fail
echo Build failed. Please check Node.js 24 and the log above.
pause
exit /b 1
