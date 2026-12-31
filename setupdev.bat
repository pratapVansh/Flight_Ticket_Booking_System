@echo off
cd /d "%~dp0"

echo Setting up backend...
if not exist .env copy .env.example .env >nul || goto failed
python -m venv env || goto failed
call env\Scripts\activate || goto failed
rem "python -m" because Windows can block pip.exe and alembic.exe, which are unsigned.
python -m pip install -r requirements.txt || goto failed
python -m alembic upgrade head || goto failed
python -m app.seed || goto failed

echo Setting up frontend...
cd frontend
if not exist .env copy .env.example .env >nul || goto failed
call npm install || goto failed
cd ..

echo Setup complete.
pause
exit /b 0

:failed
echo.
echo Setup failed. Read the error above, fix it, then run setupdev.bat again.
pause
exit /b 1
