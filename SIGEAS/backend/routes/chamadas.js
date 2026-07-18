const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

/**
 * POST /api/chamadas
 * Registra presença/falta de um aluno (apenas professor)
 */
router.post('/', authenticateToken, authorizeRole('professor'), async (req, res) => {
  try {
    const { matricula_id, data_chamada, status, observacao } = req.body;

    if (!matricula_id || !data_chamada || !status) {
      return res.status(400).json({ 
        success: false,
        message: 'Matrícula, data e status são obrigatórios' 
      });
    }

    if (!['presente', 'falta', 'falta_justificada'].includes(status)) {
      return res.status(400).json({ 
        success: false,
        message: 'Status inválido' 
      });
    }

    // Buscar professor_id
    const [professores] = await pool.query(
      'SELECT id FROM professores WHERE usuario_id = ?',
      [req.user.id]
    );

    if (professores.length === 0) {
      return res.status(403).json({ 
        success: false,
        message: 'Usuário não é um professor' 
      });
    }

    const professorId = professores[0].id;

    // Verificar se já existe chamada para este dia
    const [existingChamada] = await pool.query(
      'SELECT id FROM chamadas WHERE matricula_id = ? AND data_chamada = ?',
      [matricula_id, data_chamada]
    );

    if (existingChamada.length > 0) {
      // Atualizar chamada existente
      await pool.query(
        'UPDATE chamadas SET status = ?, observacao = ? WHERE id = ?',
        [status, observacao || null, existingChamada[0].id]
      );

      return res.json({ 
        success: true,
        message: 'Chamada atualizada com sucesso' 
      });
    }

    // Inserir nova chamada
    const [result] = await pool.query(
      `INSERT INTO chamadas (matricula_id, professor_id, data_chamada, status, observacao) 
       VALUES (?, ?, ?, ?, ?)`,
      [matricula_id, professorId, data_chamada, status, observacao || null]
    );

    res.status(201).json({ 
      success: true,
      message: 'Chamada registrada com sucesso',
      data: {
        id: result.insertId
      }
    });

  } catch (error) {
    console.error('Erro ao registrar chamada:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao registrar chamada',
      error: error.message 
    });
  }
});

/**
 * GET /api/chamadas/turma/:turmaId
 * Lista chamadas de uma turma (professor e admin)
 */
router.get('/turma/:turmaId', authenticateToken, authorizeRole('admin', 'professor'), async (req, res) => {
  try {
    const { turmaId } = req.params;
    const { data_inicio, data_fim } = req.query;

    let query = `
      SELECT c.*, u.nome as aluno_nome, a.matricula,
             up.nome as professor_nome
      FROM chamadas c
      INNER JOIN matriculas m ON c.matricula_id = m.id
      INNER JOIN alunos a ON m.aluno_id = a.id
      INNER JOIN usuarios u ON a.usuario_id = u.id
      INNER JOIN professores p ON c.professor_id = p.id
      INNER JOIN usuarios up ON p.usuario_id = up.id
      WHERE m.turma_id = ?
    `;

    const params = [turmaId];

    if (data_inicio) {
      query += ' AND c.data_chamada >= ?';
      params.push(data_inicio);
    }

    if (data_fim) {
      query += ' AND c.data_chamada <= ?';
      params.push(data_fim);
    }

    query += ' ORDER BY c.data_chamada DESC, u.nome';

    const [chamadas] = await pool.query(query, params);

    res.json({ 
      success: true,
      data: chamadas 
    });

  } catch (error) {
    console.error('Erro ao listar chamadas:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao listar chamadas',
      error: error.message 
    });
  }
});

/**
 * GET /api/chamadas/aluno/:alunoId
 * Lista chamadas de um aluno específico
 */
router.get('/aluno/:alunoId', authenticateToken, async (req, res) => {
  try {
    const { alunoId } = req.params;

    // Verificar se é o próprio aluno, um professor ou admin
    if (req.user.id !== parseInt(alunoId) && 
        req.user.perfil !== 'admin' && 
        req.user.perfil !== 'professor') {
      return res.status(403).json({ 
        success: false,
        message: 'Acesso negado' 
      });
    }

    const [chamadas] = await pool.query(
      `SELECT c.*, up.nome as professor_nome, t.nome as turma_nome
       FROM chamadas c
       INNER JOIN matriculas m ON c.matricula_id = m.id
       INNER JOIN turmas t ON m.turma_id = t.id
       INNER JOIN alunos a ON m.aluno_id = a.id
       INNER JOIN professores p ON c.professor_id = p.id
       INNER JOIN usuarios up ON p.usuario_id = up.id
       WHERE a.usuario_id = ?
       ORDER BY c.data_chamada DESC`,
      [alunoId]
    );

    res.json({ 
      success: true,
      data: chamadas 
    });

  } catch (error) {
    console.error('Erro ao listar chamadas do aluno:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao listar chamadas',
      error: error.message 
    });
  }
});

module.exports = router;
