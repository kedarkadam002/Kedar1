@echo off
setlocal
cd /d "%~dp0"

set "CODEX_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"

where node >nul 2>nul
if %ERRORLEVEL% EQU 0 (
  node server.mjs
  goto :end
)

if exist "%CODEX_NODE%" (
  "%CODEX_NODE%" server.mjs
  goto :end
)

echo Node.js was not found.
echo Install Node.js from https://nodejs.org, then run this file again.
pause

:end
endlocal
