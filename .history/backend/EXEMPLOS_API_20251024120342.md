# 🧪 SIGEAS - Exemplos de Requisições API

Coleção de exemplos para testar todos os endpoints da API SIGEAS.

---

## 🔐 AUTENTICAÇÃO

### 1. Login - Admin
```http
POST http://localhost:3000/api/auth/login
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
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "nome": "Administrador",
      "email": "admin@sigeas.com",
      "perfil": "admin"
    }
  }
}
```

### 2. Login - Professor
```http
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "marcos.oliveira@sigeas.com",
  "senha": "admin123"
}
```

### 3. Login - Aluno
```http
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "joao.silva@email.com",
  "senha": "admin123"
}
```

---

## 📚 TURMAS

### 1. Listar Todas as Turmas
```http
GET http://localhost:3000/api/turmas
Authorization: Bearer {token}
```

### 2. Buscar Turma Específica
```http
GET http://localhost:3000/api/turmas/1
Authorization: Bearer {token}
```

### 3. Criar Nova Turma
```http
POST http://localhost:3000/api/turmas
Authorization: Bearer {token_admin}
Content-Type: application/json

{
  "nome": "7º Ano A",
  "ano_letivo": 2025,
  "periodo": "matutino"
}
```

### 4. Atualizar Turma
```http
PUT http://localhost:3000/api/turmas/1
Authorization: Bearer {token_admin}
Content-Type: application/json

{
  "nome": "5º Ano A - Atualizado",
  "ano_letivo": 2025,
  "periodo": "vespertino"
}
```

### 5. Deletar Turma
```http
DELETE http://localhost:3000/api/turmas/1
Authorization: Bearer {token_admin}
```

---

## 👨‍🎓 ALUNOS

### 1. Listar Todos os Alunos
```http
GET http://localhost:3000/api/alunos
Authorization: Bearer {token_admin}
```

### 2. Buscar Aluno Específico
```http
GET http://localhost:3000/api/alunos/5
Authorization: Bearer {token_admin}
```

### 3. Criar Novo Aluno
```http
POST http://localhost:3000/api/alunos
Authorization: Bearer {token_admin}
Content-Type: application/json

{
  "nome": "Carlos Eduardo Santos",
  "email": "carlos.santos@email.com",
  "senha": "senha123",
  "matricula": "202505",
  "turma_id": 1,
  "data_nascimento": "2012-08-20",
  "responsavel_nome": "Eduardo Santos",
  "responsavel_telefone": "(11) 98888-7777"
}
```

### 4. Atualizar Aluno
```http
PUT http://localhost:3000/api/alunos/5
Authorization: Bearer {token_admin}
Content-Type: application/json

{
  "nome": "João Silva Santos",
  "email": "joao.silva@email.com",
  "matricula": "202301",
  "turma_id": 2,
  "data_nascimento": "2013-05-15",
  "responsavel_nome": "José Silva Santos",
  "responsavel_telefone": "(11) 91234-5678"
}
```

### 5. Deletar Aluno
```http
DELETE http://localhost:3000/api/alunos/5
Authorization: Bearer {token_admin}
```

---

## 👨‍🏫 PROFESSORES

### 1. Listar Todos os Professores
```http
GET http://localhost:3000/api/professores
Authorization: Bearer {token_admin}
```

### 2. Buscar Professor Específico
```http
GET http://localhost:3000/api/professores/2
Authorization: Bearer {token_admin}
```

### 3. Listar Turmas do Professor
```http
GET http://localhost:3000/api/professores/2/turmas
Authorization: Bearer {token_professor}
```

### 4. Criar Novo Professor
```http
POST http://localhost:3000/api/professores
Authorization: Bearer {token_admin}
Content-Type: application/json

{
  "nome": "Prof. Ricardo Almeida",
  "email": "ricardo.almeida@sigeas.com",
  "senha": "senha123",
  "especialidade": "História",
  "registro_profissional": "RP999888",
  "telefone": "(11) 99999-8888",
  "turmas": [1, 2]
}
```

