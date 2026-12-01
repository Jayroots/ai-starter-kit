@echo off
rem Point d'entree Windows. La logique commune vit dans install.mjs.
setlocal
set "kit=%~dp0"
set "nvmroot=%USERPROFILE%\.nvm"
if defined NVM_DIR set "nvmroot=%NVM_DIR%"
if defined AI_KIT_NODE (
  set "boot=%AI_KIT_NODE%"
  goto :run
)
where node >nul 2>nul
if not errorlevel 1 (
  set "boot=node"
  goto :run
)
for /d %%d in ("%nvmroot%\versions\node\v22.*") do (
  if exist "%%d\bin\node.exe" (
    set "boot=%%d\bin\node.exe"
    goto :run
  )
)
rem --uninstall fonctionne avec n'importe quel Node : repli sur toute version install?e.
for /d %%d in ("%nvmroot%\versions\node\v*") do (
  if exist "%%d\bin\node.exe" (
    set "boot=%%d\bin\node.exe"
    goto :run
  )
)
echo Node introuvable. Installez Node 22.x depuis https://nodejs.org (22.20.0 recommande), 1>&2
echo puis relancez install.cmd. 1>&2
exit /b 1
:run
"%boot%" "%kit%install.mjs" %*
exit /b %errorlevel%
