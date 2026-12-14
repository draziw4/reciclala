import type * as React from 'react';

export interface BotaoProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** primario: a ação da tela (uma por vista). secundario: ação de apoio. contorno: alternativa. texto: cancelar. */
  variante?: 'primario' | 'secundario' | 'contorno' | 'texto';
  /** Durante o envio: troca o rótulo por textoOcupado e bloqueia novo clique. */
  ocupado?: boolean;
  textoOcupado?: string;
}
export declare function Botao(props: BotaoProps): React.ReactElement;

export interface SeloProps { tom?: 'sol' | 'folha' | 'agua' | 'radiante' | 'tinta' | 'papel'; children?: React.ReactNode }
export declare function Selo(props: SeloProps): React.ReactElement;
export interface SeloSituacaoProps { situacao: 'em_conferencia' | 'confirmada' | 'precisa_ajuste' }
export declare function SeloSituacao(props: SeloSituacaoProps): React.ReactElement;

export interface CampoProps { id?: string; rotulo: string; valor?: string; placeholder?: string; ajuda?: string; erro?: string; inputMode?: 'decimal' | 'numeric' | 'text' }
export declare function Campo(props: CampoProps): React.ReactElement;

export interface ProgressoProps { pontos: number; proximo?: { nome: string; pontos: number } }
export declare function Progresso(props: ProgressoProps): React.ReactElement;

export interface MarcoFaseProps { estado: 'concluida' | 'atual' | 'futura'; numero: number; nome: string; pontos: number; onClick?: () => void }
export declare function MarcoFase(props: MarcoFaseProps): React.ReactElement;

export interface ColetaProps { gramas: number; material: string; data: string; situacao: SeloSituacaoProps['situacao'] }
export declare function Coleta(props: ColetaProps): React.ReactElement;

/** Valores em centavos inteiros. */
export interface ResumoCaixaProps { saldo: number; reservado: number }
export declare function ResumoCaixa(props: ResumoCaixaProps): React.ReactElement;

export interface ProjetoProps { nome: string; meta: number; reservado: number; gasto: number }
export declare function Projeto(props: ProjetoProps): React.ReactElement;

export interface CertificadoProps { turma: string; escola: string; conquista: string; gramas: number; data: string; emissor: string; demonstracao?: boolean; medalha?: string }
export declare function Certificado(props: CertificadoProps): React.ReactElement;

/** Valores em pontos inteiros; caixa em centavos. Mostra o saldo de um apelido, nunca um ranking. */
export interface CarteiraProps { apelido: string; saldo: number; pontosTurma: number; caixa?: number }
export declare function Carteira(props: CarteiraProps): React.ReactElement;

/** a_venda: mostra "Comprar e vestir" (ou "Faltam N pts" se o saldo não cobre). comprada: "Vestir". em_uso: "Em uso". podeComprar=false (modo leitura): só "Provar". */
export interface PecaProps { nome: string; preco: number; miniatura: string; situacao?: 'a_venda' | 'comprada' | 'em_uso'; saldo?: number; provando?: boolean; podeComprar?: boolean }
export declare function Peca(props: PecaProps): React.ReactElement;

/** fases > 1 quando uma entrega grande atravessa vários marcos. ultima troca o título por "Trilha concluída!" e mostra "Ver certificado". */
export interface FaseConquistadaProps { numero: number; nome: string; pontos: number; missao?: string; fases?: number; ultima?: boolean; icone?: string }
export declare function FaseConquistada(props: FaseConquistadaProps): React.ReactElement;

/** pendente: o que a pessoa deve conferir antes de tentar de novo. */
export interface FalhaProps { titulo?: string; pendente?: string; mascote?: string }
export declare function Falha(props: FalhaProps): React.ReactElement;

declare global {
  interface Window {
    Reciclala: { Botao: typeof Botao; Selo: typeof Selo; SeloSituacao: typeof SeloSituacao; Campo: typeof Campo; Progresso: typeof Progresso; MarcoFase: typeof MarcoFase; Coleta: typeof Coleta; ResumoCaixa: typeof ResumoCaixa; Projeto: typeof Projeto; Certificado: typeof Certificado; Carteira: typeof Carteira; Peca: typeof Peca; FaseConquistada: typeof FaseConquistada; Falha: typeof Falha };
  }
}
