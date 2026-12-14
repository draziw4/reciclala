/**
 * Configuração da campanha piloto, portada de ../campanha.js do kit.
 * Coordenadas dos mapas: percentuais (0–100) a partir do canto superior esquerdo.
 * A taxa de pontos (pointsPerKg) é o valor inicial; o representante pode ajustá-la na demonstração.
 */
export type Ponto = [number, number];

export interface Fase {
  name: string;
  points: number;
  mission: string;
}

export interface Mapa {
  image: string;
  aspect: [number, number];
  paths: Ponto[][];
}

export interface Campanha {
  id: string;
  nome: string;
  demo: boolean;
  pointsPerKg: number;
  stages: Fase[];
  maps: { celular: Mapa; desktop: Mapa };
}

export const CAMPANHA: Campanha = {
  id: 'piloto-2026',
  nome: 'Campanha piloto de reciclagem 2026',
  demo: true,
  pointsPerKg: 10,
  stages: [
    { name: 'Portão da escola', points: 0, mission: 'Combine com a turma onde cada material será separado.' },
    { name: 'Estação de coleta', points: 50, mission: 'Descubra quais materiais o ponto de coleta da escola recebe.' },
    { name: 'Horta da turma', points: 100, mission: 'Quais resíduos da merenda podem virar composto?' },
    { name: 'Oficina solar', points: 200, mission: 'Confira o valor recebido pela venda e registre a entrada no caixa.' },
    { name: 'Quadra do interclasse', points: 350, mission: 'Compare dois orçamentos para as camisas. Quanto falta para a meta?' },
    { name: 'Mirante da conquista', points: 500, mission: 'Apresente o extrato e o que a turma conseguiu realizar.' },
  ],
  maps: {
    celular: {
      image: 'mapa/ilha-celular.webp',
      aspect: [1024, 1536],
      paths: [
        [[28, 86], [32, 84], [38, 81.5], [44, 79.5], [54, 78.1], [65, 77.5], [73, 76.2], [78, 74.5]],
        [[78, 74.5], [82, 72], [83.6, 69], [82.6, 66], [79.5, 63], [74, 60.5], [67, 58.5], [61, 57.5]],
        [[61, 57.5], [54, 56.5], [47, 55], [41.5, 53.3], [39, 51.3], [36, 49], [34, 47.5], [44, 47.1], [53, 45.4]],
        [[53, 45.4], [59, 44], [61, 42], [60.5, 40.2], [56, 38.2], [53.5, 36], [52.3, 34], [52.8, 31.5], [51, 29.4]],
        [[51, 29.4], [47.5, 28], [42, 26.8], [37, 25.5], [34.4, 24.4], [33.5, 22.5], [35, 20.7], [37.2, 19.2], [36, 17.4]],
      ],
    },
    desktop: {
      image: 'mapa/ilha-desktop.webp',
      aspect: [1536, 1024],
      paths: [
        [[21, 81.7], [27, 83], [38, 84], [47, 82.7], [52, 81.5]],
        [[52, 81.5], [57, 80.2], [61.2, 77], [61, 73], [62.5, 70], [67.5, 66.5], [70.4, 63.8]],
        [[70.4, 63.8], [72.5, 60.7], [73, 58.5], [71, 55.3], [67.7, 52.4], [63, 48.2], [59.3, 46.8], [57.5, 44.3], [57.7, 41.2]],
        [[57.7, 41.2], [59, 37.8], [58, 35.5], [54.8, 33.5], [50.8, 32.5], [45, 32.5], [40, 32]],
        [[40, 32], [36.7, 30.4], [35.7, 28.2], [36.4, 25.4], [34, 23.7], [29, 22.7], [23, 21], [20.8, 18.9], [20.7, 16.7], [21.3, 14]],
      ],
    },
  },
};

/** Posição do marco i no mapa: início do primeiro trecho ou fim do trecho anterior. */
export function ancora(mapa: Mapa, i: number): Ponto {
  return i ? mapa.paths[i - 1][mapa.paths[i - 1].length - 1] : mapa.paths[0][0];
}
