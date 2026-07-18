// ===================================
// SIGEAS - API Client
// Funções para comunicação com o backend
// ===================================

const API_BASE_URL = 'http://localhost:3000/api';

// Armazenar token no localStorage
const AuthService = {
  setToken(token) {
    localStorage.setItem('sigeas_token', token);
  },

  getToken() {
    return localStorage.getItem('sigeas_token');
  },

  setUser(user) {
    localStorage.setItem('sigeas_user', JSON.stringify(user));
  },

  getUser() {
    const user = localStorage.getItem('sigeas_user');
    return user ? JSON.parse(user) : null;
  },

  logout() {
    localStorage.removeItem('sigeas_token');
    localStorage.removeItem('sigeas_user');
    window.location.href = 'login.html';
  },

  isAuthenticated() {
    return !!this.getToken();
  },

  checkAuth() {
    if (!this.isAuthenticated()) {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  }
};

// Função auxiliar para fazer requisições
async function apiRequest(endpoint, options = {}) {
  const token = AuthService.getToken();
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` })
    }
  };

  const config = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers
    }
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (!response.ok) {
      // Se token expirou, fazer logout
      if (response.status === 401 || response.status === 403) {
        AuthService.logout();
      }
      throw new Error(data.message || 'Erro na requisição');
    }

    return data;
  } catch (error) {
    console.error('Erro na API:', error);
    throw error;
  }
}

// ===================================
// API de Autenticação
// ===================================
const AuthAPI = {
  async login(email, senha) {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, senha })
    });

    if (response.success) {
      AuthService.setToken(response.data.token);
      AuthService.setUser(response.data.user);
    }

    return response;
  },

  async register(userData) {
    return await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }
};

// ===================================
// API de Turmas
// ===================================
const TurmasAPI = {
  async listar() {
    return await apiRequest('/turmas');
  },

  async buscar(id) {
    return await apiRequest(`/turmas/${id}`);
  },

  async criar(turmaData) {
    return await apiRequest('/turmas', {
      method: 'POST',
      body: JSON.stringify(turmaData)
    });
  },

  async atualizar(id, turmaData) {
    return await apiRequest(`/turmas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(turmaData)
    });
  },

  async deletar(id) {
    return await apiRequest(`/turmas/${id}`, {
      method: 'DELETE'
    });
  }
};

// ===================================
// API de Alunos
// ===================================
const AlunosAPI = {
  async listar() {
    return await apiRequest('/alunos');
  },

  async buscar(id) {
    return await apiRequest(`/alunos/${id}`);
  },

  async criar(alunoData) {
    return await apiRequest('/alunos', {
      method: 'POST',
      body: JSON.stringify(alunoData)
    });
  },

  async atualizar(id, alunoData) {
    return await apiRequest(`/alunos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(alunoData)
    });
  },

  async deletar(id) {
    return await apiRequest(`/alunos/${id}`, {
      method: 'DELETE'
    });
  }
};

// ===================================
// API de Professores
// ===================================
const ProfessoresAPI = {
  async listar() {
    return await apiRequest('/professores');
  },

  async buscar(id) {
    return await apiRequest(`/professores/${id}`);
  },

  async buscarTurmas(id) {
    return await apiRequest(`/professores/${id}/turmas`);
  },

  async criar(professorData) {
    return await apiRequest('/professores', {
      method: 'POST',
      body: JSON.stringify(professorData)
    });
  },

  async atualizar(id, professorData) {
    return await apiRequest(`/professores/${id}`, {
      method: 'PUT',
      body: JSON.stringify(professorData)
    });
  },

  async deletar(id) {
    return await apiRequest(`/professores/${id}`, {
      method: 'DELETE'
    });
  }
};

// ===================================
// API de Chamadas
// ===================================
const ChamadasAPI = {
  async registrar(chamadaData) {
    return await apiRequest('/chamadas', {
      method: 'POST',
      body: JSON.stringify(chamadaData)
    });
  },

  async listarPorTurma(turmaId, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return await apiRequest(`/chamadas/turma/${turmaId}${queryString ? '?' + queryString : ''}`);
  },

  async listarPorAluno(alunoId) {
    return await apiRequest(`/chamadas/aluno/${alunoId}`);
  }
};

// ===================================
// API de Notas
// ===================================
const NotasAPI = {
  async lancar(notaData) {
    return await apiRequest('/notas', {
      method: 'POST',
      body: JSON.stringify(notaData)
    });
  },

  async atualizar(id, notaData) {
    return await apiRequest(`/notas/${id}`, {
      method: 'PUT',
      body: JSON.stringify(notaData)
    });
  },

  async deletar(id) {
    return await apiRequest(`/notas/${id}`, {
      method: 'DELETE'
    });
  },

  async listarPorTurma(turmaId, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return await apiRequest(`/notas/turma/${turmaId}${queryString ? '?' + queryString : ''}`);
  },

  async listarPorAluno(alunoId) {
    return await apiRequest(`/notas/aluno/${alunoId}`);
  },

  async listarPorMatricula(matriculaId) {
    return await apiRequest(`/notas/matricula/${matriculaId}`);
  }
};

// ===================================
// Funções Utilitárias
// ===================================
function showMessage(message, type = 'success') {
  // Criar elemento de mensagem
  const messageDiv = document.createElement('div');
  messageDiv.className = `message message-${type}`;
  messageDiv.textContent = message;
  messageDiv.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    background-color: ${type === 'success' ? '#4CAF50' : '#f44336'};
    color: white;
    border-radius: 5px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.3);
    z-index: 10000;
    animation: slideIn 0.3s ease-out;
  `;

  document.body.appendChild(messageDiv);

  // Remover após 3 segundos
  setTimeout(() => {
    messageDiv.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => messageDiv.remove(), 300);
  }, 3000);
}

function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR');
}

function formatDateTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleString('pt-BR');
}

// Adicionar animações CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);
