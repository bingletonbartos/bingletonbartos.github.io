@echo off
setlocal
cd /d "%~dp0source\tools"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required to build the complete updated game.
  echo Install Node.js 20 or newer, then run this file again.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Reinstall Node.js with npm included.
  pause
  exit /b 1
)

echo Installing the small static-build toolchain...
npm install --no-audit --no-fund
if errorlevel 1 goto failed

echo Building the updated three-floor game...
npm run build
if errorlevel 1 goto failed

echo.
echo Build complete. Opening the updated game.
start "" "%~dp0index.html"
exit /b 0

:failed
echo.
echo The build did not complete. Check the error above.
echo The source files are in the source folder.
pause
exit /b 1
