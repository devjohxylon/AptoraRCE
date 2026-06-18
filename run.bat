@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ===============================================
echo            RustForge - local launcher
echo ===============================================
echo.

REM --- Check Node.js (npx ships with it) ---
where node >nul 2>nul
if errorlevel 1 (
  echo [!] Node.js is not installed.
  echo     Install the LTS version from https://nodejs.org
  echo     then close this window and double-click run.bat again.
  echo.
  pause
  exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODEV=%%v
echo [ok] Node.js found: !NODEV!

REM --- Sanity check: are we in the real project folder? ---
if not exist "package.json" (
  echo.
  echo [!] This folder does not contain the project ^(no package.json^).
  echo     You likely extracted the wrong ZIP. Download this one:
  echo     https://github.com/devjohxylon/AptoraRCE/archive/refs/heads/cursor/build-rustforge-saas-6e3c.zip
  echo.
  pause
  exit /b 1
)

echo.
echo [..] Installing dependencies via npx pnpm (first run takes a couple minutes)...
call npx -y pnpm@10.33.3 install
if errorlevel 1 (
  echo [!] Dependency install failed. See the messages above.
  pause
  exit /b 1
)

REM --- Open the browser shortly after the server starts ---
start "" cmd /c "timeout /t 9 >nul & start http://localhost:3000"

echo.
echo ===============================================
echo   Starting RustForge at http://localhost:3000
echo   (your browser will open automatically)
echo   Keep this window open. Press Ctrl+C to stop.
echo ===============================================
echo.

call npx -y pnpm@10.33.3 dev:web

pause
