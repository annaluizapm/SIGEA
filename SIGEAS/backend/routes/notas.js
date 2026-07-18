const express = require('express');
const router = express.Router();
const { pool } = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

/**
 * POST /api/notas
 * Lança uma nota para um aluno (apenas professor)
 */
router.post('/', authenticateToken, authorizeRole('professor'), async (req, res) => {
  try {
    const { matricula_id, disciplina, bimestre, nota, tipo_avaliacao, observacao } = req.body;

    if (!matricula_id || !disciplina || !bimestre || nota === undefined) {
      return res.status(400).json({ 
        success: false,
        message: 'Matrícula, disciplina, bimestre e nota são obrigatórios' 
      });
    }

    if (bimestre < 1 || bimestre > 4) {
      return res.status(400).json({ 
        success: false,
        message: 'Bimestre deve estar entre 1 e 4' 
      });
    }

    if (nota < 0 || nota > 10) {
      return res.status(400).json({ 
        success: false,
        message: 'Nota deve estar entre 0 e 10' 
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

    // Inserir nota
    const [result] = await pool.query(
      `INSERT INTO notas (matricula_id, professor_id, disciplina, bimestre, nota, 
       tipo_avaliacao, observacao) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [matricula_id, professorId, disciplina, bimestre, nota, 
       tipo_avaliacao || 'prova', observacao || null]
    );

    res.status(201).json({ 
      success: true,
      message: 'Nota lançada com sucesso',
      data: {
        id: result.insertId
      }
    });

  } catch (error) {
    console.error('Erro ao lançar nota:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao lançar nota',
      error: error.message 
    });
  }
});

/**
 * PUT /api/notas/:id
 * Atualiza uma nota (apenas professor que lançou)
 */
router.put('/:id', authenticateToken, authorizeRole('professor'), async (req, res) => {
  try {
    const { id } = req.params;
    const { nota, tipo_avaliacao, observacao } = req.body;

    if (nota === undefined) {
      return res.status(400).json({ 
        success: false,
        message: 'Nota é obrigatória' 
      });
    }

    if (nota < 0 || nota > 10) {
      return res.status(400).json({ 
        success: false,
        message: 'Nota deve estar entre 0 e 10' 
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

    // Atualizar apenas se for o professor que lançou a nota
    const [result] = await pool.query(
      `UPDATE notas 
       SET nota = ?, tipo_avaliacao = ?, observacao = ?
       WHERE id = ? AND professor_id = ?`,
      [nota, tipo_avaliacao, observacao, id, professorId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'Nota não encontrada ou você não tem permissão para editá-la' 
      });
    }

    res.json({ 
      success: true,
      message: 'Nota atualizada com sucesso' 
    });

  } catch (error) {
    console.error('Erro ao atualizar nota:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao atualizar nota',
      error: error.message 
    });
  }
});

/**
 * DELETE /api/notas/:id
 * Deleta uma nota (apenas professor que lançou ou admin)
 */
router.delete('/:id', authenticateToken, authorizeRole('professor', 'admin'), async (req, res) => {
  try {
    const { id } = req.params;

    let query = 'DELETE FROM notas WHERE id = ?';
    let params = [id];

    // Se for professor, só pode deletar suas próprias notas
    if (req.user.perfil === 'professor') {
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

      query += ' AND professor_id = ?';
      params.push(professores[0].id);
    }

    const [result] = await pool.query(query, params);

    if (result.affectedRows === 0) {
      return res.status(404).json({ 
        success: false,
        message: 'Nota não encontrada ou você não tem permissão para excluí-la' 
      });
    }

    res.json({ 
      success: true,
      message: 'Nota excluída com sucesso' 
    });

  } catch (error) {
    console.error('Erro ao excluir nota:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao excluir nota',
      error: error.message 
    });
  }
});

/**
 * GET /api/notas/turma/:turmaId
 * Lista notas de uma turma (professor e admin)
 */
router.get('/turma/:turmaId', authenticateToken, authorizeRole('admin', 'professor'), async (req, res) => {
  try {
    const { turmaId } = req.params;
    const { disciplina, bimestre } = req.query;

    let query = `
      SELECT n.*, u.nome as aluno_nome, a.matricula,
             up.nome as professor_nome
      FROM notas n
      INNER JOIN matriculas m ON n.matricula_id = m.id
      INNER JOIN alunos a ON m.aluno_id = a.id
      INNER JOIN usuarios u ON a.usuario_id = u.id
      INNER JOIN professores p ON n.professor_id = p.id
      INNER JOIN usuarios up ON p.usuario_id = up.id
      WHERE m.turma_id = ?
    `;

    const params = [turmaId];

    if (disciplina) {
      query += ' AND n.disciplina = ?';
      params.push(disciplina);
    }

    if (bimestre) {
      query += ' AND n.bimestre = ?';
      params.push(bimestre);
    }

    query += ' ORDER BY u.nome, n.disciplina, n.bimestre';

    const [notas] = await pool.query(query, params);

    res.json({ 
      success: true,
      data: notas 
    });

  } catch (error) {
    console.error('Erro ao listar notas:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao listar notas',
      error: error.message 
    });
  }
});

/**
 * GET /api/notas/aluno/:alunoId
 * Lista notas de um aluno específico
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

    const [notas] = await pool.query(
      `SELECT n.*, up.nome as professor_nome, t.nome as turma_nome
       FROM notas n
       INNER JOIN matriculas m ON n.matricula_id = m.id
       INNER JOIN turmas t ON m.turma_id = t.id
       INNER JOIN alunos a ON m.aluno_id = a.id
       INNER JOIN professores p ON n.professor_id = p.id
       INNER JOIN usuarios up ON p.usuario_id = up.id
       WHERE a.usuario_id = ?
       ORDER BY n.disciplina, n.bimestre`,
      [alunoId]
    );

    // Calcular médias
    const medias = {};
    notas.forEach(nota => {
      if (!medias[nota.disciplina]) {
        medias[nota.disciplina] = { total: 0, count: 0 };
      }
      medias[nota.disciplina].total += parseFloat(nota.nota);
      medias[nota.disciplina].count++;
    });

    const mediasPorDisciplina = Object.keys(medias).map(disciplina => ({
      disciplina,
      media: (medias[disciplina].total / medias[disciplina].count).toFixed(2)
    }));

    res.json({ 
      success: true,
      data: {
        notas,
        medias: mediasPorDisciplina
      }
    });

  } catch (error) {
    console.error('Erro ao listar notas do aluno:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao listar notas',
      error: error.message 
    });
  }
});

/**
 * GET /api/notas/matricula/:matriculaId
 * Lista notas de uma matrícula específica
 */
router.get('/matricula/:matriculaId', authenticateToken, authorizeRole('admin', 'professor'), async (req, res) => {
  try {
    const { matriculaId } = req.params;

    const [notas] = await pool.query(
      `SELECT n.*, up.nome as professor_nome
       FROM notas n
       INNER JOIN professores p ON n.professor_id = p.id
       INNER JOIN usuarios up ON p.usuario_id = up.id
       WHERE n.matricula_id = ?
       ORDER BY n.disciplina, n.bimestre`,
      [matriculaId]
    );

    res.json({ 
      success: true,
      data: notas 
    });

  } catch (error) {
    console.error('Erro ao listar notas da matrícula:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao listar notas',
      error: error.message 
    });
  }
});

module.exports = router;
