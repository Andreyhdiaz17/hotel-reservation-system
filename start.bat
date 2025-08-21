@echo off
echo ============================
echo Iniciando backend...
echo ============================
start cmd /k "cd backend && npm run dev"

echo ============================
echo Iniciando frontend...
echo ============================
start cmd /k "cd frontend && npm start"

echo ============================
echo Todo arrancado! 🚀
echo ============================
