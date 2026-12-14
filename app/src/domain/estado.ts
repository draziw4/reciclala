import { CAMPANHA, type Campanha } from './campanha';
import { ALUNOS_DEMO, PECAS, peca, SLOTS, type Slot, type Visual } from './catalogo';
import { fase, formatarReais, pontos } from './regras';

export const MATERIAIS = ['Papel e papelão', 'Plástico', 'Metal / latinhas', 'Vidro', 'Misto seco'] as const;
export type Material = (typeof MATERIAIS)[number];

export type Situacao = 'em_conferencia' | 'confirmada' | 'precisa_ajuste';

export const ROTULO_SITUACAO: Record<Situacao, string> = {
  em_conferencia: 'Em conferência',
  confirmada: 'Confirmada',
  precisa_ajuste: 'Precisa de ajuste',
};

export interface Coleta {
  id: string;
  material: Material;
  gramas: number;
  data: string; // AAAA-MM-DD
  situacao: Situacao;
  registradaEm: string;
  observacao?: string;
  /** perfil que recebe os pontos individuais desta entrega (coletas antigas podem não ter) */
  aluno?: string;
}

export interface Aluno {
  id: string;
  nome: string;
}

/** Carteira do perfil: preço pago por peça (uma única vez) e o que está vestido. */
export interface ContaAluno {
  compras: Record<string, number>;
  equipado: Visual;
}

export interface Projeto {
  id: string;
  nome: string;
  metaCentavos: number;
}

/** Venda = entrada de dinheiro. Reserva = destinação interna (não altera saldo). Pagamento = saída. */
export type Lancamento =
  | { id: string; tipo: 'venda'; centavos: number; data: string; descricao: string }
  | { id: string; tipo: 'reserva'; centavos: number; data: string; projetoId: string } // negativo = liberação
  | { id: string; tipo: 'pagamento'; centavos: number; data: string; descricao: string; projetoId?: string; daReserva: number };

export interface Certificado {
  id: string;
  turma: string;
  escola: string;
  campanhaId: string;
  campanhaNome: string;
  marco: number;
  marcoNome: string;
  gramas: number;
  pontos: number;
  emitidoEm: string;
  emissor: string;
  demonstracao: boolean;
}

export interface Turma {
  nome: string;
  escola: string;
  emissor: string;
  cidade?: string;
  uf?: string;
  /** contato institucional do professor responsável (fica só neste navegador na demo) */
  contato?: string;
  cadastradaEm?: string;
}

export interface Cadastro {
  turma: string;
  escola: string;
  cidade: string;
  uf: string;
  responsavel: string; // função ou nome de quem emite o certificado, ex.: “Coordenação pedagógica”
  contato: string;
  projeto?: { nome: string; metaCentavos: number };
}

/** Valida o cadastro; devolve um erro por campo. */
export function validarCadastro(c: Partial<Cadastro>): Partial<Record<keyof Cadastro | 'projetoMeta', string>> {
  const e: Partial<Record<keyof Cadastro | 'projetoMeta', string>> = {};
  if (!c.escola?.trim() || c.escola.trim().length < 3) e.escola = 'Informe o nome da escola.';
  if (!c.cidade?.trim()) e.cidade = 'Informe a cidade.';
  if (!c.uf || !/^[A-Z]{2}$/.test(c.uf)) e.uf = 'Escolha a UF.';
  if (!c.turma?.trim()) e.turma = 'Informe a turma, por exemplo “Turma 3º A”.';
  if (!c.responsavel?.trim()) e.responsavel = 'Informe quem acompanha a turma, por exemplo “Coordenação pedagógica”.';
  if (!c.contato?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.contato.trim())) e.contato = 'Informe um e-mail institucional válido.';
  if (c.projeto && (!Number.isSafeInteger(c.projeto.metaCentavos) || c.projeto.metaCentavos <= 0)) e.projetoMeta = 'Informe a meta em reais.';
  return e;
}

export interface Estado {
  versao: 2;
  taxa: number; // pontos por kg
  turma: Turma;
  coletas: Coleta[];
  projetos: Projeto[];
  lancamentos: Lancamento[];
  certificados: Certificado[];
  faseCelebrada: number; // último marco cuja chegada já foi celebrada no mapa
  alunos: Aluno[];
  contas: Record<string, ContaAluno>;
  /** preços vigentes do guarda-roupa, em pontos inteiros (parâmetro da campanha) */
  precos: Record<string, number>;
  /** perfil escolhido no provador; é o Lá que aparece no mapa */
  perfil: string;
}

