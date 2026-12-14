import type { Acao } from './estado';

export type Papel = 'aluno' | 'representante' | 'professor';
export interface Sessao { id: string; nome: string; papel: Papel; alunoId?: string }
/** Rótulos neutros: o papel não presume o gênero de quem entrou. */
export const PAPEIS: Record<Papel, string> = { aluno: 'Estudante', representante: 'Representante', professor: 'Docente' };

export function permite(conta: Sessao | null, acao: Acao): boolean {
  switch (acao.tipo) {
    case 'comprar': case 'vestir': case 'retirar':
      return Boolean(conta?.alunoId && conta.alunoId === acao.aluno);
    case 'conferir':
      return conta?.papel === 'professor';
    case 'registrar_coleta': case 'corrigir_coleta': case 'definir_taxa':
    case 'registrar_venda': case 'criar_projeto': case 'reservar': case 'liberar_reserva':
    case 'pagar': case 'definir_preco': case 'reiniciar':
      return conta?.papel === 'representante';
    case 'marcar_celebrada': case 'cadastrar_turma':
      return true; // etapas públicas da demonstração local
    default:
      return false;
  }
}
