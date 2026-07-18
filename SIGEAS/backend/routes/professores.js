const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { pool } = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

/**
 * GET /api/professores
 * Lista todos os professores (admin)
 */
router.get('/', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    const [professores] = await pool.query(
      `SELECT u.id, u.nome, u.email, p.especialidade, p.registro_profissional, 
              p.telefone, p.id as professor_id,
              GROUP_CONCAT(DISTINCT t.nome SEPARATOR ', ') as turmas
       FROM usuarios u
       INNER JOIN professores p ON u.id = p.usuario_id
       LEFT JOIN professores_turmas pt ON p.id = pt.professor_id
       LEFT JOIN turmas t ON pt.turma_id = t.id
       WHERE u.ativo = TRUE AND u.perfil = 'professor'
       GROUP BY u.id, u.nome, u.email, p.especialidade, p.registro_profissional, 
                p.telefone, p.id
       ORDER BY u.nome`
    );

    res.json({ 
      success: true,
      data: professores 
    });
  } catch (error) {
    console.error('Erro ao listar professores:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao listar professores',
      error: error.message 
    });
  }
});

/**
 * GET /api/professores/:id
 * Busca um professor específico
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const [professores] = await pool.query(
      `SELECT u.*, p.especialidade, p.registro_profissional, p.telefone, p.id as professor_id
       FROM usuarios u
       INNER JOIN professores p ON u.id = p.usuario_id
       WHERE u.id = ? AND u.ativo = TRUE`,
      [id]
    );

    if (professores.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'Professor não encontrado' 
      });
    }

    const professor = professores[0];

    // Buscar turmas do professor
    const [turmas] = await pool.query(
      `SELECT t.*, pt.disciplina
       FROM professores_turmas pt
       INNER JOIN turmas t ON pt.turma_id = t.id
       WHERE pt.professor_id = ? AND t.ativo = TRUE`,
      [professor.professor_id]
    );

    res.json({ 
      success: true,
      data: {
        ...professor,
        turmas
      }
    });
  } catch (error) {
    console.error('Erro ao buscar professor:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao buscar professor',
      error: error.message 
    });
  }
});

/**
 * GET /api/professores/:id/turmas
 * Lista as turmas de um professor específico (para o painel do professor)
 */
router.get('/:id/turmas', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar se é o próprio professor ou admin
    if (req.user.id !== parseInt(id) && req.user.perfil !== 'admin') {
      return res.status(403).json({ 
        success: false,
        message: 'Acesso negado' 
      });
    }

    // Buscar professor_id
    const [professores] = await pool.query(
      'SELECT id FROM professores WHERE usuario_id = ?',
      [id]
    );

    if (professores.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'Professor não encontrado' 
      });
    }

    const professorId = professores[0].id;

    // Buscar turmas com alunos
    const [turmas] = await pool.query(
      `SELECT t.*, pt.disciplina,
              (SELECT COUNT(*) FROM matriculas m WHERE m.turma_id = t.id AND m.status = 'ativa') as total_alunos
       FROM professores_turmas pt
       INNER JOIN turmas t ON pt.turma_id = t.id
       WHERE pt.professor_id = ? AND t.ativo = TRUE
       ORDER BY t.nome`,
      [professorId]
    );

    res.json({ 
      success: true,
      data: turmas 
    });
  } catch (error) {
    console.error('Erro ao listar turmas do professor:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao listar turmas',
      error: error.message 
    });
  }
});

/**
 * POST /api/professores
 * Cria um novo professor (apenas admin)
 */
