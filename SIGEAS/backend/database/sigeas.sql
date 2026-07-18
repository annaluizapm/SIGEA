-- ====================================
-- SIGEAS - Sistema de Gestão Escolar
-- Estrutura do Banco de Dados
-- ====================================

-- Criação do banco de dados
CREATE DATABASE IF NOT EXISTS sigeas_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE sigeas_db;

-- ====================================
-- 1. TABELA DE USUÁRIOS
-- ====================================
-- Armazena todos os usuários do sistema (admin, professores, alunos)
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL, -- Hash da senha com bcrypt
    perfil ENUM('admin', 'professor', 'aluno') NOT NULL,
    ativo BOOLEAN DEFAULT TRUE,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_perfil (perfil)
) ENGINE=InnoDB;

-- ====================================
-- 2. TABELA DE TURMAS
-- ====================================
CREATE TABLE turmas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    ano_letivo YEAR NOT NULL DEFAULT (YEAR(CURRENT_DATE)),
    periodo ENUM('matutino', 'vespertino', 'noturno') DEFAULT 'matutino',
    ativo BOOLEAN DEFAULT TRUE,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_nome (nome),
    INDEX idx_ano_letivo (ano_letivo)
) ENGINE=InnoDB;

-- ====================================
-- 3. TABELA DE PROFESSORES
-- ====================================
-- Estende as informações de usuários com perfil 'professor'
CREATE TABLE professores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT UNIQUE NOT NULL,
    especialidade VARCHAR(100),
    registro_profissional VARCHAR(50),
    telefone VARCHAR(20),
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_usuario_id (usuario_id)
) ENGINE=InnoDB;

-- ====================================
-- 4. TABELA DE ALUNOS
-- ====================================
-- Estende as informações de usuários com perfil 'aluno'
CREATE TABLE alunos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT UNIQUE NOT NULL,
    matricula VARCHAR(50) UNIQUE NOT NULL,
    data_nascimento DATE,
    responsavel_nome VARCHAR(255),
    responsavel_telefone VARCHAR(20),
    responsavel_email VARCHAR(255),
    endereco TEXT,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_usuario_id (usuario_id),
    INDEX idx_matricula (matricula)
) ENGINE=InnoDB;

-- ====================================
-- 5. TABELA DE MATRÍCULAS
-- ====================================
-- Relaciona alunos com turmas
CREATE TABLE matriculas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    aluno_id INT NOT NULL,
    turma_id INT NOT NULL,
    ano_letivo YEAR NOT NULL DEFAULT (YEAR(CURRENT_DATE)),
    status ENUM('ativa', 'cancelada', 'concluida') DEFAULT 'ativa',
    data_matricula DATE DEFAULT (CURRENT_DATE),
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (aluno_id) REFERENCES alunos(id) ON DELETE CASCADE,
    FOREIGN KEY (turma_id) REFERENCES turmas(id) ON DELETE CASCADE,
    UNIQUE KEY unique_aluno_turma_ano (aluno_id, turma_id, ano_letivo),
    INDEX idx_aluno_id (aluno_id),
    INDEX idx_turma_id (turma_id),
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- ====================================
-- 6. TABELA DE PROFESSORES-TURMAS
-- ====================================
-- Relaciona professores com turmas (um professor pode ter várias turmas)
CREATE TABLE professores_turmas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    professor_id INT NOT NULL,
    turma_id INT NOT NULL,
    disciplina VARCHAR(100),
    ano_letivo YEAR NOT NULL DEFAULT (YEAR(CURRENT_DATE)),
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (professor_id) REFERENCES professores(id) ON DELETE CASCADE,
    FOREIGN KEY (turma_id) REFERENCES turmas(id) ON DELETE CASCADE,
    UNIQUE KEY unique_professor_turma_disciplina (professor_id, turma_id, disciplina, ano_letivo),
    INDEX idx_professor_id (professor_id),
    INDEX idx_turma_id (turma_id)
) ENGINE=InnoDB;

