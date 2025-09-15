import React from 'react';

function HistoricoAluno() {
  // Dados fictícios
  const presencas = [
    { dia: '01/09', presente: true },
    { dia: '02/09', presente: false },
  ];
  const notas = [8.5, 9.0];

  return (
    <div>
      <h3>Histórico de Presenças</h3>
      <ul>
        {presencas.map((p, i) => (
          <li key={i}>{p.dia}: {p.presente ? 'Presente' : 'Falta'}</li>
        ))}
      </ul>
      <h3>Notas</h3>
      <ul>
        {notas.map((nota, i) => (
          <li key={i}>Nota {i+1}: {nota}</li>
        ))}
      </ul>
      <strong>Média Final: {((notas.reduce((a,b)=>a+b,0))/notas.length).toFixed(2)}</strong>
    </div>
  );
}

export default HistoricoAluno;
