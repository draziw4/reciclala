import type { Fase } from './campanha';

/** Converte texto em kg (vírgula ou ponto decimal, até 3 casas) para gramas inteiras. */
export function parseGramas(texto: string): number | null {
  const limpo = texto.trim().replace(/\s*kg$/i, '');
  const m = /^(\d{1,9})(?:[.,](\d{1,3}))?$/.exec(limpo);
  if (!m) return null;
  const valor = Number(m[1]) * 1000 + Number((m[2] ?? '').padEnd(3, '0'));
  return Number.isSafeInteger(valor) && valor > 0 ? valor : null;
}

/** pontos = piso(gramas confirmadas acumuladas × taxa / 1000) */
export function pontos(gramas: number, taxaPorKg: number): number {
  return Math.floor((gramas * taxaPorKg) / 1000);
}

/** Índice da fase alcançada com a pontuação informada. */
export function fase(pts: number, fases: Fase[]): number {
  return fases.reduce((indice, f, i) => (pts >= f.points ? i : indice), 0);
}

export const LIMITE_CENTAVOS = 100_000_000_00; // R$ 100 milhões por lançamento

/** Converte texto em reais (pt-BR) para centavos inteiros. Aceita "80", "80,5", "1.234,56" e "R$ 80,00". */
export function parseCentavos(texto: string): number | null {
  const limpo = texto.trim().replace(/^R\$\s*/i, '').replace(/\s/g, '');
  let m = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/.exec(limpo);
  let inteiro: string, frac: string;
  if (m) {
    inteiro = m[1].replace(/\./g, '');
    frac = m[2] ?? '';
  } else {
    m = /^(\d+)\.(\d{1,2})$/.exec(limpo);
    if (!m) return null;
    inteiro = m[1];
    frac = m[2];
  }
  const valor = Number(inteiro) * 100 + Number(frac.padEnd(2, '0'));
  return Number.isSafeInteger(valor) && valor > 0 && valor <= LIMITE_CENTAVOS ? valor : null;
}

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
export const formatarReais = (centavos: number) => brl.format(centavos / 100).replace(/ /g, ' ');

export const formatarKg = (gramas: number) =>
  (gramas / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 }) + ' kg';

export const formatarPontos = (n: number) => n.toLocaleString('pt-BR') + (n === 1 ? ' ponto' : ' pontos');

export function formatarData(iso: string): string {
  const [a, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(a, m - 1, d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatarDataExtensa(iso: string): string {
  const [a, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(a, m - 1, d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function hojeISO(agora = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${agora.getFullYear()}-${p(agora.getMonth() + 1)}-${p(agora.getDate())}`;
}