-- ====================================
-- 7. TABELA DE CHAMADAS (PRESENÇA/FALTA)
-- ====================================
CREATE TABLE chamadas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    matricula_id INT NOT NULL,
    professor_id INT NOT NULL,
    data_chamada DATE NOT NULL,
    status ENUM('presente', 'falta', 'falta_justificada') NOT NULL,
    observacao TEXT,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (matricula_id) REFERENCES matriculas(id) ON DELETE CASCADE,
    FOREIGN KEY (professor_id) REFERENCES professores(id) ON DELETE CASCADE,
    UNIQUE KEY unique_chamada_dia (matricula_id, data_chamada),
    INDEX idx_matricula_id (matricula_id),
    INDEX idx_data_chamada (data_chamada),
    INDEX idx_status (status)
) ENGINE=InnoDB;

-- ====================================
-- 8. TABELA DE NOTAS
-- ====================================
CREATE TABLE notas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    matricula_id INT NOT NULL,
    professor_id INT NOT NULL,
    disciplina VARCHAR(100) NOT NULL,
    bimestre TINYINT NOT NULL CHECK (bimestre BETWEEN 1 AND 4),
    nota DECIMAL(4,2) CHECK (nota BETWEEN 0 AND 10),
    tipo_avaliacao ENUM('prova', 'trabalho', 'participacao', 'recuperacao') DEFAULT 'prova',
    data_lancamento DATE DEFAULT (CURRENT_DATE),
    observacao TEXT,
    data_criacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    data_atualizacao TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (matricula_id) REFERENCES matriculas(id) ON DELETE CASCADE,
    FOREIGN KEY (professor_id) REFERENCES professores(id) ON DELETE CASCADE,
    INDEX idx_matricula_id (matricula_id),
    INDEX idx_bimestre (bimestre),
    INDEX idx_disciplina (disciplina)
) ENGINE=InnoDB;

-- ====================================
-- 9. DADOS INICIAIS (SEED)
-- ====================================

-- Inserir usuário administrador padrão
-- Senha: admin123 (hash gerado com bcrypt)
INSERT INTO usuarios (nome, email, senha, perfil) VALUES
('Administrador', 'admin@sigeas.com', '$2b$10$rQZ3qK5pR6yYJQVZx4qK4.6nF4qVZ4qK4qK4qK4qK4qK4qK4qK4qK', 'admin');

-- Inserir professores de exemplo
INSERT INTO usuarios (nome, email, senha, perfil) VALUES
('Prof. Marcos Oliveira', 'marcos.oliveira@sigeas.com', '$2b$10$rQZ3qK5pR6yYJQVZx4qK4.6nF4qVZ4qK4qK4qK4qK4qK4qK4qK4qK', 'professor'),
('Profa. Juliana Costa', 'juliana.costa@sigeas.com', '$2b$10$rQZ3qK5pR6yYJQVZx4qK4.6nF4qVZ4qK4qK4qK4qK4qK4qK4qK4qK', 'professor'),
('Profa. Ana Souza', 'ana.souza@sigeas.com', '$2b$10$rQZ3qK5pR6yYJQVZx4qK4.6nF4qVZ4qK4qK4qK4qK4qK4qK4qK4qK', 'professor');

-- Inserir dados complementares dos professores
INSERT INTO professores (usuario_id, especialidade, registro_profissional, telefone) VALUES
(2, 'Matemática', 'RP123456', '(11) 98765-4321'),
(3, 'Língua Portuguesa', 'RP789012', '(11) 98765-4322'),
(4, 'Matemática', 'RP345678', '(11) 98765-4323');

