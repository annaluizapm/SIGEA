const jwt = require('jsonwebtoken');

// Middleware para verificar se o usuário está autenticado
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({ 
      success: false,
      message: 'Token de autenticação não fornecido' 
    });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ 
        success: false,
        message: 'Token inválido ou expirado' 
      });
    }

    req.user = user; // Adiciona os dados do usuário à requisição
    next();
  });
};

// Middleware para verificar se o usuário tem permissão (perfil)
const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ 
        success: false,
        message: 'Usuário não autenticado' 
      });
    }

    if (!allowedRoles.includes(req.user.perfil)) {
      return res.status(403).json({ 
        success: false,
        message: 'Você não tem permissão para acessar este recurso' 
      });
    }

    next();
  };
};

module.exports = {
  authenticateToken,
  authorizeRole
};
