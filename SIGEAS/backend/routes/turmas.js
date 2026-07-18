const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

/**
 * GET /api/turmas
 * Lista todas as turmas (acessível por admin e professor)
 */
router.get('/', authenticateToken, authorizeRole('admin', 'professor'), async (req, res) => {
  try {
    const [turmas] = await pool.query(
      'SELECT * FROM turmas WHERE ativo = TRUE ORDER BY nome'
    );

    res.json({ 
      success: true,
      data: turmas 
    });
  } catch (error) {
    console.error('Erro ao listar turmas:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao listar turmas',
      error: error.message 
    });
  }
});

/**
 * GET /api/turmas/:id
 * Busca uma turma específica com seus alunos
 */
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar turma
    const [turmas] = await pool.query(
      'SELECT * FROM turmas WHERE id = ? AND ativo = TRUE',
      [id]
    );

    if (turmas.length === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'Turma não encontrada' 
      });
    }

    // Buscar alunos da turma
    const [alunos] = await pool.query(
      `SELECT u.id, u.nome, u.email, a.matricula, m.id as matricula_id, m.status
       FROM matriculas m
       INNER JOIN alunos a ON m.aluno_id = a.id
       INNER JOIN usuarios u ON a.usuario_id = u.id
       WHERE m.turma_id = ? AND m.status = 'ativa'
       ORDER BY u.nome`,
      [id]
    );

    res.json({ 
      success: true,
      data: {
        ...turmas[0],
        alunos
      }
    });
  } catch (error) {
    console.error('Erro ao buscar turma:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao buscar turma',
      error: error.message 
    });
  }
});

/**
 * POST /api/turmas
 * Cria uma nova turma (apenas admin)
 */
router.post('/', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    const { nome, ano_letivo, periodo } = req.body;

    if (!nome) {
      return res.status(400).json({ 
        success: false,
        message: 'Nome da turma é obrigatório' 
      });
    }

    const [result] = await pool.query(
      'INSERT INTO turmas (nome, ano_letivo, periodo) VALUES (?, ?, ?)',
      [nome, ano_letivo || new Date().getFullYear(), periodo || 'matutino']
    );

    res.status(201).json({ 
      success: true,
      message: 'Turma criada com sucesso',
      data: {
        id: result.insertId,
        nome,
        ano_letivo: ano_letivo || new Date().getFullYear(),
        periodo: periodo || 'matutino'
      }
    });
  } catch (error) {
    console.error('Erro ao criar turma:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao criar turma',
      error: error.message 
    });
  }
});

/**
 * PUT /api/turmas/:id
 * Atualiza uma turma (apenas admin)
 */
router.put('/:id', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, ano_letivo, periodo } = req.body;

    if (!nome) {
      return res.status(400).json({ 
        success: false,
        message: 'Nome da turma é obrigatório' 
      });
    }

    const [result] = await pool.query(
      'UPDATE turmas SET nome = ?, ano_letivo = ?, periodo = ? WHERE id = ?',
      [nome, ano_letivo, periodo, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'Turma não encontrada' 
      });
    }

    res.json({ 
      success: true,
      message: 'Turma atualizada com sucesso' 
    });
  } catch (error) {
    console.error('Erro ao atualizar turma:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao atualizar turma',
      error: error.message 
    });
  }
});

/**
 * DELETE /api/turmas/:id
 * Deleta (desativa) uma turma (apenas admin)
 */
router.delete('/:id', authenticateToken, authorizeRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      'UPDATE turmas SET ativo = FALSE WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'Turma não encontrada' 
      });
    }

    res.json({ 
      success: true,
      message: 'Turma excluída com sucesso' 
    });
  } catch (error) {
    console.error('Erro ao excluir turma:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao excluir turma',
      error: error.message 
    });
  }
});

module.exports = router;