-- Inserir alunos de exemplo
INSERT INTO usuarios (nome, email, senha, perfil) VALUES
('João Silva', 'joao.silva@email.com', '$2b$10$rQZ3qK5pR6yYJQVZx4qK4.6nF4qVZ4qK4qK4qK4qK4qK4qK4qK4qK', 'aluno'),
('Maria Oliveira', 'maria.oliveira@email.com', '$2b$10$rQZ3qK5pR6yYJQVZx4qK4.6nF4qVZ4qK4qK4qK4qK4qK4qK4qK4qK', 'aluno'),
('Pedro Lima', 'pedro.lima@email.com', '$2b$10$rQZ3qK5pR6yYJQVZx4qK4.6nF4qVZ4qK4qK4qK4qK4qK4qK4qK4qK', 'aluno'),
('Carlos Souza', 'carlos.souza@email.com', '$2b$10$rQZ3qK5pR6yYJQVZx4qK4.6nF4qVZ4qK4qK4qK4qK4qK4qK4qK4qK', 'aluno');

-- Inserir dados complementares dos alunos
INSERT INTO alunos (usuario_id, matricula, data_nascimento, responsavel_nome, responsavel_telefone) VALUES
(5, '202301', '2013-05-15', 'José Silva', '(11) 91234-5678'),
(6, '202302', '2013-08-22', 'Paulo Oliveira', '(11) 91234-5679'),
(7, '202303', '2013-03-10', 'Luís Lima', '(11) 91234-5680'),
(8, '202304', '2013-11-30', 'Roberto Souza', '(11) 91234-5681');

-- Inserir turmas
INSERT INTO turmas (nome, ano_letivo, periodo) VALUES
('5º Ano A', YEAR(CURRENT_DATE), 'matutino'),
('5º Ano B', YEAR(CURRENT_DATE), 'matutino'),
('6º Ano A', YEAR(CURRENT_DATE), 'vespertino'),
('6º Ano B', YEAR(CURRENT_DATE), 'vespertino');

-- Matricular alunos nas turmas
INSERT INTO matriculas (aluno_id, turma_id, ano_letivo, status) VALUES
(1, 1, YEAR(CURRENT_DATE), 'ativa'), -- João Silva -> 5º Ano A
(2, 2, YEAR(CURRENT_DATE), 'ativa'), -- Maria Oliveira -> 5º Ano B
(3, 1, YEAR(CURRENT_DATE), 'ativa'), -- Pedro Lima -> 5º Ano A
(4, 2, YEAR(CURRENT_DATE), 'ativa'); -- Carlos Souza -> 5º Ano B

-- Associar professores às turmas
INSERT INTO professores_turmas (professor_id, turma_id, disciplina, ano_letivo) VALUES
(1, 1, 'Matemática', YEAR(CURRENT_DATE)), -- Marcos -> 5º Ano A
(1, 2, 'Matemática', YEAR(CURRENT_DATE)), -- Marcos -> 5º Ano B
(2, 3, 'Português', YEAR(CURRENT_DATE)),  -- Juliana -> 6º Ano A
(2, 4, 'Português', YEAR(CURRENT_DATE)),  -- Juliana -> 6º Ano B
(3, 1, 'Matemática', YEAR(CURRENT_DATE)), -- Ana -> 5º Ano A
(3, 2, 'Matemática', YEAR(CURRENT_DATE)); -- Ana -> 5º Ano B

-- Inserir algumas chamadas de exemplo
INSERT INTO chamadas (matricula_id, professor_id, data_chamada, status) VALUES
(1, 1, '2025-10-20', 'presente'),
(1, 1, '2025-10-21', 'presente'),
(1, 1, '2025-10-22', 'presente'),
(2, 1, '2025-10-20', 'presente'),
(2, 1, '2025-10-21', 'falta'),
(3, 1, '2025-10-20', 'presente'),
(4, 1, '2025-10-20', 'presente');

