@echo off
chcp 65001 > nul
title 내시경 귀청소 클리닉 ASMR 게임 실행기

echo ========================================================
echo   🎧 내시경 귀청소 클리닉 ASMR (Ear Cleaning Master) 🎧
echo ========================================================
echo.
echo 웹 서버를 시작하고 브라우저를 엽니다...
echo.

where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo Python 웹 서버 모드로 실행합니다: http://localhost:8080
    start "" http://localhost:8080
    python -m http.server 8080
) else (
    echo 브라우저에서 직접 index.html 파일을 엽니다...
    start "" "index.html"
)
pause
