import React from 'react';
import TurmaManager from './TurmaManager';
import ProfessorManager from './ProfessorManager';
import AlunoManager from './AlunoManager';

function AdminPanel() {
  return (
    <div>
      <h2>Painel do Administrador</h2>
      <TurmaManager />
      <ProfessorManager />
      <AlunoManager />
    </div>
  );
}

export default AdminPanel;