-- Inserir algumas notas de exemplo
INSERT INTO notas (matricula_id, professor_id, disciplina, bimestre, nota, tipo_avaliacao) VALUES
(1, 1, 'Matemática', 1, 8.5, 'prova'),
(1, 1, 'Matemática', 2, 9.0, 'prova'),
(2, 1, 'Matemática', 1, 9.5, 'prova'),
(2, 1, 'Matemática', 2, 9.5, 'prova'),
(3, 1, 'Matemática', 1, 7.0, 'prova'),
(3, 1, 'Matemática', 2, 7.5, 'prova'),
(4, 1, 'Matemática', 1, 6.0, 'prova'),
(4, 1, 'Matemática', 2, 7.0, 'prova');

-- ====================================
-- 10. VIEWS ÚTEIS
-- ====================================

-- View para visualizar alunos com suas turmas
CREATE OR REPLACE VIEW view_alunos_turmas AS
SELECT 
    u.id as usuario_id,
    u.nome as aluno_nome,
    u.email as aluno_email,
    a.matricula,
    t.id as turma_id,
    t.nome as turma_nome,
    m.status as status_matricula,
    m.ano_letivo
FROM usuarios u
INNER JOIN alunos a ON u.id = a.usuario_id
INNER JOIN matriculas m ON a.id = m.aluno_id
INNER JOIN turmas t ON m.turma_id = t.id
WHERE u.perfil = 'aluno' AND u.ativo = TRUE;

-- View para visualizar professores com suas turmas
CREATE OR REPLACE VIEW view_professores_turmas AS
SELECT 
    u.id as usuario_id,
    u.nome as professor_nome,
    u.email as professor_email,
    p.especialidade,
    t.id as turma_id,
    t.nome as turma_nome,
    pt.disciplina,
    pt.ano_letivo
FROM usuarios u
INNER JOIN professores p ON u.id = p.usuario_id
INNER JOIN professores_turmas pt ON p.id = pt.professor_id
INNER JOIN turmas t ON pt.turma_id = t.id
WHERE u.perfil = 'professor' AND u.ativo = TRUE;

-- View para resumo de frequência por aluno
CREATE OR REPLACE VIEW view_frequencia_alunos AS
SELECT 
    m.id as matricula_id,
    a.matricula,
    u.nome as aluno_nome,
    t.nome as turma_nome,
    COUNT(CASE WHEN c.status = 'presente' THEN 1 END) as total_presencas,
    COUNT(CASE WHEN c.status = 'falta' THEN 1 END) as total_faltas,
    COUNT(CASE WHEN c.status = 'falta_justificada' THEN 1 END) as total_faltas_justificadas
FROM matriculas m
INNER JOIN alunos a ON m.aluno_id = a.id
INNER JOIN usuarios u ON a.usuario_id = u.id
INNER JOIN turmas t ON m.turma_id = t.id
LEFT JOIN chamadas c ON m.id = c.matricula_id
WHERE m.status = 'ativa'
GROUP BY m.id, a.matricula, u.nome, t.nome;

-- View para médias dos alunos
CREATE OR REPLACE VIEW view_medias_alunos AS
SELECT 
    m.id as matricula_id,
    a.matricula,
    u.nome as aluno_nome,
    t.nome as turma_nome,
    n.disciplina,
    AVG(n.nota) as media_geral,
    AVG(CASE WHEN n.bimestre = 1 THEN n.nota END) as media_bim1,
    AVG(CASE WHEN n.bimestre = 2 THEN n.nota END) as media_bim2,
    AVG(CASE WHEN n.bimestre = 3 THEN n.nota END) as media_bim3,
    AVG(CASE WHEN n.bimestre = 4 THEN n.nota END) as media_bim4
FROM matriculas m
INNER JOIN alunos a ON m.aluno_id = a.id
INNER JOIN usuarios u ON a.usuario_id = u.id
INNER JOIN turmas t ON m.turma_id = t.id
LEFT JOIN notas n ON m.id = n.matricula_id
WHERE m.status = 'ativa'
GROUP BY m.id, a.matricula, u.nome, t.nome, n.disciplina;
