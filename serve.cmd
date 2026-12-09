@echo off
setlocal
title Personal site preview

rem --- find Node.js: on PATH first, then the copy bundled with DeepSeek Harness ---
set "NODE_EXE="
for %%I in (node.exe) do set "NODE_EXE=%%~$PATH:I"
if not defined NODE_EXE set "NODE_EXE=%USERPROFILE%\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
if not exist "%NODE_EXE%" set "NODE_EXE=%LOCALAPPDATA%\Programs\DeepSeek Harness\resources\runtime\primary-runtime\dependencies\node\bin\node.exe"
if not exist "%NODE_EXE%" (
  echo.
  echo   Could not find Node.js on this machine.
  echo   Open DeepSeek Harness and ask it to start the preview instead.
  echo.
  pause
  exit /b 1
)

rem The site is built by Astro into site\dist: preview that.
if not exist "%~dp0site\dist\index.html" (
  echo.
  echo   No built site yet. Ask Claude to build the site first.
  echo.
  pause
  exit /b 1
)
set "ROOT=%~dp0site\dist"
"%NODE_EXE%" "%~dp0dev-server.js" %1

echo.
echo   Preview stopped.
pause
