@echo off
echo ========================================
echo   SIGEAS - Upload para GitHub
echo ========================================
echo.

REM Verificar se Git está instalado
git --version >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Git nao esta instalado!
    echo Baixe em: https://git-scm.com/download/win
    pause
    exit /b 1
)

echo [1/6] Verificando diretorio...
if not exist "backend" (
    echo [ERRO] Execute este script na pasta raiz do projeto!
    pause
    exit /b 1
)

echo [2/6] Inicializando repositorio Git...
git init

echo [3/6] Adicionando arquivos...
git add .

echo [4/6] Fazendo commit inicial...
git commit -m "🎉 Primeiro commit - Sistema SIGEAS completo"

echo [5/6] Configurando branch main...
git branch -M main

echo.
echo ========================================
echo   ATENCAO: Configure o remote!
echo ========================================
echo.
echo Execute o comando abaixo substituindo SEU_USUARIO:
echo.
echo git remote add origin https://github.com/SEU_USUARIO/sigeas.git
echo.
echo Depois execute:
echo git push -u origin main
echo.
echo ========================================
pause
