const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { testConnection } = require('./config/database');

// Importar rotas
const authRoutes = require('./routes/auth');
const turmasRoutes = require('./routes/turmas');
const alunosRoutes = require('./routes/alunos');
const professoresRoutes = require('./routes/professores');
const chamadasRoutes = require('./routes/chamadas');
const notasRoutes = require('./routes/notas');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log de requisições
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Rotas
app.get('/', (req, res) => {
  res.json({ 
    success: true,
    message: 'API SIGEAS - Sistema de Gestão Escolar',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      turmas: '/api/turmas',
      alunos: '/api/alunos',
      professores: '/api/professores',
      chamadas: '/api/chamadas',
      notas: '/api/notas'
    }
  });
});

// Rota de health check
app.get('/health', async (req, res) => {
  const dbConnected = await testConnection();
  res.json({ 
    success: true,
    status: 'OK',
    database: dbConnected ? 'Connected' : 'Disconnected',
    timestamp: new Date().toISOString()
  });
});

// Registrar rotas da API
app.use('/api/auth', authRoutes);
app.use('/api/turmas', turmasRoutes);
app.use('/api/alunos', alunosRoutes);
app.use('/api/professores', professoresRoutes);
app.use('/api/chamadas', chamadasRoutes);
app.use('/api/notas', notasRoutes);

// Rota 404
app.use((req, res) => {
  res.status(404).json({ 
    success: false,
    message: 'Rota não encontrada' 
  });
});

// Middleware de tratamento de erros
app.use((err, req, res, next) => {
  console.error('Erro:', err);
  res.status(err.status || 500).json({ 
    success: false,
    message: err.message || 'Erro interno do servidor',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Iniciar servidor
const startServer = async () => {
  try {
    // Testar conexão com o banco
    const connected = await testConnection();
    
    if (!connected) {
      console.error('⚠️  Aviso: Não foi possível conectar ao banco de dados');
      console.log('📋 Certifique-se de:');
      console.log('   1. O MySQL está rodando');
      console.log('   2. As credenciais no .env estão corretas');
      console.log('   3. O banco "sigeas_db" foi criado');
    }

    app.listen(PORT, () => {
      console.log('\n🚀 Servidor SIGEAS iniciado com sucesso!');
      console.log(`📍 URL: http://localhost:${PORT}`);
      console.log(`🌍 Ambiente: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📊 Status: http://localhost:${PORT}/health\n`);
    });

  } catch (error) {
    console.error('❌ Erro ao iniciar servidor:', error);
    process.exit(1);
  }
};

startServer();

// Tratamento de sinais de encerramento
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM recebido. Encerrando servidor...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n👋 SIGINT recebido. Encerrando servidor...');
  process.exit(0);
});

module.exports = app;
