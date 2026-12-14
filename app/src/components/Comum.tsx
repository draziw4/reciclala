import { useCallback, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { Acao } from '../domain/estado';
import { ErroEnvio, useLoja } from '../state/loja';

type Variante = 'primario' | 'secundario' | 'contorno' | 'texto';

export function Botao({ variante = 'primario', ocupado, textoOcupado, children, className = '', ...resto }: ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante;
  ocupado?: boolean;
  textoOcupado?: string;
}) {
  return (
    <button
      {...resto}
      className={`btn btn-${variante} ${className}`}
      disabled={resto.disabled || ocupado}
      aria-busy={ocupado || undefined}
    >
      {ocupado ? textoOcupado ?? children : children}
    </button>
  );
}

export function Selo({ tom, children }: { tom: 'sol' | 'folha' | 'agua' | 'radiante' | 'tinta' | 'papel'; children: ReactNode }) {
  return <span className={`selo selo-${tom}`}>{children}</span>;
}

export function Rotulo({ children, ponto = true }: { children: ReactNode; ponto?: boolean }) {
  return <span className="rotulo">{ponto && <i aria-hidden="true" />}{children}</span>;
}

/** Número que reserva espaço enquanto carrega. */
export function Numero({ children, largura = '6ch' }: { children: ReactNode; largura?: string }) {
  const { carregando } = useLoja();
  if (carregando) return <span className="esqueleto" style={{ width: largura }} aria-label="Carregando" />;
  return <>{children}</>;
}

export function Progresso({ valor, max, rotulo }: { valor: number; max: number; rotulo: string }) {
  const pct = max > 0 ? Math.min(100, (valor / max) * 100) : 100;
  return (
    <div className="progresso" role="progressbar" aria-label={rotulo} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(valor, max)}>
      <span style={{ width: pct + '%' }} />
    </div>
  );
}

export function Vazio({ titulo, children, acao }: { titulo: string; children?: ReactNode; acao?: ReactNode }) {
  return (
    <div className="vazio">
      <img src="mascote/frente.png" alt="" width={96} height={96} />
      <div>
        <p className="vazio-titulo">{titulo}</p>
        {children}
        {acao}
      </div>
    </div>
  );
}

export function SemPermissao({ oque }: { oque: string }) {
  return (
    <p className="aviso-leitura">
      <strong>Modo leitura coletiva.</strong> Só o representante da turma pode {oque}. A navegação continua disponível.
    </p>
  );
}

/** Envio com estados: ocioso → enviando → (sucesso | falha com “Tentar de novo”). */
export function useEnvio() {
  const { enviar, anunciar } = useLoja();
  const [fase, setFase] = useState<'ocioso' | 'enviando' | 'falha'>('ocioso');
  const [erro, setErro] = useState('');
  const ultima = useRef<{ acao: Acao; sucesso: string; pendente: string; aoConcluir?: () => void } | null>(null);
  const travado = useRef(false);

  const executar = useCallback(
    async (acao: Acao, sucesso: string, pendente: string, aoConcluir?: () => void) => {
      if (travado.current) return; // impede duplo envio
      travado.current = true;
      ultima.current = { acao, sucesso, pendente, aoConcluir };
      setFase('enviando');
      setErro('');
      try {
        await enviar(acao);
        setFase('ocioso');
        anunciar(sucesso);
        aoConcluir?.();
      } catch (e) {
        setFase('falha');
        setErro(e instanceof ErroEnvio ? `${pendente} ${e.message}` : (e as Error).message);
      } finally {
        travado.current = false;
      }
    },
    [enviar, anunciar],
  );

  const tentarDeNovo = useCallback(() => {
    const u = ultima.current;
    if (u) void executar(u.acao, u.sucesso, u.pendente, u.aoConcluir);
  }, [executar]);

  const Falha = () =>
    fase === 'falha' ? (
      <div className="falha" role="alert">
        <p>{erro}</p>
        <Botao type="button" variante="contorno" onClick={tentarDeNovo}>Tentar de novo</Botao>
      </div>
    ) : null;

  return { enviando: fase === 'enviando', falhou: fase === 'falha', executar, tentarDeNovo, Falha, limpar: () => setFase('ocioso') };
}
