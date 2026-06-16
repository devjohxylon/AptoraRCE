@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ===============================================
echo            RustForge - local launcher
echo ===============================================
echo.

REM --- Check Node.js ---
where node >nul 2>nul
if errorlevel 1 (
  echo [!] Node.js is not installed.
  echo     Please install the LTS version from https://nodejs.org
  echo     then close this window and double-click run.bat again.
  echo.
  pause
  exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODEV=%%v
echo [ok] Node.js found: !NODEV!
echo.

REM --- Ensure pnpm is available (via corepack, fallback to npm) ---
call corepack enable >nul 2>nul
call corepack prepare pnpm@10.33.3 --activate >nul 2>nul
where pnpm >nul 2>nul
if errorlevel 1 (
  echo [..] Installing pnpm via npm...
  call npm install -g pnpm
)

where pnpm >nul 2>nul
if errorlevel 1 (
  echo [!] Could not set up pnpm automatically.
  echo     Run this manually:  npm install -g pnpm
  pause
  exit /b 1
)
echo [ok] pnpm is ready.
echo.

REM --- Install dependencies ---
echo [..] Installing dependencies (first run can take a couple minutes)...
call pnpm install
if errorlevel 1 (
  echo [!] Dependency install failed. See the messages above.
  pause
  exit /b 1
)
echo.

REM --- Open the browser shortly after the server starts ---
start "" cmd /c "timeout /t 9 >nul & start http://localhost:3000"

echo ===============================================
echo   Starting RustForge at http://localhost:3000
echo   (your browser will open automatically)
echo   Keep this window open. Press Ctrl+C to stop.
echo ===============================================
echo.

call pnpm dev:web

pause
