@echo off
echo Regenerating Prisma Client...
cd /d "%~dp0"
"C:\Program Files\nodejs\npx.cmd" prisma generate
echo.
echo Prisma client regenerated! Please restart your dev server.
pause

