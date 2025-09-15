import React from 'react';

function Chamada() {
  // Dados fictícios
  const alunos = [
    { id: 1, nome: 'Ana', presente: true },
    { id: 2, nome: 'Lucas', presente: false },
  ];

  return (
    <div>
      <h3>Chamada do Dia</h3>
      <ul>
        {alunos.map(aluno => (
          <li key={aluno.id}>
            {aluno.nome} - {aluno.presente ? 'Presente' : 'Falta'}
          </li>
        ))}
      </ul>
      {/* Botões para lançar presença/falta podem ser adicionados */}
    </div>
  );
}

export default Chamada;
