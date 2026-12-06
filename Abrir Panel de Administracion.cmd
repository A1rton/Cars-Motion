@echo off
setlocal EnableExtensions DisableDelayedExpansion
title CarsMotion - Panel de administracion
set "arch=%PROCESSOR_ARCHITECTURE%"
if defined PROCESSOR_ARCHITEW6432 set "arch=%PROCESSOR_ARCHITEW6432%"
if /i not "%arch%"=="AMD64" (
  echo El panel portable requiere Windows x64.
  pause
  exit /b 1
)
set "CM_ARCHIVE=%~dp0runtime\CarsMotion-Panel-windows-x64.zip"
set "CM_HASH=6ff0a004eb077fba14d1d3e5a2fa93c3660d1fe522a2be942e7d5a714bf3f5bf"
set "CM_CACHE=%LOCALAPPDATA%\CarsMotion\app-%CM_HASH:~0,12%"
set "panel=%CM_CACHE%\CarsMotion\Abrir Panel de Administracion.cmd"
if exist "%panel%" goto :open
if not exist "%CM_ARCHIVE%" (
  echo En el Explorador, elegi Extraer todo sobre el ZIP de GitHub.
  echo Abri este mismo archivo desde la carpeta extraida.
  pause
  exit /b 1
)
echo Preparando el panel por primera vez...
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -Command ^
  "$ErrorActionPreference='Stop'; try {" ^
  "$stream=[IO.File]::OpenRead($env:CM_ARCHIVE); try {$digest=[BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash($stream)).Replace('-','')} finally {$stream.Dispose()}; if ($digest -ne $env:CM_HASH) {throw 'Paquete incompleto. Volve a descargar el ZIP.'};" ^
  "[void][Reflection.Assembly]::LoadWithPartialName('System.IO.Compression.FileSystem'); $stage=$env:CM_CACHE+'-'+[guid]::NewGuid().ToString('N');" ^
  "try {[IO.Compression.ZipFile]::ExtractToDirectory($env:CM_ARCHIVE,$stage); try {[IO.Directory]::Move($stage,$env:CM_CACHE)} catch [IO.IOException] {if (![IO.File]::Exists($env:panel)) {throw}}} finally {if ([IO.Directory]::Exists($stage)) {[IO.Directory]::Delete($stage,$true)}};" ^
  "exit 0} catch {Write-Host $_.Exception.Message; exit 1}"
if errorlevel 1 (
  pause
  exit /b 1
)
:open
if /i "%~1"=="--prepare-only" exit /b 0
if /i "%~1"=="--web" goto :web
"%panel%"
exit /b %errorlevel%
:web
"%CM_CACHE%\CarsMotion\Abrir CarsMotion.cmd"
