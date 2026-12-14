import { useEffect, useRef, useState } from 'react';
import type { CenaLa } from '../tres/cenaLa';
import { useLoja, useMidia } from '../state/loja';
import { Sprite } from '../movimento/Sprite';

const FALAS = ['Oi, eu sou o Lá!', 'Bora separar o reciclável!', 'Cada grama conta!', 'Próxima fase à vista!'];

export function La3D({ secao }: { secao: React.RefObject<HTMLElement> }) {
  const { perfilAtivo, visualAtivo, conta } = useLoja();
  const canvas = useRef<HTMLCanvasElement>(null);
  const cena = useRef<CenaLa | null>(null);
  const reduzido = useMidia('(prefers-reduced-motion: reduce)');
  const [pronto, setPronto] = useState(false);
  // sem WebGL, ou se o modelo não carregar, o sprite com as peças do perfil assume
  const [falhou, setFalhou] = useState(false);
  const [fala, setFala] = useState('Toque em mim!');

  useEffect(() => {
    if (pronto) cena.current?.vestir(Object.values(visualAtivo));
  }, [pronto, visualAtivo]);

  useEffect(() => {
    const tela = canvas.current;
    const hero = secao.current;
    if (reduzido || !tela || !hero) return;
    if (!window.WebGL2RenderingContext) { setFalhou(true); return; }
    const abortar = new AbortController();
    const { signal } = abortar;
    let visivel = false;
    let quadro = 0;
    function atualizar() {
      quadro = 0;
      if (!hero || !tela) return;
      const area = hero.getBoundingClientRect();
      const percurso = Math.max(1, area.height - tela.clientHeight * 0.65);
      cena.current?.rolar(Math.max(0, (64 - area.top) / percurso));
    }
    function agendar() {
      if (visivel && !quadro) quadro = requestAnimationFrame(atualizar);
    }
    function apontar(e: PointerEvent) {
      if (!visivel || !cena.current || !tela) return;
      const box = tela.getBoundingClientRect();
      const x = (e.clientX - box.left - box.width / 2) / (box.width * 0.67);
      const y = (e.clientY - box.top - box.height * 0.36) / (box.height * 0.67);
      cena.current.apontar(x, y);
    }
    function centralizar() { cena.current?.apontar(0, 0); }
    function pausar() {
      cena.current?.pausar(!visivel || document.hidden);
      agendar();
    }
    const obs = new IntersectionObserver(([entrada]) => {
      visivel = entrada.isIntersecting;
      pausar();
    });
    obs.observe(tela);
    const opcoes = { signal, passive: true };
    window.addEventListener('scroll', agendar, opcoes);
    window.addEventListener('resize', agendar, opcoes);
    window.addEventListener('blur', centralizar, opcoes);
    hero.addEventListener('pointermove', apontar, opcoes);
    hero.addEventListener('pointerdown', apontar, opcoes);
    hero.addEventListener('pointerleave', centralizar, opcoes);
    hero.addEventListener('pointercancel', centralizar, opcoes);
    document.addEventListener('visibilitychange', pausar, opcoes);
    tela.addEventListener('webglcontextlost', () => {
      cena.current?.destruir();
      cena.current = null;
      setPronto(false);
    }, opcoes);

    import('../tres/cenaLa')
      .then(m => m.criarCenaLa(tela, 'modelo/la-hero.glb', signal))
      .then(instancia => {
        if (signal.aborted) return instancia.destruir();
        cena.current = instancia;
        setPronto(true);
        pausar();
      })
      .catch(() => { if (!signal.aborted) { setPronto(false); setFalhou(true); } });
    return () => {
      abortar.abort();
      cancelAnimationFrame(quadro);
      obs.disconnect();
      cena.current?.destruir();
      cena.current = null;
      setPronto(false);
    };
  }, [secao, reduzido]);

  function tocar() {
    cena.current?.pular();
    setFala(f => FALAS[(FALAS.indexOf(f) + 1) % FALAS.length]);
  }

  return (
    <div className="hero-arte">
      <div className="halo" aria-hidden="true" />
      <img className="brilho b1" src="efeitos/brilho.svg" alt="" />
      <img className="brilho b2" src="efeitos/brilho.svg" alt="" />
      <div className="la-palco">
        {/* Enquanto o 3D carrega: a pose de saudação (~90 KB), não o atlas de sprites (~775 KB). */}
        {!pronto && (reduzido || falhou
          ? <Sprite className="hero-sprite" visual={visualAtivo} />
          : <img className="hero-sprite hero-espera" src="mascote/saudacao.png" alt="" width={512} height={512} />)}
        {!reduzido && <canvas ref={canvas} className={`la-canvas ${pronto ? 'visivel' : ''}`} aria-hidden="true" />}
        <button type="button" className="la-toque" onClick={tocar}
          aria-label={`Lá${perfilAtivo ? ` de ${conta?.nome}` : ' clássico'}. ${pronto ? 'Toque ou aperte Enter para ele pular.' : 'Toque para ver outra mensagem.'}`} />
      </div>
      <span className="adesivo" aria-live="polite" aria-atomic="true">{fala}</span>
    </div>
  );
}
