import React from 'react';
import Chamada from './Chamada';
import Notas from './Notas';

function TeacherPanel() {
  return (
    <div>
      <h2>Painel do Professor</h2>
      <Chamada />
      <Notas />
    </div>
  );
}

export default TeacherPanel;