const contaVazia = (): ContaAluno => ({ compras: {}, equipado: {} });
const precosIniciais = () => Object.fromEntries(PECAS.map(p => [p.id, p.preco]));

/** Converte um estado salvo da versão 1 (sem carteiras) para a versão 2. */
export function migrar(salvo: unknown): Estado | null {
  const e = salvo as Partial<Estado> & { versao?: number } | null;
  if (!e || typeof e !== 'object') return null;
  if (e.versao === 2) return e as Estado;
  if (e.versao !== 1) return null;
  const base = estadoInicial();
  return { ...(e as unknown as Estado), versao: 2, alunos: base.alunos, contas: base.contas, precos: base.precos, perfil: base.perfil };
}

export function estadoInicial(campanha: Campanha = CAMPANHA): Estado {
  return {
    versao: 2,
    taxa: campanha.pointsPerKg,
    turma: { nome: 'Turma 2º B', escola: 'Escola Exemplo', emissor: 'Coordenação da Escola Exemplo' },
    coletas: [],
    projetos: [{ id: 'camisas', nome: 'Camisas do interclasse', metaCentavos: 36000 }],
    lancamentos: [],
    certificados: [],
    faseCelebrada: 0,
    alunos: ALUNOS_DEMO.map(a => ({ ...a })),
    contas: Object.fromEntries(ALUNOS_DEMO.map(a => [a.id, contaVazia()])),
    precos: precosIniciais(),
    perfil: ALUNOS_DEMO[0].id,
  };
}

export type Acao =
  | { tipo: 'registrar_coleta'; id: string; material: Material; gramas: number; data: string; agora: string; aluno: string }
  | { tipo: 'conferir'; id: string; resultado: 'confirmada' | 'precisa_ajuste'; observacao?: string; agora: string }
  | { tipo: 'corrigir_coleta'; id: string; material: Material; gramas: number; data: string }
  | { tipo: 'definir_taxa'; taxa: number }
  | { tipo: 'marcar_celebrada'; fase: number }
  | { tipo: 'registrar_venda'; id: string; centavos: number; data: string; descricao: string }
  | { tipo: 'criar_projeto'; id: string; nome: string; metaCentavos: number }
  | { tipo: 'reservar'; id: string; projetoId: string; centavos: number; data: string }
  | { tipo: 'liberar_reserva'; id: string; projetoId: string; centavos: number; data: string }
  | { tipo: 'pagar'; id: string; centavos: number; data: string; descricao: string; projetoId?: string }
  | { tipo: 'cadastrar_turma'; cadastro: Cadastro; agora: string }
  | { tipo: 'comprar'; aluno: string; item: string }
  | { tipo: 'vestir'; aluno: string; item: string }
  | { tipo: 'retirar'; aluno: string; slot: Slot }
  | { tipo: 'selecionar_perfil'; aluno: string }
  | { tipo: 'definir_preco'; item: string; preco: number }
  | { tipo: 'sincronizar_alunos'; alunos: Aluno[] }
  | { tipo: 'reiniciar' }
  | { tipo: 'substituir'; estado: Estado };

/* ---------- Seletores ---------- */

export const gramasConfirmadas = (e: Estado) =>
  e.coletas.reduce((t, c) => (c.situacao === 'confirmada' ? t + c.gramas : t), 0);

export const gramasPendentes = (e: Estado) =>
  e.coletas.reduce((t, c) => (c.situacao === 'em_conferencia' ? t + c.gramas : t), 0);

export const pontosAtuais = (e: Estado) => pontos(gramasConfirmadas(e), e.taxa);

export const faseAtual = (e: Estado, c: Campanha = CAMPANHA) => fase(pontosAtuais(e), c.stages);

/** Gramas confirmadas atribuídas ao perfil. */
export const gramasDoAluno = (e: Estado, aluno: string) =>
  e.coletas.reduce((t, c) => (c.situacao === 'confirmada' && c.aluno === aluno ? t + c.gramas : t), 0);

/** Pontos ganhos pelo perfil: soma as frações antes de arredondar. */
export const pontosDoAluno = (e: Estado, aluno: string) => pontos(gramasDoAluno(e, aluno), e.taxa);

