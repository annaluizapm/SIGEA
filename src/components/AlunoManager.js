import React from 'react';

function AlunoManager() {
  // Dados fictícios
  const alunos = [
    { id: 1, nome: 'Ana', turma: 'Turma A' },
    { id: 2, nome: 'Lucas', turma: 'Turma A' },
    { id: 3, nome: 'Carlos', turma: 'Turma B' },
  ];

  return (
    <div>
      <h3>Gerenciar Alunos</h3>
      <ul>
        {alunos.map(aluno => (
          <li key={aluno.id}>
            {aluno.nome} - Turma: {aluno.turma}
          </li>
        ))}
      </ul>
      {/* Botões de cadastrar, editar, matricular podem ser adicionados */}
    </div>
  );
}

export default AlunoManager;
