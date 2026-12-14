/**
 * Guarda-roupa do Lá, portado de ../armario/catalogo.js do kit v3.
 * Os IDs são os mesmos das camadas em movimento/*.webp e dos nós do GLB (extras.cosmetico).
 * O preço aqui é o valor inicial da campanha; o estado guarda os preços vigentes.
 */
export type Slot = 'roupa' | 'acessorio' | 'calcado';

export const SLOTS: Record<Slot, string> = { roupa: 'Roupas', acessorio: 'Acessórios', calcado: 'Tênis' };
export const ORDEM_SLOTS: Slot[] = ['roupa', 'acessorio', 'calcado'];

export interface Peca {
  id: string;
  nome: string;
  slot: Slot;
  preco: number; // pontos inteiros
}

export const PECAS: Peca[] = [
  { id: 'jaqueta-folha', nome: 'Jaqueta Folha', slot: 'roupa', preco: 45 },
  { id: 'regata-quadra', nome: 'Regata Quadra', slot: 'roupa', preco: 25 },
  { id: 'fone-uva', nome: 'Fone Uva', slot: 'acessorio', preco: 35 },
  { id: 'oculos-sol', nome: 'Óculos Sol', slot: 'acessorio', preco: 20 },
  { id: 'tenis-sol', nome: 'Cano alto Mel', slot: 'calcado', preco: 30 },
  { id: 'tenis-menta', nome: 'Tênis Menta', slot: 'calcado', preco: 25 },
];

export const peca = (id: string) => PECAS.find(p => p.id === id);

/** Perfis fictícios da demonstração. Nada de dados pessoais reais. */
export const ALUNOS_DEMO = [
  { id: 'bia', nome: 'Bia' },
  { id: 'caio', nome: 'Caio' },
];

export type Visual = Partial<Record<Slot, string>>;
