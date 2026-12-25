@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
set "tour=%~dp0长安城-全城漫游.html"
if not exist "%tour%" (
  echo 请把本文件和「长安城-全城漫游.html」放在同一个文件夹里。
  pause
  exit /b 1
)
set "edge=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%edge%" set "edge=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not exist "%edge%" set "edge=%LOCALAPPDATA%\Microsoft\Edge\Application\msedge.exe"
if not exist "%edge%" (
  echo 未找到 Microsoft Edge，请直接打开「长安城-全城漫游.html」。
  pause
  exit /b 1
)
rem Use a separate profile so an existing Edge process cannot ignore GPU flags.
rem A folder name may contain URL delimiters. Expand it only after escaping them.
setlocal EnableDelayedExpansion
set "page=!tour:\=/!"
set "page=!page:%%=%%25!"
set "page=!page:#=%%23!"
start "" "!edge!" --user-data-dir="!TEMP!\Changan-Tour-Edge" --no-first-run --no-default-browser-check --disable-background-mode --disable-sync --force_high_performance_gpu --new-window "file:///!page!?defaultQuality=fixed#city"
