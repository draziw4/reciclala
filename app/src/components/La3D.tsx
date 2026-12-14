import { useEffect, useRef, useState } from 'react';
import type { CenaLa } from '../tres/cenaLa';
import { useMidia } from '../state/loja';

const FALAS = ['Oi, eu sou o Lá!', 'Bora separar o reciclável!', 'Cada grama conta!', 'Próxima fase à vista!'];

function suportaWebGL() {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Lá em 3D no hero. Segue o ponteiro, caminha conforme a rolagem e pula ao ser tocado.
 * Enquanto carrega (ou sem WebGL) mostra a pose de saudação em PNG, com o mesmo deslocamento de rolagem.
 */
export function La3D({ secao }: { secao: React.RefObject<HTMLElement> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const palco = useRef<HTMLDivElement>(null);
  const cena = useRef<CenaLa | null>(null);
  const reduzido = useMidia('(prefers-reduced-motion: reduce)');
  const reduzidoRef = useRef(reduzido);
  reduzidoRef.current = reduzido;
  const [estado, setEstado] = useState<'carregando' | 'pronto' | 'sem3d'>(() =>
    suportaWebGL() && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'carregando' : 'sem3d',
  );
  const [fala, setFala] = useState('Toque em mim!');
  // O Lá do hero é o mascote da turma: visual original, sem as roupas de um aluno.
  useEffect(() => {
    if (estado === 'pronto') cena.current?.vestir([]);
  }, [estado]);

  // Carrega three.js e o modelo só quando o hero existe.
  useEffect(() => {
    if (estado === 'sem3d' || !canvas.current) return;
    let vivo = true;
    import('../tres/cenaLa')
      .then(m => m.criarCenaLa(canvas.current!, 'modelo/la.glb', () => reduzidoRef.current))
      .then(c => {
        if (!vivo) return c.destruir();
        cena.current = c;
        setEstado('pronto');
      })
      .catch(() => vivo && setEstado('sem3d'));
    return () => {
      vivo = false;
      cena.current?.destruir();
      cena.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Rolagem (inclusive toque e teclado, pois usa a posição da página) e ponteiro.
  useEffect(() => {
    let ultimoY = window.scrollY;
    let agendado = false;
    function aoRolar() {
      if (agendado) return;
      agendado = true;
      requestAnimationFrame(() => {
        agendado = false;
        const s = secao.current;
        if (!s) return;
        const f = Math.min(1, Math.max(0, -s.getBoundingClientRect().top / s.offsetHeight));
        const delta = window.scrollY - ultimoY;
        ultimoY = window.scrollY;
        // limites do guia: no máximo 28 px de deslocamento e 6° de inclinação
        if (palco.current) palco.current.style.transform = reduzidoRef.current ? 'none' : `translateY(${-f * 28}px) rotate(${f * 6}deg)`;
        cena.current?.rolar(f, delta);
      });
    }
    function aoApontar(e: PointerEvent) {
      const s = secao.current;
      if (!s || !cena.current) return;
      const r = s.getBoundingClientRect();
      if (e.clientY < r.top || e.clientY > r.bottom) return;
      const box = palco.current!.getBoundingClientRect();
      const x = (e.clientX - (box.left + box.width / 2)) / (window.innerWidth / 2);
      const y = (e.clientY - (box.top + box.height / 2)) / (window.innerHeight / 2);
      cena.current.apontar(x, y);
    }
    addEventListener('scroll', aoRolar, { passive: true });
    addEventListener('pointermove', aoApontar, { passive: true });
    aoRolar();
    return () => {
      removeEventListener('scroll', aoRolar);
      removeEventListener('pointermove', aoApontar);
    };
  }, [secao]);

  // Pausa a renderização quando o hero sai da tela.
  useEffect(() => {
    const el = palco.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => cena.current?.pausar(!e.isIntersecting));
    obs.observe(el);
    return () => obs.disconnect();
  }, [estado]);

  function tocar() {
    cena.current?.pular();
    setFala(f => FALAS[(FALAS.indexOf(f) + 1) % FALAS.length]);
  }

  return (
    <div className="hero-arte">
      <div className="halo" aria-hidden="true" />
      <img className="brilho b1" src="efeitos/brilho.svg" alt="" />
      <img className="brilho b2" src="efeitos/brilho.svg" alt="" />
      <div ref={palco} className="la-palco">
        {estado !== 'pronto' && (
          <img className="hero-la" src="mascote/saudacao.png" width={512} height={512} alt="" />
        )}
        {estado !== 'sem3d' && <canvas ref={canvas} className={`la-canvas ${estado === 'pronto' ? 'visivel' : ''}`} aria-hidden="true" />}
        <button type="button" className="la-toque" onClick={tocar} aria-label="Lá, a lixeira vermelha de boné e tênis. Toque ou aperte Enter para ele pular." />
      </div>
      <span className="adesivo" aria-live="polite" aria-atomic="true">{fala}</span>
      {estado === 'carregando' && <span className="la-carregando">Carregando o Lá em 3D…</span>}
    </div>
  );
}