/** Saldo individual = pontos ganhos − preços pagos pelas peças adquiridas. Não mexe nos pontos da turma. */
export function saldoDoAluno(e: Estado, aluno: string): number {
  const conta = e.contas[aluno];
  const gasto = conta ? Object.values(conta.compras).reduce((a, b) => a + b, 0) : 0;
  return pontosDoAluno(e, aluno) - gasto;
}

export const precoDe = (e: Estado, item: string) => e.precos[item] ?? peca(item)?.preco ?? 0;
export const nomeDoAluno = (e: Estado, aluno?: string) => e.alunos.find(a => a.id === aluno)?.nome;
export const visualDoPerfil = (e: Estado, aluno = e.perfil): Visual => e.contas[aluno]?.equipado ?? {};

export interface Caixa {
  saldo: number;
  reservadoTotal: number;
  livre: number;
  reservado: Record<string, number>;
  gasto: Record<string, number>;
  entradas: number;
  saidas: number;
}

export function caixa(e: Estado): Caixa {
  let saldo = 0, entradas = 0, saidas = 0;
  const reservado: Record<string, number> = {};
  const gasto: Record<string, number> = {};
  for (const l of e.lancamentos) {
    if (l.tipo === 'venda') {
      saldo += l.centavos;
      entradas += l.centavos;
    } else if (l.tipo === 'reserva') {
      reservado[l.projetoId] = (reservado[l.projetoId] ?? 0) + l.centavos;
    } else {
      saldo -= l.centavos;
      saidas += l.centavos;
      if (l.projetoId) {
        gasto[l.projetoId] = (gasto[l.projetoId] ?? 0) + l.centavos;
        reservado[l.projetoId] = (reservado[l.projetoId] ?? 0) - l.daReserva;
      }
    }
  }
  const reservadoTotal = Object.values(reservado).reduce((a, b) => a + b, 0);
  return { saldo, reservadoTotal, livre: saldo - reservadoTotal, reservado, gasto, entradas, saidas };
}

export function situacaoProjeto(e: Estado, p: Projeto, cx: Caixa = caixa(e)) {
  const reservado = cx.reservado[p.id] ?? 0;
  const gasto = cx.gasto[p.id] ?? 0;
  return { reservado, gasto, falta: Math.max(0, p.metaCentavos - reservado - gasto) };
}

/* ---------- Transições ---------- */

export interface Resultado {
  estado: Estado;
  erro?: string;
}

const falha = (estado: Estado, erro: string): Resultado => ({ estado, erro });

function emitirCertificadoSeConcluiu(e: Estado, agora: string, c: Campanha = CAMPANHA): Estado {
  const ultimo = c.stages.length - 1;
  if (faseAtual(e, c) < ultimo) return e;
  if (e.certificados.some(x => x.campanhaId === c.id && x.marco === ultimo)) return e;
  const cert: Certificado = {
    id: `${c.id}-${ultimo}`,
    turma: e.turma.nome,
    escola: e.turma.escola,
    campanhaId: c.id,
    campanhaNome: c.nome,
    marco: ultimo,
    marcoNome: c.stages[ultimo].name,
    gramas: gramasConfirmadas(e),
    pontos: pontosAtuais(e),
    emitidoEm: agora,
    emissor: e.turma.emissor,
    demonstracao: c.demo,
  };
  return { ...e, certificados: [...e.certificados, cert] };
}

