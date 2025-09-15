import React, { useState } from 'react';

function Login({ onLogin }) {
  const [user, setUser] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulação de login
    if (user === 'admin') onLogin('admin');
    else if (user === 'prof') onLogin('teacher');
    else if (user === 'aluno') onLogin('student');
    else alert('Usuário não reconhecido. Use admin, prof ou aluno.');
  };

  return (
    <div className="login-container">
      <h2>Login SIGEA</h2>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Usuário" value={user} onChange={e => setUser(e.target.value)} />
        <input type="password" placeholder="Senha" value={password} onChange={e => setPassword(e.target.value)} />
        <button type="submit">Entrar</button>
      </form>
      <p>Dica: admin, prof ou aluno</p>
    </div>
  );
}

export default Login;
