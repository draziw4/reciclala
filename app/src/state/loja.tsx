import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { aplicar, estadoInicial, migrar, reducer, visualDoPerfil, type Acao, type Aluno, type Estado } from '../domain/estado';
import { permite, type Sessao } from '../domain/permissoes';
import type { Visual } from '../domain/catalogo';
import { DEMO_ESTATICA, pilotoEstatico } from './pilotoEstatico';

const VISUAL_PADRAO: Visual = {};

interface RespostaSessao { conta: Sessao | null; alunos?: Aluno[] }
interface NovoAluno { aluno: Aluno; usuario: string; senha: string }

async function apiPiloto<T>(rota: string, dados?: object): Promise<T> {
  if (DEMO_ESTATICA) return pilotoEstatico(rota, dados as Record<string, unknown> | undefined) as Promise<T>;
  const resposta = await fetch('./api/piloto/' + rota, dados
    ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) }
    : { cache: 'no-store' });
  if (!resposta.headers.get('Content-Type')?.includes('application/json'))
    throw new Error('A conta de teste precisa do servidor local da Reciclalá.');
  const payload = await resposta.json() as T & { erro?: string };
  if (!resposta.ok) throw new Error(payload.erro ?? 'Não foi possível acessar a conta.');
  return payload;
}

const CHAVE = 'reciclala:estado:v1';

function ler<T>(chave: string, padrao: T): T {
  try {
    const bruto = localStorage.getItem(chave);
    return bruto ? (JSON.parse(bruto) as T) : padrao;
  } catch {
    return padrao;
  }
}
function gravar(chave: string, valor: unknown) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
  } catch {
    /* sem armazenamento: a demo segue em memória */
  }
}

function carregar(): Estado {
  return migrar(ler<unknown>(CHAVE, null)) ?? estadoInicial();
}

export class ErroEnvio extends Error {}

interface Loja {
  estado: Estado;
  conta: Sessao | null;
  entrando: boolean;
  perfilAtivo: string | undefined;
  visualAtivo: Visual;
  entrar: (usuario: string, senha: string) => Promise<void>;
  sair: () => Promise<void>;
  podeConferir: boolean;
  cadastrarAluno: (apelido: string) => Promise<NovoAluno>;
  podeEditar: boolean;
  carregando: boolean;
  simularFalha: boolean;
  setSimularFalha: (v: boolean) => void;
  /** Valida e aplica uma ação; devolve a mensagem de erro de validação, se houver. */
  validar: (a: Acao) => string | undefined;
  /** Envio simulado (latência + falha opcional). Rejeita com ErroEnvio em caso de falha. */
  enviar: (a: Acao) => Promise<void>;
  despachar: (a: Acao) => void;
  anunciar: (texto: string) => void;
  aviso: string;
}

const Ctx = createContext<Loja | null>(null);

export function ProvedorLoja({ children }: { children: ReactNode }) {
  const [estado, reduzir] = useReducer(reducer, undefined, carregar);
  const [conta, setConta] = useState<Sessao | null>(null);
  const [entrando, setEntrando] = useState(true);
  const contaRef = useRef<Sessao | null>(null);
  function aplicarSessao(s: RespostaSessao) {
    if (s.alunos?.length) reduzir({ tipo: 'sincronizar_alunos', alunos: s.alunos });
    contaRef.current = s.conta;
    setConta(s.conta);
  }
  useEffect(() => {
    let vivo = true;
    apiPiloto<RespostaSessao>('sessao').then(s => { if (vivo) aplicarSessao(s); }).catch(() => undefined)
      .finally(() => { if (vivo) setEntrando(false); });
    return () => { vivo = false; };
  }, []);
  const entrar = useCallback(async (usuario: string, senha: string) => {
    aplicarSessao(await apiPiloto<RespostaSessao>('entrar', { usuario, senha }));
  }, []);
  const sair = useCallback(async () => {
    await apiPiloto<RespostaSessao>('sair', {});
    aplicarSessao({ conta: null });
  }, []);
  const cadastrarAluno = useCallback(async (apelido: string) => {
    const atual = contaRef.current;
    const novo = await apiPiloto<NovoAluno>('alunos', { apelido });
    reduzir({ tipo: 'sincronizar_alunos', alunos: [novo.aluno] });
    if (atual !== contaRef.current) throw new Error('A sessão mudou. Confira o novo perfil em Alunos.');
    return novo;
  }, []);
  const perfilAtivo = conta?.alunoId;
  const visualAtivo = perfilAtivo ? visualDoPerfil(estado, perfilAtivo) : VISUAL_PADRAO;
  const [simularFalha, setSimularFalha] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [aviso, setAviso] = useState('');
  const estadoRef = useRef(estado);
  estadoRef.current = estado;
  const falhaRef = useRef(simularFalha);
  falhaRef.current = simularFalha;

  useEffect(() => gravar(CHAVE, estado), [estado]);
  useEffect(() => {
    // Carregamento curto simulado para exercitar o estado "Carregando".
    const t = setTimeout(() => setCarregando(false), 450);
    return () => clearTimeout(t);
  }, []);

  const temporizador = useRef<ReturnType<typeof setTimeout>>();
  const anunciar = useCallback((texto: string) => {
    setAviso('');
    clearTimeout(temporizador.current);
    setTimeout(() => setAviso(texto), 30); // limpa e reescreve para leitores de tela repetirem a mensagem
    temporizador.current = setTimeout(() => setAviso(''), 7000);
  }, []);

  const validar = useCallback((a: Acao) => permite(contaRef.current, a)
    ? aplicar(estadoRef.current, a).erro : 'Esta conta não pode realizar esta ação.', []);
  const despachar = useCallback((a: Acao) => {
    if (permite(contaRef.current, a)) reduzir(a);
  }, []);

  const enviar = useCallback(async (a: Acao) => {
    const autor = contaRef.current;
    await new Promise(r => setTimeout(r, 550));
    if (autor !== contaRef.current || !permite(autor, a))
      throw new Error('Esta conta não pode realizar esta ação.');
    if (falhaRef.current) throw new ErroEnvio('Sem conexão com o servidor da escola (simulado).');
    const r = aplicar(estadoRef.current, a);
    if (r.erro) throw new Error(r.erro);
    reduzir(a);
  }, []);

  const valor = useMemo<Loja>(
    () => ({ estado, conta, entrando, perfilAtivo, visualAtivo, entrar, sair, cadastrarAluno,
      podeEditar: conta?.papel === 'representante', podeConferir: conta?.papel === 'professor',
      carregando, simularFalha, setSimularFalha, validar, enviar, despachar, anunciar, aviso }),
    [estado, conta, entrando, perfilAtivo, visualAtivo, entrar, sair, cadastrarAluno, carregando, simularFalha, validar, enviar, despachar, anunciar, aviso],
  );
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

export function useLoja(): Loja {
  const v = useContext(Ctx);
  if (!v) throw new Error('useLoja fora do provedor');
  return v;
}

export const novoId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function useMidia(query: string): boolean {
  const [ok, setOk] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query);
    const f = () => setOk(m.matches);
    f();
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, [query]);
  return ok;
}
