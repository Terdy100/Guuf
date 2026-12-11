@echo off
cd /d "%~dp0"
echo GUUF Gallery Watcher
echo --------------------
echo This keeps your clothing gallery updated automatically.
echo Leave this window open, then drop images into assets\clothing or assets\clothing\waitlist.
echo.
powershell -ExecutionPolicy Bypass -File "%~dp0watch-gallery.ps1"
pause
