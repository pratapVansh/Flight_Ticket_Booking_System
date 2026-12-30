@echo off
cd /d "%~dp0"

if not exist frontend\node_modules goto notready

echo Starting backend...
call env\Scripts\activate || goto notready
start "Flight booking backend" cmd /k python main.py

echo Starting frontend...
cd frontend
call npm start && exit /b 0

echo.
echo The frontend stopped. If you did not stop it, read the error above.
pause
exit /b 1

:notready
echo.
echo The app is not set up yet. Run setupdev.bat first.
pause
exit /b 1
