@echo off
setlocal
chcp 65001 >nul
title Course Site Editor - keep this window open while you work
cd /d "%~dp0"
if exist "%~dp0_editor-next\course_editor.py" call :install_update
if not exist "%~dp0_editor\python-windows\python.exe" goto notready
rem Everything from here to "exit" is read at once, so the program may refresh this file.
(
  "%~dp0_editor\python-windows\python.exe" -I "%~dp0_editor\course_editor.py" %*
  if errorlevel 1 (
    echo.
    echo   The Course Site Editor stopped with an error. Read the messages above.
    echo.
    pause
  )
  exit /b
)

:install_update
echo.
echo   Installing the update...
if exist "%~dp0_editor-old" rmdir /s /q "%~dp0_editor-old"
ren "%~dp0_editor" "_editor-old"
if errorlevel 1 (
  echo   The update could not be installed now. Is the editor still open on another PC?
  echo   Close it everywhere and start again. The old version starts now.
  echo.
  goto :eof
)
ren "%~dp0_editor-next" "_editor"
if errorlevel 1 (
  ren "%~dp0_editor-old" "_editor"
  echo   The update could not be installed. The old version starts now.
  echo.
  goto :eof
)
rmdir /s /q "%~dp0_editor-old"
echo   Update installed.
echo.
goto :eof

:notready
echo.
echo   The Course Site Editor cannot start: the _editor folder or its Python is missing.
echo   If you opened this from inside the zip file: right-click the zip, choose
echo   "Extract All...", open the extracted folder and double-click
echo   "Start Course Editor" there.
echo.
pause
exit /b 1
