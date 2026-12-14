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

declare global {
  interface Window {
    Reciclala: { Botao: typeof Botao; Selo: typeof Selo; SeloSituacao: typeof SeloSituacao; Campo: typeof Campo; Progresso: typeof Progresso; MarcoFase: typeof MarcoFase; Coleta: typeof Coleta; ResumoCaixa: typeof ResumoCaixa; Projeto: typeof Projeto; Certificado: typeof Certificado };
  }
}
