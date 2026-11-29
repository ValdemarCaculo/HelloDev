/*
  Conquistas — poucas, ligadas a comportamentos de aprendizagem reais.
  `test(stats)` recebe estatísticas derivadas do progresso (ver utils/stats.js).
*/
export const achievements = [
  { id: 'primeira-aula', title: 'Primeira aula', description: 'Concluíste a tua primeira aula.', icon: 'BookOpen', test: (s) => s.lessonsDone >= 1 },
  { id: 'primeiro-verde', title: 'Primeiro teste verde', description: 'Resolveste o primeiro exercício.', icon: 'CircleCheck', test: (s) => s.exercisesSolved >= 1 },
  { id: 'cinco-exercicios', title: 'Mãos no teclado', description: 'Resolveste 5 exercícios.', icon: 'Keyboard', test: (s) => s.exercisesSolved >= 5 },
  { id: 'sem-solucao', title: 'Por conta própria', description: 'Resolveste 3 exercícios sem ver a solução.', icon: 'Shield', test: (s) => s.solvedWithoutSolution >= 3 },
  { id: 'desafio-avancado', title: 'Nível acima', description: 'Resolveste um desafio avançado.', icon: 'Mountain', test: (s) => s.advancedSolved >= 1 },
  { id: 'quiz-perfeito', title: 'Sem falhas', description: 'Acertaste todas as perguntas de um quiz.', icon: 'Target', test: (s) => s.perfectQuizzes >= 1 },
  { id: 'sequencia-3', title: 'Ritmo', description: 'Estudaste 3 dias seguidos.', icon: 'Flame', test: (s) => s.bestStreak >= 3 },
  { id: 'sequencia-7', title: 'Hábito', description: 'Estudaste 7 dias seguidos.', icon: 'CalendarCheck', test: (s) => s.bestStreak >= 7 },
  { id: 'curso-concluido', title: 'Curso concluído', description: 'Terminaste todas as aulas de um curso.', icon: 'GraduationCap', test: (s) => s.coursesCompleted >= 1 },
  { id: 'apontamentos', title: 'Caderno aberto', description: 'Escreveste o primeiro apontamento numa aula.', icon: 'NotebookPen', test: (s) => s.notesCount >= 1 },
  { id: 'xp-500', title: '500 XP', description: 'Acumulaste 500 pontos de experiência.', icon: 'Zap', test: (s) => s.xp >= 500 },
]

export const achievementById = Object.fromEntries(achievements.map((a) => [a.id, a]))