### 5. Atualizar Professor
```http
PUT http://localhost:3000/api/professores/2
Authorization: Bearer {token_admin}
Content-Type: application/json

{
  "nome": "Prof. Marcos Oliveira Silva",
  "email": "marcos.oliveira@sigeas.com",
  "especialidade": "Matemática Avançada",
  "registro_profissional": "RP123456",
  "telefone": "(11) 98765-4321",
  "turmas": [1, 2, 3]
}
```

### 6. Deletar Professor
```http
DELETE http://localhost:3000/api/professores/2
Authorization: Bearer {token_admin}
```

---

## ✅ CHAMADAS (Presença/Falta)

### 1. Registrar Presença
```http
POST http://localhost:3000/api/chamadas
Authorization: Bearer {token_professor}
Content-Type: application/json

{
  "matricula_id": 1,
  "data_chamada": "2025-10-24",
  "status": "presente"
}
```

### 2. Registrar Falta
```http
POST http://localhost:3000/api/chamadas
Authorization: Bearer {token_professor}
Content-Type: application/json

{
  "matricula_id": 2,
  "data_chamada": "2025-10-24",
  "status": "falta",
  "observacao": "Aluno avisou previamente"
}
```

### 3. Registrar Falta Justificada
```http
POST http://localhost:3000/api/chamadas
Authorization: Bearer {token_professor}
Content-Type: application/json

{
  "matricula_id": 3,
  "data_chamada": "2025-10-24",
  "status": "falta_justificada",
  "observacao": "Atestado médico apresentado"
}
```

### 4. Listar Chamadas de uma Turma
```http
GET http://localhost:3000/api/chamadas/turma/1
Authorization: Bearer {token_professor}
```

### 5. Listar Chamadas com Filtro de Data
```http
GET http://localhost:3000/api/chamadas/turma/1?data_inicio=2025-10-01&data_fim=2025-10-31
Authorization: Bearer {token_professor}
```

### 6. Listar Chamadas de um Aluno
```http
GET http://localhost:3000/api/chamadas/aluno/5
Authorization: Bearer {token}
```

---

## 📝 NOTAS

### 1. Lançar Nota
```http
POST http://localhost:3000/api/notas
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

### 2. Lançar Trabalho
```http
POST http://localhost:3000/api/notas
Authorization: Bearer {token_professor}
Content-Type: application/json

{
  "matricula_id": 1,
  "disciplina": "Matemática",
  "bimestre": 1,
  "nota": 9.0,
  "tipo_avaliacao": "trabalho",
  "observacao": "Trabalho em grupo sobre geometria"
}
```

### 3. Atualizar Nota
```http
PUT http://localhost:3000/api/notas/1
Authorization: Bearer {token_professor}
Content-Type: application/json

{
  "nota": 9.5,
  "tipo_avaliacao": "prova",
  "observacao": "Nota revisada após recurso"
}
```

### 4. Deletar Nota
```http
DELETE http://localhost:3000/api/notas/1
Authorization: Bearer {token_professor}
```

### 5. Listar Notas de uma Turma
```http
GET http://localhost:3000/api/notas/turma/1
Authorization: Bearer {token_professor}
```

### 6. Filtrar Notas por Disciplina e Bimestre
```http
GET http://localhost:3000/api/notas/turma/1?disciplina=Matemática&bimestre=1
Authorization: Bearer {token_professor}
```

### 7. Listar Notas de um Aluno
```http
GET http://localhost:3000/api/notas/aluno/5
Authorization: Bearer {token}
```

**Resposta com Médias:**
```json
{
  "success": true,
  "data": {
    "notas": [
      {
        "id": 1,
        "disciplina": "Matemática",
        "bimestre": 1,
        "nota": "8.50",
        "tipo_avaliacao": "prova",
        "professor_nome": "Prof. Marcos Oliveira"
      }
    ],
    "medias": [
      {
        "disciplina": "Matemática",
        "media": "8.75"
      }
    ]
  }
}
```

### 8. Listar Notas por Matrícula
```http
GET http://localhost:3000/api/notas/matricula/1
Authorization: Bearer {token_professor}
```

---

## 🔍 EXEMPLOS COMPLETOS DE FLUXO

### Fluxo 1: Professor Lançando Chamada e Nota

**1. Login do Professor**
```http
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "marcos.oliveira@sigeas.com",
  "senha": "admin123"
}
```

**2. Ver Suas Turmas**
```http
GET http://localhost:3000/api/professores/2/turmas
Authorization: Bearer {token}
```

**3. Ver Alunos da Turma**
```http
GET http://localhost:3000/api/turmas/1
Authorization: Bearer {token}
```

**4. Lançar Chamada**
```http
POST http://localhost:3000/api/chamadas
Authorization: Bearer {token}
Content-Type: application/json

