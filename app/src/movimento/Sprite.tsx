import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { Visual } from '../domain/catalogo';
import { ATLAS, type Clipe } from './atlas';

/**
 * Reprodutor das folhas de sprite (porte de ../movimento/player.js do kit v3).
 * Desenha base → roupa → calçado → acessório no mesmo quadro e pivô.
 * O espelhamento (--face) vira todas as camadas juntas.
 * Com movimento reduzido mostra um quadro fixo (o meio da comemoração ou o primeiro do clipe).
 */
export interface SpriteControle {
  tocar: (clipe: Clipe, direcao?: 1 | -1) => void;
  reiniciar: (clipe: Clipe, direcao?: 1 | -1) => void;
}

const CAMADAS = ['roupa', 'calcado', 'acessorio'] as const;
const reduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export const Sprite = forwardRef<SpriteControle, { visual: Visual; className?: string; rotulo?: string; clipeInicial?: Clipe }>(
  function Sprite({ visual, className = '', rotulo, clipeInicial = 'repouso' }, ref) {
    const host = useRef<HTMLDivElement>(null);
    const s = useRef({ clipe: clipeInicial as Clipe, inicio: performance.now(), face: 1, quadro: -1, raf: 0, visivel: true });

    function definirQuadro(q: number) {
      const el = host.current;
      if (!el || q === s.current.quadro) return;
      s.current.quadro = q;
      el.style.setProperty('--ax', (100 * (q % ATLAS.colunas)) / (ATLAS.colunas - 1) + '%');
      el.style.setProperty('--ay', (100 * Math.floor(q / ATLAS.colunas)) / (ATLAS.linhas - 1) + '%');
    }
    function atualizar(agora: number) {
      const c = ATLAS.clipes[s.current.clipe];
      let f = Math.floor(((agora - s.current.inicio) * c.quadros) / (c.segundos * 1000));
      if (reduzido()) f = s.current.clipe === 'conquista' ? Math.floor(c.quadros / 2) : 0;
      else if (c.loop) f %= c.quadros;
      definirQuadro(c.inicio + Math.min(c.quadros - 1, Math.max(0, f)));
    }
    function agendar() {
      const st = s.current;
      if (st.raf || !st.visivel || reduzido()) return;
      const c = ATLAS.clipes[st.clipe];
      if (!c.loop && performance.now() - st.inicio > c.segundos * 1000) return;
      st.raf = requestAnimationFrame(agora => {
        st.raf = 0;
        atualizar(agora);
        agendar();
      });
    }
    function tocar(clipe: Clipe, direcao: 1 | -1 = 1) {
      const st = s.current;
      if (st.clipe !== clipe) {
        st.clipe = clipe;
        st.inicio = performance.now();
      }
      if (st.face !== direcao) {
        st.face = direcao;
        host.current?.style.setProperty('--face', String(direcao));
      }
      atualizar(performance.now());
      agendar();
    }

    useImperativeHandle(ref, () => ({
      tocar,
      reiniciar(clipe, direcao) {
        s.current.inicio = performance.now();
        s.current.clipe = clipe;
        tocar(clipe, direcao);
      },
    }));

    useEffect(() => {
      const el = host.current!;
      atualizar(performance.now());
      agendar();
      const obs = 'IntersectionObserver' in window
        ? new IntersectionObserver(([e]) => {
            s.current.visivel = e.isIntersecting;
            agendar();
          })
        : null;
      obs?.observe(el);
      const mq = matchMedia('(prefers-reduced-motion: reduce)');
      const aoMudar = () => {
        s.current.quadro = -1;
        atualizar(performance.now());
        agendar();
      };
      mq.addEventListener('change', aoMudar);
      return () => {
        obs?.disconnect();
        mq.removeEventListener('change', aoMudar);
        cancelAnimationFrame(s.current.raf);
        s.current.raf = 0;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
      <div
        ref={host}
        className={`sprite ${className}`}
        style={{ ['--cols' as string]: ATLAS.colunas, ['--rows' as string]: ATLAS.linhas }}
        role={rotulo ? 'img' : undefined}
        aria-label={rotulo}
        aria-hidden={rotulo ? undefined : true}
      >
        <b className="sprite-camada" style={{ backgroundImage: `url("${ATLAS.camada('base')}")` }} />
        {CAMADAS.map(slot => {
          const id = visual[slot];
          return id ? <b key={slot} className="sprite-camada" style={{ backgroundImage: `url("${ATLAS.camada(id)}")` }} /> : null;
        })}
      </div>
    );
  },
);

/** Pré-carrega as folhas para a troca de peça não piscar. */
export function precarregarCamadas(ids: string[]) {
  for (const id of ['base', ...ids]) {
    const img = new Image();
    img.src = ATLAS.camada(id);
  }
}

