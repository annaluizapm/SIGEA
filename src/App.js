import React from 'react';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import TeacherPanel from './components/TeacherPanel';
import StudentPanel from './components/StudentPanel';
import './styles/fonts.css';
import './styles/theme.js';

function App() {
  // Simulação de autenticação e perfil
  const [profile, setProfile] = React.useState('login'); // login | admin | teacher | student

  const handleLogin = (userType) => {
    setProfile(userType);
  };

  return (
    <div>
      {profile === 'login' && <Login onLogin={handleLogin} />}
      {profile === 'admin' && <AdminPanel />}
      {profile === 'teacher' && <TeacherPanel />}
      {profile === 'student' && <StudentPanel />}
    </div>
  );
}

export default App;