{
  "matricula_id": 1,
  "data_chamada": "2025-10-24",
  "status": "presente"
}
```

**5. Lançar Nota**
```http
POST http://localhost:3000/api/notas
Authorization: Bearer {token}
Content-Type: application/json

{
  "matricula_id": 1,
  "disciplina": "Matemática",
  "bimestre": 3,
  "nota": 9.0,
  "tipo_avaliacao": "prova"
}
```

---

### Fluxo 2: Aluno Consultando Suas Informações

**1. Login do Aluno**
```http
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "joao.silva@email.com",
  "senha": "admin123"
}
```

**2. Ver Informações Completas**
```http
GET http://localhost:3000/api/alunos/5
Authorization: Bearer {token}
```

**3. Ver Notas**
```http
GET http://localhost:3000/api/notas/aluno/5
Authorization: Bearer {token}
```

**4. Ver Frequência**
```http
GET http://localhost:3000/api/chamadas/aluno/5
Authorization: Bearer {token}
```

---

### Fluxo 3: Admin Gerenciando Sistema

**1. Login Admin**
```http
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "admin@sigeas.com",
  "senha": "admin123"
}
```

**2. Criar Turma**
```http
POST http://localhost:3000/api/turmas
Authorization: Bearer {token}
Content-Type: application/json

{
  "nome": "8º Ano A",
  "ano_letivo": 2025,
  "periodo": "matutino"
}
```

**3. Criar Professor**
```http
POST http://localhost:3000/api/professores
Authorization: Bearer {token}
Content-Type: application/json

{
  "nome": "Prof. Ana Paula",
  "email": "ana.paula@sigeas.com",
  "senha": "senha123",
  "especialidade": "Ciências",
  "turmas": [5]
}
```

**4. Criar Aluno e Matricular**
```http
POST http://localhost:3000/api/alunos
Authorization: Bearer {token}
Content-Type: application/json

{
  "nome": "Roberto Carlos",
  "email": "roberto.carlos@email.com",
  "senha": "senha123",
  "matricula": "202506",
  "turma_id": 5,
  "data_nascimento": "2012-03-15",
  "responsavel_nome": "Carlos Roberto",
  "responsavel_telefone": "(11) 97777-6666"
}
```

---

## 📊 TESTANDO COM CURL

### Exemplo Completo

```bash
# 1. Login
TOKEN=$(curl -s -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@sigeas.com","senha":"admin123"}' \
  | jq -r '.data.token')

# 2. Listar Turmas
curl -X GET http://localhost:3000/api/turmas \
  -H "Authorization: Bearer $TOKEN"

# 3. Criar Turma
curl -X POST http://localhost:3000/api/turmas \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nome":"9º Ano B","ano_letivo":2025,"periodo":"matutino"}'
```

---

## 🐛 TRATAMENTO DE ERROS

### Erro 401 - Não Autenticado
```json
{
  "success": false,
  "message": "Token de autenticação não fornecido"
}
```

### Erro 403 - Sem Permissão
```json
{
  "success": false,
  "message": "Você não tem permissão para acessar este recurso"
}
```

### Erro 404 - Não Encontrado
```json
{
  "success": false,
  "message": "Turma não encontrada"
}
```

### Erro 409 - Conflito
```json
{
  "success": false,
  "message": "Email já cadastrado"
}
```

### Erro 500 - Erro do Servidor
```json
{
  "success": false,
  "message": "Erro ao criar turma",
  "error": "..." 
}
```

---

**🎉 Agora você tem todos os exemplos para testar a API SIGEAS!**