router.post('/', authenticateToken, authorizeRole('admin'), async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    const { nome, email, senha, especialidade, registro_profissional, 
            telefone, turmas } = req.body;

    if (!nome || !email || !senha) {
      return res.status(400).json({ 
        success: false,
        message: 'Nome, email e senha são obrigatórios' 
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

    // Hash da senha
    const hashedPassword = await bcrypt.hash(senha, 10);

    // Inserir usuário
    const [userResult] = await connection.query(
      'INSERT INTO usuarios (nome, email, senha, perfil) VALUES (?, ?, ?, ?)',
      [nome, email, hashedPassword, 'professor']
    );

    const userId = userResult.insertId;

    // Inserir professor
    const [professorResult] = await connection.query(
      `INSERT INTO professores (usuario_id, especialidade, registro_profissional, telefone) 
       VALUES (?, ?, ?, ?)`,
      [userId, especialidade || null, registro_profissional || null, telefone || null]
    );

    const professorId = professorResult.insertId;

    // Se turmas foram especificadas, associar
    if (turmas && Array.isArray(turmas) && turmas.length > 0) {
      for (const turmaId of turmas) {
        await connection.query(
          'INSERT INTO professores_turmas (professor_id, turma_id) VALUES (?, ?)',
          [professorId, turmaId]
        );
      }
    }

    await connection.commit();

    res.status(201).json({ 
      success: true,
      message: 'Professor cadastrado com sucesso',
      data: {
        id: userId,
        professor_id: professorId,
        nome,
        email,
        especialidade
      }
    });

  } catch (error) {
    await connection.rollback();
    console.error('Erro ao criar professor:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao cadastrar professor',
      error: error.message 
    });
  } finally {
    connection.release();
  }
});

/**
 * PUT /api/professores/:id
 * Atualiza um professor (apenas admin)
 */
router.put('/:id', authenticateToken, authorizeRole('admin'), async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    const { id } = req.params;
    const { nome, email, especialidade, registro_profissional, telefone, turmas } = req.body;

    if (!nome || !email) {
      return res.status(400).json({ 
        success: false,
        message: 'Nome e email são obrigatórios' 
      });
    }

    // Atualizar usuário
    const [userResult] = await connection.query(
      'UPDATE usuarios SET nome = ?, email = ? WHERE id = ? AND perfil = "professor"',
      [nome, email, id]
    );

    if (userResult.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ 
        success: false,
        message: 'Professor não encontrado' 
      });
    }

    // Atualizar professor
    await connection.query(
      `UPDATE professores SET especialidade = ?, registro_profissional = ?, telefone = ? 
       WHERE usuario_id = ?`,
      [especialidade || null, registro_profissional || null, telefone || null, id]
    );

    // Atualizar turmas
    if (turmas && Array.isArray(turmas)) {
      const [professorInfo] = await connection.query(
        'SELECT id FROM professores WHERE usuario_id = ?',
        [id]
      );

      if (professorInfo.length > 0) {
        const professorId = professorInfo[0].id;

        // Remover associações antigas
        await connection.query(
          'DELETE FROM professores_turmas WHERE professor_id = ?',
          [professorId]
        );

        // Adicionar novas associações
        for (const turmaId of turmas) {
          await connection.query(
            'INSERT INTO professores_turmas (professor_id, turma_id) VALUES (?, ?)',
            [professorId, turmaId]
          );
        }
      }
    }

    await connection.commit();

    res.json({ 
      success: true,
      message: 'Professor atualizado com sucesso' 
    });

  } catch (error) {
    await connection.rollback();
    console.error('Erro ao atualizar professor:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao atualizar professor',
      error: error.message 
    });
  } finally {
    connection.release();
  }
});

/**
 * DELETE /api/professores/:id
 * Deleta (desativa) um professor (apenas admin)
 */
router.delete('/:id', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      'UPDATE usuarios SET ativo = FALSE WHERE id = ? AND perfil = "professor"',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'Professor não encontrado' 
      });
    }

    res.json({ 
      success: true,
      message: 'Professor excluído com sucesso' 
    });
  } catch (error) {
    console.error('Erro ao excluir professor:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao excluir professor',
      error: error.message 
    });
  }
});

module.exports = router;
