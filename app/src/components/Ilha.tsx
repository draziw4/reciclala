import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ancora, CAMPANHA, type Mapa, type Ponto } from '../domain/campanha';
import { visualDoPerfil } from '../domain/estado';
import { ATLAS } from '../movimento/atlas';
import { Sprite, type SpriteControle } from '../movimento/Sprite';
import { useLoja, useMidia } from '../state/loja';

/** Travessia de plataforma do kit v3: marcha → corrida → salto (com arco já nos quadros) → pouso. */
const TRAVESSIA = 1870;
const ATE_CORRIDA = 160, ATE_SALTO = 850, ATE_POUSO = 1630;

const esperar = (ms: number) => new Promise(r => setTimeout(r, ms));

function pontoNoTrecho(mapa: Mapa, trecho: number, t: number): { xy: Ponto; esquerda: boolean; vertical: boolean } {
  const path = mapa.paths[trecho];
  const proporcao = mapa.aspect[1] / mapa.aspect[0];
  const comp = [0];
  for (let i = 1; i < path.length; i++)
    comp.push(comp[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], proporcao * (path[i][1] - path[i - 1][1])));
  const dist = comp[comp.length - 1] * (t * t * (3 - 2 * t));
  let i = 1;
  while (i < path.length - 1 && dist > comp[i]) i++;
  const a = path[i - 1], b = path[i];
  const u = Math.min(1, (dist - comp[i - 1]) / (comp[i] - comp[i - 1] || 1));
  return { xy: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], esquerda: b[0] < a[0], vertical: Math.abs(b[0] - a[0]) <= 0.2 };
}

/** Câmera: escala o mundo e o desloca para manter o Lá perto do centro, sem mostrar bordas vazias. */
function enquadrar(z: number, [x, y]: Ponto) {
  const lim = (v: number) => Math.min(0, Math.max(100 - 100 * z, v));
  return `translate(${lim(50 - z * x)}%, ${lim(55 - z * y)}%) scale(${z})`;
}

function MarcoAtual({ numero }: { numero: number }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="35" r="25" fill="#201D25" />
      <circle cx="32" cy="30" r="27" fill="none" stroke="#FFF8EA" strokeWidth="4" />
      <circle cx="32" cy="30" r="22" fill="#FFD45A" stroke="#201D25" strokeWidth="3" />
      <text x="32" y="38" textAnchor="middle" fontSize="24" fontWeight="800" fill="#201D25" fontFamily="Bricolage Grotesque, system-ui">{numero}</text>
    </svg>
  );
}

