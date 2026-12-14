/** Portado de ../movimento/atlas.js do kit v3: 87 quadros de 256 px em 11 linhas × 8 colunas. */
export type Clipe = 'repouso' | 'marcha' | 'corrida' | 'salto' | 'pouso' | 'conquista' | 'equipar';

export const ATLAS = {
  tamanho: 256,
  colunas: 8,
  linhas: 11,
  pivo: [0.5, 0.895] as const,
  clipes: {
    repouso: { inicio: 0, quadros: 12, segundos: 1.6, loop: true },
    marcha: { inicio: 12, quadros: 12, segundos: 0.88, loop: true },
    corrida: { inicio: 24, quadros: 12, segundos: 0.6, loop: true },
    salto: { inicio: 36, quadros: 15, segundos: 0.78, loop: false },
    pouso: { inicio: 51, quadros: 6, segundos: 0.24, loop: false },
    conquista: { inicio: 57, quadros: 18, segundos: 1.0, loop: false },
    equipar: { inicio: 75, quadros: 12, segundos: 0.72, loop: false },
  } satisfies Record<Clipe, { inicio: number; quadros: number; segundos: number; loop: boolean }>,
  camada: (id: string) => `movimento/${id}.webp`,
};
