# 🚀 Como Subir o SIGEAS para o GitHub

## Passo a Passo Completo

### 1️⃣ Criar Repositório no GitHub

1. Acesse: https://github.com
2. Faça login na sua conta
3. Clique no botão **"+"** no canto superior direito
4. Selecione **"New repository"**
5. Configure o repositório:
   - **Repository name:** `sigeas`
   - **Description:** "Sistema de Gestão Escolar - Node.js + Express + MySQL"
   - **Visibility:** Public ou Private (sua escolha)
   - ❌ **NÃO marque** "Add a README file" (já temos)
   - ❌ **NÃO marque** "Add .gitignore" (já temos)
   - ❌ **NÃO marque** "Choose a license" (já temos)
6. Clique em **"Create repository"**

---

### 2️⃣ Preparar o Projeto Localmente

Abra o terminal/prompt de comando na pasta do projeto:

```bash
cd "C:\Users\anna_\Desktop\SIGEAS- tecnico"
```

---

### 3️⃣ Inicializar Git e Fazer Commit

Execute os comandos abaixo **um por vez**:

```bash
# Inicializar repositório Git
git init

# Adicionar todos os arquivos
git add .

# Fazer o primeiro commit
git commit -m "🎉 Primeiro commit - Sistema SIGEAS completo"

# Renomear branch para main
git branch -M main
```

---

### 4️⃣ Conectar ao Repositório GitHub

**IMPORTANTE:** Substitua `SEU_USUARIO` pelo seu nome de usuário do GitHub!

```bash
git remote add origin https://github.com/SEU_USUARIO/sigeas.git
```

Por exemplo, se seu usuário for `anna123`:
```bash
git remote add origin https://github.com/anna123/sigeas.git
```

---

### 5️⃣ Enviar Código para o GitHub

```bash
# Enviar código
git push -u origin main
```

**Se pedir credenciais:**
- Username: seu nome de usuário do GitHub
- Password: use um **Personal Access Token** (não a senha da conta)

#### Como criar Personal Access Token:
1. GitHub → Settings → Developer settings
2. Personal access tokens → Tokens (classic)
3. Generate new token (classic)
4. Marque: `repo` (Full control of private repositories)
5. Copie o token e use como senha

---

### 6️⃣ Verificar Upload

1. Acesse: `https://github.com/SEU_USUARIO/sigeas`
2. Você deve ver todos os arquivos do projeto
3. O README.md será exibido automaticamente

---

## 📋 Comandos Resumidos (Copiar e Colar)

```bash
# Navegar para a pasta
cd "C:\Users\anna_\Desktop\SIGEAS- tecnico"

# Inicializar Git
git init

# Adicionar arquivos
git add .

# Fazer commit
git commit -m "🎉 Primeiro commit - Sistema SIGEAS completo"

# Renomear branch
git branch -M main

# Adicionar remote (SUBSTITUIR SEU_USUARIO!)
git remote add origin https://github.com/SEU_USUARIO/sigeas.git

# Enviar para GitHub
git push -u origin main
```

---

## 🔄 Comandos para Atualizações Futuras

Depois que o repositório estiver criado, para enviar mudanças:

```bash
# Verificar status
git status

# Adicionar mudanças
git add .

# Fazer commit
git commit -m "Descrição da mudança"

# Enviar para GitHub
git push
```

---

## ⚠️ Problemas Comuns e Soluções

### Erro: "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/SEU_USUARIO/sigeas.git
```

### Erro: "Authentication failed"
- Use Personal Access Token ao invés da senha da conta
- Ou configure SSH keys

### Erro: "fatal: not a git repository"
```bash
git init
```

### Ver qual remote está configurado
```bash
git remote -v
```

---

## 📝 Checklist Final

Antes de fazer push, certifique-se:

- ✅ Arquivo `.gitignore` criado
- ✅ Arquivo `.env` NÃO será enviado (está no .gitignore)
- ✅ Arquivo `.env.example` SERÁ enviado (template)
- ✅ README_GITHUB.md está pronto
- ✅ LICENSE criado
- ✅ node_modules/ não será enviado

---

## 🎉 Pronto!

Seu projeto estará disponível em:
```
https://github.com/SEU_USUARIO/sigeas
```

Você poderá:
- ✅ Compartilhar o link do projeto
- ✅ Mostrar no portfólio
- ✅ Permitir que outros contribuam
- ✅ Clonar em outros computadores

---

## 📌 Dicas Extras

### Clonar em outro computador
```bash
git clone https://github.com/SEU_USUARIO/sigeas.git
cd sigeas
cd backend
npm install
cp .env.example .env
# Editar .env com suas configurações
```

### Adicionar descrição ao repositório
1. Vá até seu repositório no GitHub
2. Clique em "About" (roda dentada)
3. Adicione:
   - Description: "Sistema de Gestão Escolar completo com Node.js, Express e MySQL"
   - Website: Link do projeto hospedado (se tiver)
   - Topics: `nodejs`, `express`, `mysql`, `jwt`, `school-management`

### Criar um README bonito
O arquivo `README_GITHUB.md` já está pronto! Depois de fazer o push:
1. Renomeie-o para `README.md` no GitHub
2. Ou sobrescreva o README.md existente

---

**Boa sorte com seu projeto! 🚀**
