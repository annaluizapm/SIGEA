#!/bin/bash

echo "========================================"
echo "  SIGEAS - Upload para GitHub"
echo "========================================"
echo ""

# Verificar se Git está instalado
if ! command -v git &> /dev/null; then
    echo "[ERRO] Git não está instalado!"
    echo "Instale com: sudo apt install git"
    exit 1
fi

echo "[1/6] Verificando diretório..."
if [ ! -d "backend" ]; then
    echo "[ERRO] Execute este script na pasta raiz do projeto!"
    exit 1
fi

echo "[2/6] Inicializando repositório Git..."
git init

echo "[3/6] Adicionando arquivos..."
git add .

echo "[4/6] Fazendo commit inicial..."
git commit -m "🎉 Primeiro commit - Sistema SIGEAS completo"

echo "[5/6] Configurando branch main..."
git branch -M main

echo ""
echo "========================================"
echo "  ATENÇÃO: Configure o remote!"
echo "========================================"
echo ""
echo "Execute o comando abaixo substituindo SEU_USUARIO:"
echo ""
echo "git remote add origin https://github.com/SEU_USUARIO/sigeas.git"
echo ""
echo "Depois execute:"
echo "git push -u origin main"
echo ""
echo "========================================"
