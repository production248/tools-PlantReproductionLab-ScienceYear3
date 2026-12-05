@echo off
setlocal
cd /d "%~dp0"
if exist ".tools\node.exe" (
  ".tools\node.exe" scripts\preview-server.mjs
) else (
  node scripts\preview-server.mjs
)
pause
