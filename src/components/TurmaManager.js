import React from 'react';

function TurmaManager() {
  // Dados fictícios
  const turmas = [
    { id: 1, nome: 'Turma A', professores: ['Marcos'], alunos: ['Ana', 'Lucas'] },
    { id: 2, nome: 'Turma B', professores: ['Joana'], alunos: ['Carlos'] },
  ];

  return (
    <div>
      <h3>Gerenciar Turmas</h3>
      <ul>
        {turmas.map(turma => (
          <li key={turma.id}>
            {turma.nome} - Professores: {turma.professores.join(', ')} - Alunos: {turma.alunos.join(', ')}
          </li>
        ))}
      </ul>
      {/* Botões de criar, editar, excluir podem ser adicionados */}
    </div>
  );
}

export default TurmaManager;
