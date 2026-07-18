const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { pool } = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

/**
 * GET /api/alunos
 * Lista todos os alunos (admin e professor)
 */
router.get('/', authenticateToken, authorizeRole('admin', 'professor'), async (req, res) => {
  try {
    const [alunos] = await pool.query(
      `SELECT u.id, u.nome, u.email, a.matricula, a.id as aluno_id,
              t.id as turma_id, t.nome as turma_nome, m.status as status_matricula
       FROM usuarios u
       INNER JOIN alunos a ON u.id = a.usuario_id
       LEFT JOIN matriculas m ON a.id = m.aluno_id AND m.status = 'ativa'
       LEFT JOIN turmas t ON m.turma_id = t.id
       WHERE u.ativo = TRUE AND u.perfil = 'aluno'
       ORDER BY u.nome`
    );

    res.json({ 
      success: true,
      data: alunos 
    });
  } catch (error) {
    console.error('Erro ao listar alunos:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao listar alunos',
      error: error.message 
    });
  }
});

/**
 * GET /api/alunos/:id
 * Busca um aluno específico com suas informações completas
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar aluno
    const [alunos] = await pool.query(
      `SELECT u.*, a.matricula, a.data_nascimento, a.responsavel_nome, 
              a.responsavel_telefone, a.responsavel_email, a.endereco
       FROM usuarios u
       INNER JOIN alunos a ON u.id = a.usuario_id
       WHERE u.id = ? AND u.ativo = TRUE`,
      [id]
    );

    if (alunos.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'Aluno não encontrado' 
      });
    }

    const aluno = alunos[0];

    // Buscar turma atual
    const [matriculas] = await pool.query(
      `SELECT m.*, t.nome as turma_nome 
       FROM matriculas m
       INNER JOIN turmas t ON m.turma_id = t.id
       WHERE m.aluno_id = (SELECT id FROM alunos WHERE usuario_id = ?) 
         AND m.status = 'ativa'`,
      [id]
    );

    // Buscar frequência
    const [frequencia] = await pool.query(
      `SELECT 
         COUNT(CASE WHEN c.status = 'presente' THEN 1 END) as total_presencas,
         COUNT(CASE WHEN c.status = 'falta' THEN 1 END) as total_faltas
       FROM matriculas m
       LEFT JOIN chamadas c ON m.id = c.matricula_id
       WHERE m.aluno_id = (SELECT id FROM alunos WHERE usuario_id = ?)
         AND m.status = 'ativa'`,
      [id]
    );

    // Buscar notas
    const [notas] = await pool.query(
      `SELECT n.*, p.especialidade, u.nome as professor_nome
       FROM matriculas m
       LEFT JOIN notas n ON m.id = n.matricula_id
       LEFT JOIN professores p ON n.professor_id = p.id
       LEFT JOIN usuarios u ON p.usuario_id = u.id
       WHERE m.aluno_id = (SELECT id FROM alunos WHERE usuario_id = ?)
         AND m.status = 'ativa'
       ORDER BY n.bimestre, n.disciplina`,
      [id]
    );

    res.json({ 
      success: true,
      data: {
        ...aluno,
        turma: matriculas[0] || null,
        frequencia: frequencia[0] || { total_presencas: 0, total_faltas: 0 },
        notas
      }
    });
  } catch (error) {
    console.error('Erro ao buscar aluno:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao buscar aluno',
      error: error.message 
    });
  }
});

/**
 * POST /api/alunos
 * Cria um novo aluno (apenas admin)
 */