/** Conta de um número a outro (pontos subindo). Com movimento reduzido, mostra o valor final. */
function Contador({ de, ate }: { de: number; ate: number }) {
  const [v, setV] = useState(de);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setV(ate);
    const inicio = performance.now();
    let raf = 0;
    const passo = (agora: number) => {
      const t = Math.min(1, (agora - inicio) / 900);
      setV(Math.round(de + (ate - de) * (1 - (1 - t) ** 3)));
      if (t < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [de, ate]);
  return <>{v.toLocaleString('pt-BR')}</>;
}

interface Conquista {
  de: number;
  ate: number;
  ptsDe: number;
  ptsAte: number;
}

interface Props {
  fase: number;
  pontos: number;
  selecionada: number | null;
  onSelecionar: (i: number | null) => void;
}

/**
 * Mapa da ilha como uma fase de jogo.
 * - A trilha libera marcos pelos pontos; o Lá só caminha quando a turma toca em “Caminhar” ou no marco liberado.
 * - A câmera acompanha o Lá; “Ver a ilha inteira” afasta.
 * - Na chegada: pouso com tremor, comemoração, brilhos e o cartão “Fase conquistada” com os pontos subindo.
 * - Movimento reduzido: o Lá aparece no destino e o cartão mostra o valor final, sem animação.
 */
export function Ilha({ fase, pontos: pts, selecionada, onSelecionar }: Props) {
  const { estado, despachar, anunciar } = useLoja();
  const largo = useMidia('(min-width: 768px)');
  const reduzido = useMidia('(prefers-reduced-motion: reduce)');
  const mapa = CAMPANHA.maps[largo ? 'desktop' : 'celular'];
  const ZOOM = largo ? 1.7 : 1.9;
  const mapaRef = useRef(mapa);
  mapaRef.current = mapa;
  const reduzidoRef = useRef(reduzido);
  reduzidoRef.current = reduzido;

  const [exibida, setExibida] = useState(() => Math.min(estado.faseCelebrada, fase));
  const [andando, setAndando] = useState(false);
  const [seguir, setSeguir] = useState(true);
  const [faiscas, setFaiscas] = useState(0);
  const [conquista, setConquista] = useState<Conquista | null>(null);
  const ilha = useRef<HTMLDivElement>(null);
  const mundo = useRef<HTMLDivElement>(null);
  const jogador = useRef<HTMLDivElement>(null);
  const boneco = useRef<SpriteControle>(null);
  const botaoCaminhar = useRef<HTMLButtonElement>(null);
  const botaoContinuar = useRef<HTMLButtonElement>(null);
  const cancelado = useRef(false);
  const seguirRef = useRef(seguir);
  seguirRef.current = seguir;

  const liberada = fase > exibida;
  const destino = CAMPANHA.stages[fase];
  const pos = ancora(mapa, exibida);

  // taxa reduzida ou demo reiniciada: reposiciona sem celebrar
  useEffect(() => {
    if (fase < exibida && !andando) setExibida(fase);
  }, [fase, exibida, andando]);

  // câmera fora da travessia (troca de mapa, de zoom ou de fase)
  useLayoutEffect(() => {
    if (!andando && mundo.current) mundo.current.style.transform = enquadrar(seguir ? ZOOM : 1, pos);
  }, [andando, seguir, ZOOM, pos[0], pos[1]]);

  useEffect(() => {
    cancelado.current = false;
    return () => { cancelado.current = true; };
  }, []);
  useEffect(() => { if (conquista) botaoContinuar.current?.focus({ preventScroll: true }); }, [conquista]);

  function posicionar(xy: Ponto) {
    if (jogador.current) {
      jogador.current.style.left = xy[0] + '%';
      jogador.current.style.top = xy[1] + '%';
    }
    if (mundo.current && seguirRef.current) mundo.current.style.transform = enquadrar(ZOOM, xy);
  }

  function tremer() {
    const el = ilha.current;
    if (!el || reduzidoRef.current) return;
    el.classList.remove('tremor');
    void el.offsetWidth;
    el.classList.add('tremor');
  }

  async function caminharTrecho(trecho: number) {
    const inicio = performance.now();
    let dir: 1 | -1 = 1;
    let pousou = false;
    await new Promise<void>(fim => {
      function quadro(agora: number) {
        const el = jogador.current;
        if (cancelado.current) return fim();
        const t = Math.min(1, (agora - inicio) / TRAVESSIA);
        const { xy, esquerda, vertical } = pontoNoTrecho(mapaRef.current, trecho, t);
        if (!vertical) dir = esquerda ? -1 : 1;
        posicionar(xy);
        const dt = agora - inicio;
        boneco.current?.tocar(dt < ATE_CORRIDA ? 'marcha' : dt < ATE_SALTO ? 'corrida' : dt < ATE_POUSO ? 'salto' : 'pouso', dir);
        el?.style.setProperty('--sombra-esc', String(dt >= ATE_SALTO && dt < ATE_POUSO ? 1 - 0.4 * Math.sin((Math.PI * (dt - ATE_SALTO)) / (ATE_POUSO - ATE_SALTO)) : 1));
        if (dt >= ATE_POUSO && !pousou && el) {
          pousou = true;
          el.classList.add('impacto');
          setTimeout(() => el.classList.remove('impacto'), 350);
          tremer();
        }
        if (t >= 1) {
          el?.style.setProperty('--sombra-esc', '1');
          return fim();
        }
        requestAnimationFrame(quadro);
      }
      requestAnimationFrame(quadro);
    });
  }

  async function caminhar() {
    if (andando || !liberada) return;
    const de = exibida, ate = fase;
    onSelecionar(null);
    setAndando(true);
    setSeguir(true);
    seguirRef.current = true;
    if (!reduzidoRef.current) {
      for (let i = de; i < ate; i++) {
        await caminharTrecho(i);
        if (cancelado.current) return;
        setExibida(i + 1); // fixa a posição no marco antes de seguir ou comemorar
      }
    } else setExibida(ate);
    if (cancelado.current) return;
    boneco.current?.reiniciar('conquista');
    if (!reduzidoRef.current) setFaiscas(n => n + 1);
    despachar({ tipo: 'marcar_celebrada', fase: ate });
    const nome = CAMPANHA.stages[ate].name;
    anunciar(ate === CAMPANHA.stages.length - 1 ? `Fase conquistada: ${nome}! Trilha concluída e certificado liberado.` : `Fase conquistada: ${nome}!`);
    await esperar(reduzidoRef.current ? 0 : ATLAS.clipes.conquista.segundos * 1000 + 100);
    if (cancelado.current) return;
    boneco.current?.tocar('repouso');
    setAndando(false);
    setConquista({ de, ate, ptsDe: CAMPANHA.stages[de].points, ptsAte: pts });
  }

  async function pular() {
    if (andando) return;
    boneco.current?.reiniciar('salto');
    if (reduzidoRef.current) return;
    await esperar(ATLAS.clipes.salto.segundos * 1000);
    boneco.current?.reiniciar('pouso');
    tremer();
    await esperar(ATLAS.clipes.pouso.segundos * 1000);
    boneco.current?.tocar('repouso');
  }

  function fecharConquista() {
    setConquista(null);
    // volta o foco para o Lá (ou para “Caminhar”, se ainda houver fase liberada)
    requestAnimationFrame(() => (botaoCaminhar.current ?? ilha.current?.querySelector<HTMLElement>('.jogador-toque'))?.focus({ preventScroll: true }));
  }

  const sel = selecionada !== null ? CAMPANHA.stages[selecionada] : null;
  const selPos = selecionada !== null ? ancora(mapa, selecionada) : null;
  const ultimo = CAMPANHA.stages.length - 1;

  return (
    <div className="ilha-jogo">
      <div ref={ilha} className={`ilha ${andando ? 'andando' : ''}`} style={{ aspectRatio: `${mapa.aspect[0]} / ${mapa.aspect[1]}` }}>
        <div ref={mundo} className="ilha-mundo">
          <picture>
            <source media="(min-width: 768px)" srcSet="mapa/ilha-desktop.webp" />
            <img className="ilha-arte" src="mapa/ilha-celular.webp" alt="Ilha da coleta com o caminho do portão da escola até o mirante. A lista de fases descreve os mesmos destinos." />
          </picture>
          {CAMPANHA.stages.map((f, i) => {
            const estadoMarco = i < exibida ? 'concluida' : i === exibida ? 'atual' : i <= fase ? 'liberada' : 'futura';
            const [x, y] = ancora(mapa, i);
            const alvo = liberada && i === fase;
            return (
              <button
                key={f.name}
                type="button"
                className={`marco marco-${estadoMarco} ${selecionada === i ? 'ativo' : ''}`}
                style={{ left: x + '%', top: y + '%' }}
                aria-label={`Fase ${i + 1}: ${f.name}, ${f.points} pontos, ${estadoMarco === 'liberada' ? 'liberada, toque para caminhar' : estadoMarco}`}
                aria-expanded={alvo ? undefined : selecionada === i}
                onClick={() => (alvo ? void caminhar() : onSelecionar(selecionada === i ? null : i))}
              >
                {estadoMarco === 'atual' ? <MarcoAtual numero={i + 1} /> : <img src={`mapa/marco-${estadoMarco === 'concluida' ? 'concluido' : estadoMarco === 'liberada' ? 'atual' : 'futuro'}.svg`} alt="" />}
              </button>
            );
          })}
          <div ref={jogador} className="jogador" style={{ left: pos[0] + '%', top: pos[1] + '%' }}>
            <button type="button" className="jogador-toque" onClick={pular} disabled={andando} aria-label="Fazer o Lá pular">
              <Sprite ref={boneco} visual={visualDoPerfil(estado)} />
            </button>
          </div>
          {faiscas > 0 && (
            <div key={faiscas} className="faiscas" style={{ left: pos[0] + '%', top: pos[1] + '%' }} aria-hidden="true">
              {Array.from({ length: 9 }, (_, i) => {
                const ang = (i * Math.PI * 2) / 9;
                return <img key={i} src="efeitos/brilho.svg" alt="" style={{ ['--dx' as string]: Math.cos(ang) * 70 + 'px', ['--dy' as string]: Math.sin(ang) * 60 - 24 + 'px' }} />;
              })}
            </div>
          )}
          {sel && selPos && (
            <div className="balao" style={{ left: Math.min(78, Math.max(22, selPos[0])) + '%', top: selPos[1] + '%' }} role="dialog" aria-label={sel.name}>
              <strong>{sel.name}</strong>
              <span className="num">{sel.points} pontos</span>
              <p>{sel.mission}</p>
              <button type="button" className="balao-fechar" onClick={() => onSelecionar(null)} aria-label="Fechar">×</button>
            </div>
          )}
        </div>

        <div className="ilha-hud">
          <button type="button" className="hud-botao" onClick={() => setSeguir(s => !s)} disabled={andando} aria-pressed={!seguir}>
            {seguir ? 'Ver a ilha inteira' : 'Seguir o Lá'}
          </button>
        </div>

        {liberada && !andando && !conquista && (
          <button ref={botaoCaminhar} type="button" className="btn btn-primario ilha-caminhar" onClick={caminhar}>
            {fase - exibida > 1 ? `Caminhar até ${destino.name} (${fase - exibida} fases)` : `Caminhar até ${destino.name}`}
          </button>
        )}

        {conquista && (
          <div className="conquista-cartao" role="dialog" aria-modal="false" aria-labelledby="conquista-titulo">
            <img src={conquista.ate === ultimo ? 'efeitos/medalha.svg' : 'efeitos/brilho.svg'} alt="" width={56} height={56} />
            <span className="selo selo-sol">{conquista.ate - conquista.de > 1 ? `${conquista.ate - conquista.de} fases de uma vez` : `Fase ${conquista.ate + 1}`}</span>
            <h3 id="conquista-titulo">{conquista.ate === ultimo ? 'Trilha concluída!' : 'Fase conquistada!'}</h3>
            <p className="conquista-nome">{CAMPANHA.stages[conquista.ate].name}</p>
            <p className="conquista-pontos num">
              <strong><Contador de={conquista.ptsDe} ate={conquista.ptsAte} /></strong> pontos da turma
            </p>
            <p className="conquista-missao"><strong>Nova missão:</strong> {CAMPANHA.stages[conquista.ate].mission}</p>
            <div className="linha-botoes">
              {conquista.ate === ultimo && estado.certificados[0] && (
                <a className="btn btn-secundario" href={`#/certificado/${estado.certificados[0].id}`}>Ver certificado</a>
              )}
              <button ref={botaoContinuar} type="button" className="btn btn-contorno" onClick={fecharConquista}>Continuar</button>
            </div>
          </div>
        )}
      </div>
      <p className="ilha-dica">
        {liberada
          ? `Nova fase liberada! Toque em “Caminhar” ou no marco brilhando para levar o Lá até ${destino.name}.`
          : 'Toque no Lá para ele pular. Toque num marco para ver a missão.'}
      </p>
    </div>
  );
}
