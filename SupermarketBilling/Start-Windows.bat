@echo off
cd /d "%~dp0"
node start.mjs --open
if errorlevel 1 (
  echo Check that Node.js 24 is installed. See README.txt for help.
  pause
)
