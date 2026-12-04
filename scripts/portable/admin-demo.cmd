@echo off
cd /d "%~dp0"
if not exist "node.exe" (
  echo Extrae todo el ZIP y volve a abrir este archivo.
  pause
  exit /b 1
)
set "CM_OPEN="
if /i "%~n0"=="Abrir Panel de Administracion" set "CM_OPEN=--admin"
node.exe backend\admin-demo.mjs %CM_OPEN%
if errorlevel 1 pause
