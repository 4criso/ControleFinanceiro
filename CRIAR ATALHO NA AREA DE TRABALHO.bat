@echo off
chcp 65001 >nul
set "PASTA=%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
 "$p=$env:PASTA; $html=Join-Path $p 'index.html'; $ico=Join-Path $p 'img\icone.ico';" ^
 "$url='file:///'+($html -replace '\\','/' -replace ' ','%%20');" ^
 "$edge=@(\"${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe\",\"$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe\") | Where-Object { Test-Path $_ } | Select-Object -First 1;" ^
 "$d=[Environment]::GetFolderPath('Desktop'); $s=(New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $d 'Controle Financeiro.lnk'));" ^
 "if($edge){ $s.TargetPath=$edge; $s.Arguments='--app='+$url } else { $s.TargetPath=$html };" ^
 "$s.IconLocation=$ico+',0'; $s.WorkingDirectory=$p; $s.Description='Controle Financeiro'; $s.Save()"
echo.
echo   Pronto! O atalho "Controle Financeiro" foi criado na Area de Trabalho.
echo.
pause
