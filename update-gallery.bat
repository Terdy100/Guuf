@echo off
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -File "%~dp0update-gallery.ps1"
echo.
echo Done. Refresh gallery.html to see your new images.
pause