router.post('/', authenticateToken, authorizeRole('admin'), async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    const { nome, email, senha, matricula, turma_id, data_nascimento, 
            responsavel_nome, responsavel_telefone } = req.body;

    if (!nome || !email || !senha || !matricula) {
      return res.status(400).json({ 
        success: false,
        message: 'Nome, email, senha e matrícula são obrigatórios' 
      });
    }

    // Verificar se email já existe
    const [existingUsers] = await connection.query(
      'SELECT id FROM usuarios WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      await connection.rollback();
      return res.status(409).json({ 
        success: false,
        message: 'Email já cadastrado' 
      });
    }

    // Verificar se matrícula já existe
    const [existingMatricula] = await connection.query(
      'SELECT id FROM alunos WHERE matricula = ?',
      [matricula]
    );

    if (existingMatricula.length > 0) {
      await connection.rollback();
      return res.status(409).json({ 
        success: false,
        message: 'Matrícula já cadastrada' 
      });
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(senha, 10);

    // Inserir usuário
    const [userResult] = await connection.query(
      'INSERT INTO usuarios (nome, email, senha, perfil) VALUES (?, ?, ?, ?)',
      [nome, email, hashedPassword, 'aluno']
    );

    const userId = userResult.insertId;

    // Inserir aluno
    const [alunoResult] = await connection.query(
      `INSERT INTO alunos (usuario_id, matricula, data_nascimento, 
       responsavel_nome, responsavel_telefone) VALUES (?, ?, ?, ?, ?)`,
      [userId, matricula, data_nascimento || null, responsavel_nome || null, 
       responsavel_telefone || null]
    );

    const alunoId = alunoResult.insertId;

    // Se turma foi especificada, criar matrícula
    if (turma_id) {
      await connection.query(
        'INSERT INTO matriculas (aluno_id, turma_id, status) VALUES (?, ?, ?)',
        [alunoId, turma_id, 'ativa']
      );
    }

    await connection.commit();

    res.status(201).json({ 
      success: true,
      message: 'Aluno cadastrado com sucesso',
      data: {
        id: userId,
        aluno_id: alunoId,
        nome,
        email,
        matricula,
        turma_id
      }
    });

  } catch (error) {
    await connection.rollback();
    console.error('Erro ao criar aluno:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao cadastrar aluno',
      error: error.message 
    });
  } finally {
    connection.release();
  }
});

/**
 * PUT /api/alunos/:id
 * Atualiza um aluno (apenas admin)
 */
router.put('/:id', authenticateToken, authorizeRole('admin'), async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const { nome, email, matricula, turma_id, data_nascimento, 
            responsavel_nome, responsavel_telefone } = req.body;

    if (!nome || !email || !matricula) {
      return res.status(400).json({ 
        success: false,
        message: 'Nome, email e matrícula são obrigatórios' 
      });
    }

    // Atualizar usuário
    const [userResult] = await connection.query(
      'UPDATE usuarios SET nome = ?, email = ? WHERE id = ? AND perfil = "aluno"',
      [nome, email, id]
    );

    if (userResult.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ 
        success: false,
        message: 'Aluno não encontrado' 
      });
    }

    // Atualizar aluno
    await connection.query(
      `UPDATE alunos SET matricula = ?, data_nascimento = ?, 
       responsavel_nome = ?, responsavel_telefone = ? 
       WHERE usuario_id = ?`,
      [matricula, data_nascimento || null, responsavel_nome || null, 
       responsavel_telefone || null, id]
    );

    // Atualizar matrícula se turma foi especificada
    if (turma_id) {
      const [alunoInfo] = await connection.query(
        'SELECT id FROM alunos WHERE usuario_id = ?',
        [id]
      );

      if (alunoInfo.length > 0) {
        // Desativar matrículas anteriores
        await connection.query(
          'UPDATE matriculas SET status = "cancelada" WHERE aluno_id = ? AND status = "ativa"',
          [alunoInfo[0].id]
        );

        // Criar nova matrícula
        await connection.query(
          'INSERT INTO matriculas (aluno_id, turma_id, status) VALUES (?, ?, "ativa")',
          [alunoInfo[0].id, turma_id]
        );
      }
    }

    await connection.commit();

    res.json({ 
      success: true,
      message: 'Aluno atualizado com sucesso' 
    });

  } catch (error) {
    await connection.rollback();
    console.error('Erro ao atualizar aluno:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao atualizar aluno',
      error: error.message 
    });
  } finally {
    connection.release();
  }
});

/**
 * DELETE /api/alunos/:id
 * Deleta (desativa) um aluno (apenas admin)
 */
router.delete('/:id', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      'UPDATE usuarios SET ativo = FALSE WHERE id = ? AND perfil = "aluno"',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'Aluno não encontrado' 
      });
    }

    res.json({ 
      success: true,
      message: 'Aluno excluído com sucesso' 
    });
  } catch (error) {
    console.error('Erro ao excluir aluno:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao excluir aluno',
      error: error.message 
    });
  }
});

module.exports = router;
