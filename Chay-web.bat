@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Hay cai Node.js LTS tai https://nodejs.org/ roi chay lai.
  pause
  exit /b 1
)
if not exist node_modules\three call npm ci
node server.cjs
if errorlevel 1 pause
