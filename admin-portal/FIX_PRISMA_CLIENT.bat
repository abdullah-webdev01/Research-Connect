@echo off
echo Stopping any running processes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul
echo.
echo Regenerating Prisma Client...
cd /d "%~dp0"
call npx prisma generate
echo.
echo Prisma Client regenerated successfully!
echo You can now restart your dev server with: npm run dev
pause

