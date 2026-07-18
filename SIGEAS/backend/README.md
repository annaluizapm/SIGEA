# SIGEAS Backend - API RESTful

Backend completo do Sistema de Gestão Escolar SIGEAS desenvolvido com Node.js, Express e MySQL.

## 📋 Índice

- [Requisitos](#requisitos)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Executar o Projeto](#executar-o-projeto)
- [Estrutura do Banco de Dados](#estrutura-do-banco-de-dados)
- [Endpoints da API](#endpoints-da-api)
- [Autenticação](#autenticação)
- [Exemplos de Uso](#exemplos-de-uso)

## 🔧 Requisitos

- Node.js 14+ 
- MySQL 8.0+
- npm ou yarn

## 📦 Instalação

1. **Instalar dependências:**
```bash
cd backend
npm install
```

2. **Criar banco de dados:**
```bash
# Acesse o MySQL
mysql -u root -p

# Execute o script de criação do banco
source database/schema.sql
```

Ou importe o arquivo manualmente no MySQL Workbench.

## ⚙️ Configuração

1. **Copiar arquivo de ambiente:**
```bash
cp .env.example .env
```

2. **Editar o arquivo `.env`:**
```env
# Configurações do Servidor
PORT=3000
NODE_ENV=development

# Configurações do Banco de Dados
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha_mysql
DB_NAME=sigeas_db

# Configurações de Autenticação
JWT_SECRET=sua_chave_secreta_muito_segura_aqui
JWT_EXPIRES_IN=24h

# CORS
CORS_ORIGIN=http://127.0.0.1:5500
```

## 🚀 Executar o Projeto

### Modo de Desenvolvimento
```bash
npm run dev
```

### Modo de Produção
```bash
npm start
```

O servidor estará rodando em: `http://localhost:3000`

## 🗄️ Estrutura do Banco de Dados

### Entidades Principais

1. **usuarios** - Todos os usuários do sistema (admin, professores, alunos)
2. **turmas** - Turmas escolares
3. **alunos** - Informações complementares dos alunos
4. **professores** - Informações complementares dos professores
5. **matriculas** - Relacionamento alunos-turmas
6. **professores_turmas** - Relacionamento professores-turmas
7. **chamadas** - Registro de presenças/faltas
8. **notas** - Notas dos alunos

### Diagrama de Relacionamentos

```
usuarios (1) ----< (N) alunos (N) ----< (N) matriculas (N) ----< (1) turmas
    |                                         |
    |                                         +----< chamadas
    |                                         +----< notas
    |
    +----< (N) professores (N) ----< (N) professores_turmas (N) ----< (1) turmas
                   |
                   +----< chamadas
                   +----< notas
```

## 🔐 Autenticação

A API utiliza JWT (JSON Web Tokens) para autenticação.

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@sigeas.com",
  "senha": "admin123"
}
```

**Resposta:**
```json
{
  "success": true,
  "message": "Login realizado com sucesso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": 1,
      "nome": "Administrador",
      "email": "admin@sigeas.com",
      "perfil": "admin"
    }
  }
}
```

### Usar o Token

Incluir o token no header de todas as requisições autenticadas:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

## 📡 Endpoints da API

### Autenticação
- `POST /api/auth/login` - Login de usuário
- `POST /api/auth/register` - Registrar novo usuário (apenas admin)

### Turmas
- `GET /api/turmas` - Listar todas as turmas (admin, professor)
- `GET /api/turmas/:id` - Buscar turma específica com alunos
- `POST /api/turmas` - Criar nova turma (admin)
- `PUT /api/turmas/:id` - Atualizar turma (admin)
- `DELETE /api/turmas/:id` - Deletar turma (admin)

### Alunos
- `GET /api/alunos` - Listar todos os alunos (admin, professor)
- `GET /api/alunos/:id` - Buscar aluno específico com detalhes
- `POST /api/alunos` - Criar novo aluno (admin)
- `PUT /api/alunos/:id` - Atualizar aluno (admin)
- `DELETE /api/alunos/:id` - Deletar aluno (admin)

### Professores
- `GET /api/professores` - Listar todos os professores (admin)
- `GET /api/professores/:id` - Buscar professor específico
- `GET /api/professores/:id/turmas` - Listar turmas do professor
- `POST /api/professores` - Criar novo professor (admin)
- `PUT /api/professores/:id` - Atualizar professor (admin)
- `DELETE /api/professores/:id` - Deletar professor (admin)

### Chamadas
- `POST /api/chamadas` - Registrar presença/falta (professor)
- `GET /api/chamadas/turma/:turmaId` - Listar chamadas de uma turma
- `GET /api/chamadas/aluno/:alunoId` - Listar chamadas de um aluno

### Notas
- `POST /api/notas` - Lançar nota (professor)
- `PUT /api/notas/:id` - Atualizar nota (professor)
- `DELETE /api/notas/:id` - Deletar nota (professor, admin)
- `GET /api/notas/turma/:turmaId` - Listar notas de uma turma
- `GET /api/notas/aluno/:alunoId` - Listar notas de um aluno
- `GET /api/notas/matricula/:matriculaId` - Listar notas de uma matrícula

## 📝 Exemplos de Uso

### 1. Criar uma Turma
```http
POST /api/turmas
Authorization: Bearer {token_admin}
Content-Type: application/json

{
  "nome": "7º Ano A",
  "ano_letivo": 2025,
  "periodo": "matutino"
}
```

### 2. Cadastrar um Aluno
```http
POST /api/alunos
Authorization: Bearer {token_admin}
Content-Type: application/json

{
  "nome": "Ana Carolina Silva",
  "email": "ana.silva@email.com",
  "senha": "senha123",
  "matricula": "202501",
  "turma_id": 1,
  "data_nascimento": "2012-05-15",
  "responsavel_nome": "Carlos Silva",
  "responsavel_telefone": "(11) 98765-4321"
}
```

### 3. Lançar Presença
```http
POST /api/chamadas
Authorization: Bearer {token_professor}
Content-Type: application/json

{
  "matricula_id": 1,
  "data_chamada": "2025-10-24",
  "status": "presente"
}
```

### 4. Lançar Nota
```http
POST /api/notas
Authorization: Bearer {token_professor}
Content-Type: application/json

{
  "matricula_id": 1,
  "disciplina": "Matemática",
  "bimestre": 1,
  "nota": 8.5,
  "tipo_avaliacao": "prova"
}
```

##  Controle de Acesso

### Perfis de Usuário

1. **Admin** - Acesso total
   - Gerenciar turmas, alunos e professores
   - Visualizar todos os dados

2. **Professor** - Acesso limitado
   - Visualizar suas turmas
   - Lançar chamadas e notas
   - Visualizar dados dos alunos de suas turmas

3. **Aluno** - Acesso restrito
   - Visualizar apenas seus próprios dados
   - Ver notas e frequência

## 👥 Usuários Padrão

Após executar o script SQL, os seguintes usuários estarão disponíveis:

| Email | Senha | Perfil |
|-------|-------|--------|
| admin@sigeas.com | admin123 | Admin |
| marcos.oliveira@sigeas.com | admin123 | Professor |
| juliana.costa@sigeas.com | admin123 | Professor |
| ana.souza@sigeas.com | admin123 | Professor |
| joao.silva@email.com | admin123 | Aluno |
| maria.oliveira@email.com | admin123 | Aluno |

**⚠️ IMPORTANTE:** Altere as senhas padrão em produção!

## 🛠️ Tecnologias Utilizadas

- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **MySQL2** - Driver MySQL para Node.js
- **bcrypt** - Hash de senhas
- **jsonwebtoken** - Autenticação JWT
- **cors** - Controle de CORS
- **dotenv** - Gerenciamento de variáveis de ambiente

## 📄 Licença

Este projeto foi desenvolvido para fins educacionais.
