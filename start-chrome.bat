@echo off
cd /d D:\CC-projects\pomodoro-timer
start /b npx vite preview --port 4173
timeout /t 2 /nobreak > nul
start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --app=http://localhost:4173
