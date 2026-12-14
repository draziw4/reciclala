import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';
import { aplicar, estadoInicial, migrar, reducer, type Acao, type Estado } from '../domain/estado';

/**
 * Simulação local: o estado vive no navegador (localStorage).
 * Modos "leitura" e "representante" são uma simulação de permissões, não autenticação.
 */
export type Modo = 'leitura' | 'representante';

const CHAVE = 'reciclala:estado:v1';
const CHAVE_MODO = 'reciclala:modo';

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
  modo: Modo;
  setModo: (m: Modo) => void;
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
  const [estado, despachar] = useReducer(reducer, undefined, carregar);
  const [modo, setModoState] = useState<Modo>(() => ler<Modo>(CHAVE_MODO, 'representante'));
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

  const setModo = useCallback((m: Modo) => {
    setModoState(m);
    gravar(CHAVE_MODO, m);
  }, []);

  const temporizador = useRef<ReturnType<typeof setTimeout>>();
  const anunciar = useCallback((texto: string) => {
    setAviso('');
    clearTimeout(temporizador.current);
    setTimeout(() => setAviso(texto), 30); // limpa e reescreve para leitores de tela repetirem a mensagem
    temporizador.current = setTimeout(() => setAviso(''), 7000);
  }, []);

  const validar = useCallback((a: Acao) => aplicar(estadoRef.current, a).erro, []);

  const enviar = useCallback(async (a: Acao) => {
    await new Promise(r => setTimeout(r, 550));
    if (falhaRef.current) throw new ErroEnvio('Sem conexão com o servidor da escola (simulado).');
    const r = aplicar(estadoRef.current, a);
    if (r.erro) throw new Error(r.erro);
    despachar(a);
  }, []);

  const valor = useMemo<Loja>(
    () => ({ estado, modo, setModo, podeEditar: modo === 'representante', carregando, simularFalha, setSimularFalha, validar, enviar, despachar, anunciar, aviso }),
    [estado, modo, setModo, carregando, simularFalha, validar, enviar, anunciar, aviso],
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
