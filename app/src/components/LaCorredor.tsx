import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Sprite, type SpriteControle } from '../movimento/Sprite';
import { useLoja } from '../state/loja';

/**
 * Lá corre na base da janela atrás do cursor, com o visual do perfil ativo.
 * Decorativo: não recebe cliques nem foco. Só aparece com mouse e sem a preferência
 * por movimento reduzido; o botão do rodapé esconde e guarda a escolha.
 */
const CHAVE = 'reciclala:la-corredor';
const CONSULTA = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

const LARGURA = 104;
/** Para antes do cursor, para não tapar o que a pessoa está apontando. */
const DISTANCIA = 72;
/** Folga para voltar a andar; evita tremer com movimentos mínimos do mouse. */
const FOLGA = 20;
const VELOCIDADE_MAXIMA = 760; // px/s
const VELOCIDADE_CORRIDA = 240;

const ouvintes = new Set<() => void>();
let ligado = (() => {
  try { return localStorage.getItem(CHAVE) !== 'nao'; } catch { return true; }
})();

function assinar(f: () => void) {
  const mq = matchMedia(CONSULTA);
  ouvintes.add(f);
  mq.addEventListener('change', f);
  return () => {
    ouvintes.delete(f);
    mq.removeEventListener('change', f);
  };
}
function alternar() {
  ligado = !ligado;
  try { localStorage.setItem(CHAVE, ligado ? 'sim' : 'nao'); } catch { /* vale só nesta visita */ }
  ouvintes.forEach(f => f());
}
const useDisponivel = () => useSyncExternalStore(assinar, () => matchMedia(CONSULTA).matches);
const useLigado = () => useSyncExternalStore(assinar, () => ligado);

export function BotaoCorredor() {
  const disponivel = useDisponivel();
  const ativo = useLigado();
  if (!disponivel) return null;
  return (
    <button type="button" className="corredor-botao" onClick={alternar}>
      {ativo ? 'Esconder o Lá que segue o mouse' : 'Mostrar o Lá que segue o mouse'}
    </button>
  );
}

export function LaCorredor() {
  const disponivel = useDisponivel();
  const ativo = useLigado();
  return disponivel && ativo ? <Corredor /> : null;
}

function Corredor() {
  const { visualAtivo } = useLoja();
  const caixa = useRef<HTMLDivElement>(null);
  const boneco = useRef<SpriteControle>(null);

  useEffect(() => {
    let x = LARGURA / 2 + 8; // centro do personagem
    let cursor: number | null = null;
    let face: 1 | -1 = 1;
    let andando = false;
    let raf = 0;
    let antes = 0;

    const limitar = (v: number) =>
      Math.max(LARGURA / 2, Math.min(document.documentElement.clientWidth - LARGURA / 2, v));
    const posicionar = () => {
      caixa.current!.style.transform = `translate3d(${x - LARGURA / 2}px, 0, 0)`;
    };
    /** Ponto onde ele para: do lado do cursor em que já está. */
    const destino = () => limitar(cursor! + (x <= cursor! ? -DISTANCIA : DISTANCIA));

    function passo(agora: number) {
      raf = 0;
      // Tempo real entre quadros: em máquina lenta ele pula quadros, mas não fica para trás.
      const dt = Math.min(0.25, Math.max(0, agora - antes) / 1000);
      antes = agora;
      // Com o cursor já ao alcance, ele não recua: só se vira para olhar.
      const perto = Math.abs(cursor! - x) <= DISTANCIA;
      const falta = perto ? 0 : destino() - x;
      const distancia = Math.abs(falta);
      if (distancia < 1) {
        andando = false;
        x += falta; // encosta no ponto exato
        posicionar();
        boneco.current?.tocar('repouso', face);
        return;
      }
      const v = Math.min(VELOCIDADE_MAXIMA, Math.max(90, distancia * 4));
      face = falta > 0 ? 1 : -1;
      x += face * Math.min(distancia, v * dt);
      posicionar();
      boneco.current?.tocar(v > VELOCIDADE_CORRIDA ? 'corrida' : 'marcha', face);
      raf = requestAnimationFrame(passo);
    }
    function acordar() {
      if (cursor === null || andando) return;
      if (Math.abs(cursor - x) <= DISTANCIA + FOLGA || Math.abs(destino() - x) < 1) {
        const olhar = cursor >= x ? 1 : -1;
        if (Math.abs(cursor - x) > 12 && olhar !== face) {
          face = olhar;
          boneco.current?.tocar('repouso', face);
        }
        return;
      }
      andando = true;
      antes = performance.now();
      raf = requestAnimationFrame(passo);
    }
    const aoMover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      cursor = e.clientX;
      acordar();
    };
    const aoRedimensionar = () => {
      x = limitar(x);
      posicionar();
      acordar();
    };

    posicionar();
    addEventListener('pointermove', aoMover, { passive: true });
    addEventListener('resize', aoRedimensionar);
    return () => {
      removeEventListener('pointermove', aoMover);
      removeEventListener('resize', aoRedimensionar);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={caixa} className="la-corredor nao-imprimir" style={{ width: LARGURA }} aria-hidden="true">
      <Sprite ref={boneco} visual={visualAtivo} />
    </div>
  );
}
