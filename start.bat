@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Can cai Node.js de khoi dong trinh chieu 3D.
  pause
  exit /b 1
)
node scripts\server.cjs --open
