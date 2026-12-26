@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Instale o Node.js em https://nodejs.org e abra de novo. & pause & exit /b 1)
if not exist node_modules call npm install --omit=dev
start "" http://localhost:3777
node server.js
pause
