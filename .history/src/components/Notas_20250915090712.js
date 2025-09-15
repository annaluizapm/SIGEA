import React from 'react';

function Notas() {
  // Dados fictícios
  const alunos = [
    { id: 1, nome: 'Ana', nota1: 8.5, nota2: 9.0 },
    { id: 2, nome: 'Lucas', nota1: 6.0, nota2: 7.5 },
  ];

  return (
    <div>
      <h3>Lançar/Editar Notas</h3>
      <ul>
        {alunos.map(aluno => (
          <li key={aluno.id}>
            {aluno.nome} - Nota 1: {aluno.nota1} | Nota 2: {aluno.nota2} | Média: {((aluno.nota1 + aluno.nota2)/2).toFixed(2)}
          </li>
        ))}
      </ul>
      {/* Botões para editar notas podem ser adicionados */}
    </div>
  );
}

export default Notas;
