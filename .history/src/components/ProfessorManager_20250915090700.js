import React from 'react';

function ProfessorManager() {
  // Dados fictícios
  const professores = [
    { id: 1, nome: 'Marcos', turmas: ['Turma A'] },
    { id: 2, nome: 'Joana', turmas: ['Turma B'] },
  ];

  return (
    <div>
      <h3>Gerenciar Professores</h3>
      <ul>
        {professores.map(prof => (
          <li key={prof.id}>
            {prof.nome} - Turmas: {prof.turmas.join(', ')}
          </li>
        ))}
      </ul>
      {/* Botões de cadastrar, editar, associar podem ser adicionados */}
    </div>
  );
}

export default ProfessorManager;
