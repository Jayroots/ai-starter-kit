@echo off
setlocal DisableDelayedExpansion
set "kit=%~dp0"
set "boot=%AI_KIT_NODE%"
if defined boot goto :explicit
rem Les repertoires absolus du PATH puis de nvm sont lus comme des donnees.
set "resolver=%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe"
set "search=$dirs=@($env:Path.Split(';')); $root=$env:NVM_DIR;"
set "search=%search% if (-not $root) {$root=$env:NVM_HOME}; if (-not $root) {$root=[IO.Path]::Combine($env:USERPROFILE,'.nvm')};"
set "search=%search% if ($root -match '^[A-Za-z]:[\\/]') {foreach ($base in @($root,[IO.Path]::Combine($root,'versions','node'))) {"
set "search=%search% foreach ($d in (Get-ChildItem -LiteralPath $base -Directory -Filter 'v*' -ErrorAction SilentlyContinue)) {$dirs+=$d.FullName;$dirs+=[IO.Path]::Combine($d.FullName,'bin')}}};"
set "search=%search% $cwd=[IO.Directory]::GetCurrentDirectory().TrimEnd('\')+'\'; foreach ($dir in $dirs) {"
set "search=%search% if ($dir -notmatch '^[A-Za-z]:[\\/]') {continue}; $p=[IO.Path]::GetFullPath([IO.Path]::Combine($dir,'node.exe'));"
set "search=%search% if (-not [IO.File]::Exists($p) -or $p.StartsWith($cwd,[StringComparison]::OrdinalIgnoreCase)) {continue};"
set "search=%search% $f=Get-Item -LiteralPath $p; while ($f -and -not ($f.Attributes -band [IO.FileAttributes]::ReparsePoint)) {"
set "search=%search% if ($f -is [IO.FileInfo]) {$f=$f.Directory} else {$f=$f.Parent}}; if (-not $f) {$enc=[Console]::OutputEncoding;if ($enc.GetString($enc.GetBytes($p)) -ceq $p) {[Console]::WriteLine($p);break}}}"
rem Le motif usebackq avec guillemets doubles n'est pas analysable par cmd.exe quand
rem l'expansion %search% contient des parentheses. La forme canonique est de placer
rem la commande entre apostrophes et d'echapper les guillemets frontieres avec ^.
for /f "delims=" %%N in ('^""%resolver%" -NoProfile -NonInteractive -Command "%search%"^"') do set "boot=%%N"
if not defined boot goto :missing
goto :run
:explicit
if "%boot:~1,2%"==":\" goto :run
if "%boot:~1,2%"==":/" goto :run
:missing
echo Node introuvable. Indiquez le chemin absolu du runtime avec AI_KIT_NODE. 1>&2
exit /b 1
:run
"%boot%" "%kit%install.mjs" %*
exit /b %errorlevel%
