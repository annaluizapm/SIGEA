const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');

/**
 * POST /api/auth/login
 * Autentica um usuário e retorna um token JWT
 */
router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;

    // Validação básica
    if (!email || !senha) {
      return res.status(400).json({ 
        success: false,
        message: 'Email e senha são obrigatórios' 
      });
    }

    // Buscar usuário no banco de dados
    const [users] = await pool.query(
      'SELECT * FROM usuarios WHERE email = ? AND ativo = TRUE',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ 
        success: false,
        message: 'Email ou senha incorretos' 
      });
    }

    const user = users[0];

    // Verificar senha
    const senhaValida = await bcrypt.compare(senha, user.senha);
    
    if (!senhaValida) {
      return res.status(401).json({ 
        success: false,
        message: 'Email ou senha incorretos' 
      });
    }

    // Buscar informações adicionais baseadas no perfil
    let additionalInfo = null;
    
    if (user.perfil === 'aluno') {
      const [alunos] = await pool.query(
        `SELECT a.*, m.turma_id, t.nome as turma_nome 
         FROM alunos a 
         LEFT JOIN matriculas m ON a.id = m.aluno_id AND m.status = 'ativa'
         LEFT JOIN turmas t ON m.turma_id = t.id
         WHERE a.usuario_id = ?`,
        [user.id]
      );
      additionalInfo = alunos[0] || null;
    } else if (user.perfil === 'professor') {
      const [professores] = await pool.query(
        'SELECT * FROM professores WHERE usuario_id = ?',
        [user.id]
      );
      additionalInfo = professores[0] || null;
    }

    // Gerar token JWT
    const token = jwt.sign(
      { 
        id: user.id, 
        email: user.email, 
        perfil: user.perfil,
        nome: user.nome
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    // Retornar resposta com token
    res.json({ 
      success: true,
      message: 'Login realizado com sucesso',
      data: {
        token,
        user: {
          id: user.id,
          nome: user.nome,
          email: user.email,
          perfil: user.perfil,
          ...additionalInfo
        }
      }
    });

  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao realizar login',
      error: error.message 
    });
  }
});

/**
 * POST /api/auth/register
 * Registra um novo usuário (apenas admin pode criar)
 */
router.post('/register', async (req, res) => {
  try {
    const { nome, email, senha, perfil } = req.body;

    // Validação
    if (!nome || !email || !senha || !perfil) {
      return res.status(400).json({ 
        success: false,
        message: 'Todos os campos são obrigatórios' 
      });
    }

    if (!['admin', 'professor', 'aluno'].includes(perfil)) {
      return res.status(400).json({ 
        success: false,
        message: 'Perfil inválido' 
      });
    }

    // Verificar se o email já existe
    const [existingUsers] = await pool.query(
      'SELECT id FROM usuarios WHERE email = ?',
      [email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({ 
        success: false,
        message: 'Email já cadastrado' 
      });
    }

    // Hash da senha
    const hashedPassword = await bcrypt.hash(senha, 10);

    // Inserir novo usuário
    const [result] = await pool.query(
      'INSERT INTO usuarios (nome, email, senha, perfil) VALUES (?, ?, ?, ?)',
      [nome, email, hashedPassword, perfil]
    );

    res.status(201).json({ 
      success: true,
      message: 'Usuário cadastrado com sucesso',
      data: {
        id: result.insertId,
        nome,
        email,
        perfil
      }
    });

  } catch (error) {
    console.error('Erro ao registrar usuário:', error);
    res.status(500).json({ 
      success: false,
      message: 'Erro ao cadastrar usuário',
      error: error.message 
    });
  }
});

module.exports = router;
