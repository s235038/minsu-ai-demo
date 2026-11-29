@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 goto :node_missing
node -e "if(Number(process.versions.node.split('.')[0]) < 24) process.exit(1)"
if errorlevel 1 goto :node_missing
if not exist "v5\demo.mjs" goto :files_missing
rem Use a free local port; never expose the demo to the network.
set "V5_DEMO_PORT=0"
node "v5\demo.mjs"
if errorlevel 1 goto :failed
exit /b 0
:node_missing
echo Install Node.js 24 LTS or newer from https://nodejs.org/ then reopen this file.
pause
exit /b 1
:files_missing
echo Extract the entire ZIP before running START-V5.cmd.
pause
exit /b 1
:failed
echo Demo failed. Check the messages above and retry after closing old demo windows.
pause
exit /b 1