export function aplicar(e: Estado, a: Acao): Resultado {
  switch (a.tipo) {
    case 'registrar_coleta': {
      if (!Number.isSafeInteger(a.gramas) || a.gramas <= 0) return falha(e, 'Informe um peso positivo em kg.');
      if (!e.alunos.some(x => x.id === a.aluno)) return falha(e, 'Escolha quem fez a entrega.');
      if (!Number.isSafeInteger((gramasConfirmadas(e) + gramasPendentes(e) + a.gramas) * e.taxa))
        return falha(e, 'Peso alto demais para esta campanha.');
      if (e.coletas.some(c => c.id === a.id)) return { estado: e }; // reenvio do mesmo registro
      const nova: Coleta = { id: a.id, material: a.material, gramas: a.gramas, data: a.data, situacao: 'em_conferencia', registradaEm: a.agora, aluno: a.aluno };
      return { estado: { ...e, coletas: [...e.coletas, nova] } };
    }
    case 'conferir': {
      const alvo = e.coletas.find(c => c.id === a.id);
      if (!alvo) return falha(e, 'Coleta não encontrada.');
      // Idempotente: só uma coleta em conferência pode mudar de situação.
      if (alvo.situacao !== 'em_conferencia') return { estado: e };
      const coletas = e.coletas.map(c =>
        c.id === a.id ? { ...c, situacao: a.resultado, observacao: a.resultado === 'precisa_ajuste' ? a.observacao : undefined } : c,
      );
      const proximo = { ...e, coletas };
      return { estado: a.resultado === 'confirmada' ? emitirCertificadoSeConcluiu(proximo, a.agora) : proximo };
    }
    case 'corrigir_coleta': {
      const alvo = e.coletas.find(c => c.id === a.id);
      if (!alvo || alvo.situacao !== 'precisa_ajuste') return falha(e, 'Só é possível corrigir uma coleta que precisa de ajuste.');
      if (!Number.isSafeInteger(a.gramas) || a.gramas <= 0) return falha(e, 'Informe um peso positivo em kg.');
      return {
        estado: {
          ...e,
          coletas: e.coletas.map(c =>
            c.id === a.id ? { ...c, material: a.material, gramas: a.gramas, data: a.data, situacao: 'em_conferencia', observacao: undefined } : c,
          ),
        },
      };
    }
    case 'definir_taxa': {
      if (!Number.isInteger(a.taxa) || a.taxa < 1 || a.taxa > 1000) return falha(e, 'Use um número inteiro de 1 a 1000 pontos por kg.');
      const proximo = { ...e, taxa: a.taxa };
      return { estado: { ...proximo, faseCelebrada: Math.min(proximo.faseCelebrada, faseAtual(proximo)) } };
    }
    case 'marcar_celebrada':
      return { estado: { ...e, faseCelebrada: Math.min(a.fase, faseAtual(e)) } };
    case 'registrar_venda': {
      if (!Number.isSafeInteger(a.centavos) || a.centavos <= 0) return falha(e, 'Informe o valor efetivamente recebido.');
      if (!a.descricao.trim()) return falha(e, 'Descreva a venda, por exemplo “Venda de latinhas”.');
      if (e.lancamentos.some(l => l.id === a.id)) return { estado: e };
      return { estado: { ...e, lancamentos: [...e.lancamentos, { id: a.id, tipo: 'venda', centavos: a.centavos, data: a.data, descricao: a.descricao.trim() }] } };
    }
    case 'criar_projeto': {
      if (!a.nome.trim()) return falha(e, 'Dê um nome ao projeto.');
      if (!Number.isSafeInteger(a.metaCentavos) || a.metaCentavos <= 0) return falha(e, 'Informe a meta em reais.');
      return { estado: { ...e, projetos: [...e.projetos, { id: a.id, nome: a.nome.trim(), metaCentavos: a.metaCentavos }] } };
    }
    case 'reservar': {
      const cx = caixa(e);
      if (!e.projetos.some(p => p.id === a.projetoId)) return falha(e, 'Escolha um projeto.');
      if (a.centavos <= 0) return falha(e, 'Informe um valor positivo.');
      if (a.centavos > cx.livre) return falha(e, `O saldo livre é ${formatarReais(cx.livre)}. Reserve até esse valor.`);
      return { estado: { ...e, lancamentos: [...e.lancamentos, { id: a.id, tipo: 'reserva', centavos: a.centavos, data: a.data, projetoId: a.projetoId }] } };
    }
    case 'liberar_reserva': {
      const reservado = caixa(e).reservado[a.projetoId] ?? 0;
      if (a.centavos <= 0 || a.centavos > reservado) return falha(e, `Este projeto tem ${formatarReais(reservado)} reservados.`);
      return { estado: { ...e, lancamentos: [...e.lancamentos, { id: a.id, tipo: 'reserva', centavos: -a.centavos, data: a.data, projetoId: a.projetoId }] } };
    }
    case 'pagar': {
      const cx = caixa(e);
      if (!Number.isSafeInteger(a.centavos) || a.centavos <= 0) return falha(e, 'Informe o valor pago.');
      if (!a.descricao.trim()) return falha(e, 'Descreva o pagamento.');
      if (a.projetoId && !e.projetos.some(p => p.id === a.projetoId)) return falha(e, 'Projeto não encontrado.');
      const daReserva = a.projetoId ? Math.min(a.centavos, cx.reservado[a.projetoId] ?? 0) : 0;
      if (a.centavos - daReserva > cx.livre)
        return falha(e, `Faltam ${formatarReais(a.centavos - daReserva - cx.livre)} no caixa para este pagamento.`);
      return {
        estado: {
          ...e,
          lancamentos: [...e.lancamentos, { id: a.id, tipo: 'pagamento', centavos: a.centavos, data: a.data, descricao: a.descricao.trim(), projetoId: a.projetoId, daReserva }],
        },
      };
    }
    case 'cadastrar_turma': {
      const erros = validarCadastro(a.cadastro);
      const primeiro = Object.values(erros)[0];
      if (primeiro) return falha(e, primeiro);
      const c = a.cadastro;
      const nome = /^turma\b/i.test(c.turma.trim()) ? c.turma.trim() : `Turma ${c.turma.trim()}`;
      const base = estadoInicial();
      return {
        estado: {
          ...base,
          taxa: e.taxa,
          precos: e.precos,
          alunos: e.alunos,
          contas: Object.fromEntries(e.alunos.map(aluno => [aluno.id, contaVazia()])),
          turma: { nome, escola: c.escola.trim(), emissor: c.responsavel.trim(), cidade: c.cidade.trim(), uf: c.uf, contato: c.contato.trim(), cadastradaEm: a.agora },
          projetos: c.projeto ? [{ id: 'projeto-1', nome: c.projeto.nome.trim() || 'Projeto da turma', metaCentavos: c.projeto.metaCentavos }] : base.projetos,
        },
      };
    }
    case 'comprar':
    case 'vestir': {
      const conta = e.contas[a.aluno];
      if (!conta) return falha(e, 'Escolha um perfil desta turma.');
      const p = peca(a.item);
      if (!p) return falha(e, 'Peça desconhecida.');
      const tem = Object.hasOwn(conta.compras, p.id);
      let compras = conta.compras;
      if (a.tipo === 'vestir' && !tem) return falha(e, 'Adquira a peça antes de vestir.');
      if (a.tipo === 'comprar' && !tem) {
        const preco = precoDe(e, p.id);
        const saldo = saldoDoAluno(e, a.aluno);
        if (saldo < preco) return falha(e, `Saldo individual insuficiente: faltam ${preco - saldo} pts.`);
        compras = { ...compras, [p.id]: preco }; // debita uma única vez, pelo preço do momento
      }
      if (conta.equipado[p.slot] === p.id && compras === conta.compras) return { estado: e };
      return { estado: { ...e, contas: { ...e.contas, [a.aluno]: { compras, equipado: { ...conta.equipado, [p.slot]: p.id } } } } };
    }
    case 'retirar': {
      const conta = e.contas[a.aluno];
      if (!conta) return falha(e, 'Escolha um perfil desta turma.');
      if (!Object.hasOwn(SLOTS, a.slot)) return falha(e, 'Categoria desconhecida.');
      if (!conta.equipado[a.slot]) return { estado: e };
      const equipado = { ...conta.equipado };
      delete equipado[a.slot];
      return { estado: { ...e, contas: { ...e.contas, [a.aluno]: { ...conta, equipado } } } };
    }
    case 'selecionar_perfil':
      if (!e.contas[a.aluno]) return falha(e, 'Perfil desconhecido.');
      return { estado: e.perfil === a.aluno ? e : { ...e, perfil: a.aluno } };
    case 'definir_preco': {
      if (!peca(a.item)) return falha(e, 'Peça desconhecida.');
      if (!Number.isInteger(a.preco) || a.preco < 1 || a.preco > 100000) return falha(e, 'Use um número inteiro de pontos, de 1 a 100.000.');
      return { estado: { ...e, precos: { ...e.precos, [a.item]: a.preco } } };
    }
    case 'sincronizar_alunos': {
      const existentes = new Set(e.alunos.map(aluno => aluno.id));
      const novos = a.alunos.filter(aluno => {
        if (existentes.has(aluno.id)) return false;
        existentes.add(aluno.id);
        return true;
      });
      if (!novos.length) return { estado: e };
      return { estado: { ...e, alunos: [...e.alunos, ...novos],
        contas: { ...e.contas, ...Object.fromEntries(novos.map(aluno => [aluno.id, contaVazia()])) } } };
    }
    case 'reiniciar':
      return { estado: { ...estadoInicial(), alunos: e.alunos,
        contas: Object.fromEntries(e.alunos.map(aluno => [aluno.id, contaVazia()])) } };
    case 'substituir':
      return { estado: a.estado };
  }
}

export const reducer = (e: Estado, a: Acao) => aplicar(e, a).estado;
