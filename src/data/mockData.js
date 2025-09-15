// Dados fictícios para SIGEA
export const turmas = [
  { id: 1, nome: 'Turma A', professores: ['Marcos'], alunos: ['Ana', 'Lucas'] },
  { id: 2, nome: 'Turma B', professores: ['Joana'], alunos: ['Carlos'] },
];

export const professores = [
  { id: 1, nome: 'Marcos', turmas: ['Turma A'] },
  { id: 2, nome: 'Joana', turmas: ['Turma B'] },
];

export const alunos = [
  { id: 1, nome: 'Ana', turma: 'Turma A', notas: [8.5, 9.0], presencas: [true, false] },
  { id: 2, nome: 'Lucas', turma: 'Turma A', notas: [6.0, 7.5], presencas: [false, true] },
  { id: 3, nome: 'Carlos', turma: 'Turma B', notas: [7.0, 8.0], presencas: [true, true] },
];
