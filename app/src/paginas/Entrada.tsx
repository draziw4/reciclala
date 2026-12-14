import { useEffect, useRef, useState } from 'react';
import { ancora, CAMPANHA } from '../domain/campanha';
import { faseAtual, pontosAtuais } from '../domain/estado';
import { formatarPontos } from '../domain/regras';
import { La3D } from '../components/La3D';
import { useLoja, useMidia } from '../state/loja';

export function irPara(id: string) {
  const alvo = document.getElementById(id);
  if (!alvo) return;
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  alvo.scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth', block: 'start' });
  const titulo = alvo.querySelector<HTMLElement>('h2');
  titulo?.setAttribute('tabindex', '-1');
  titulo?.focus({ preventScroll: true });
}

const PASSOS = [
  { n: 1, titulo: 'Separar e pesar', texto: 'A turma separa papel, plástico, metal e vidro e pesa o que juntou. O representante registra o peso líquido em kg.', tom: 'agua' },
  { n: 2, titulo: 'A escola confere', texto: 'Cada coleta fica “Em conferência” até a escola confirmar. Só o peso confirmado vira ponto, e uma única vez.', tom: 'sol' },
  { n: 3, titulo: 'O Lá avança', texto: `Cada kg confirmado vale ${CAMPANHA.pointsPerKg} pontos. Ao bater a meta do marco, o Lá avança e libera uma nova missão.`, tom: 'folha' },
  { n: 4, titulo: 'A venda vira caixa', texto: 'Quando o reciclável é vendido, o valor recebido entra no caixa. A turma reserva e decide junto em que gastar.', tom: 'radiante' },
] as const;

/** Situação da turma no estado local: a mesma que o app mostra. */
function useSituacao() {
  const { estado, podeEditar } = useLoja();
  const f = faseAtual(estado);
  const pts = pontosAtuais(estado);
  const prox = CAMPANHA.stages[f + 1];
  return {
    cadastrada: Boolean(estado.turma.cadastradaEm),
    podeEditar,
    indice: f,
    turma: estado.turma.nome,
    fase: CAMPANHA.stages[f].name,
    pts,
    prox,
  };
}

export function Entrada({ secao: alvo }: { secao?: string }) {
  const s = useSituacao();
  const secao = useRef<HTMLElement>(null);
  const celular = useMidia('(max-width: 639px)');
  const [verExemplo, setVerExemplo] = useState(false);

  // #/?s=… leva à seção (endereço real, que dá para copiar ou abrir em nova aba)
  const tinhaAlvo = useRef(false);
  useEffect(() => {
    if (!alvo) {
      // voltar de #/?s=… para #/ (botão Voltar): retorna ao topo com o foco no título
      if (tinhaAlvo.current) {
        window.scrollTo(0, 0);
        document.getElementById('titulo-pagina')?.focus({ preventScroll: true });
      }
      tinhaAlvo.current = false;
      return;
    }
    tinhaAlvo.current = true;
    const t = setTimeout(() => irPara(alvo), 60);
    return () => clearTimeout(t);
  }, [alvo]);
  const largo = useMidia('(min-width: 768px)');
  const mapa = CAMPANHA.maps[largo ? 'desktop' : 'celular'];
  const [laX, laY] = ancora(mapa, s.indice);

  return (
    <>
      <section ref={secao} className="hero-percurso" aria-labelledby="titulo-pagina">
        <div className="hero">
          <div className="hero-texto">
            <h1 tabIndex={-1} id="titulo-pagina">
              A próxima fase começa na <em>coleta.</em>
            </h1>
            <p>Junte a turma, transforme recicláveis em pontos, avance pela ilha e decida em conjunto o que fazer com o que a venda render.</p>
            <div className="linha-botoes hero-botoes">
              {s.cadastrada && s.podeEditar ? (
                <a className="btn btn-primario" href="#/coletas">Registrar coleta</a>
              ) : s.cadastrada ? (
                <>
                  <a className="btn btn-primario" href="#/trilha">
                    Ver a trilha da turma <span aria-hidden="true">→</span>
                  </a>
                  <a className="btn btn-contorno" href="#/caixa">Ver extrato</a>
                </>
              ) : (
                <>
                  <a className="btn btn-primario" href="#/trilha">
                    Explorar a trilha <span aria-hidden="true">→</span>
                  </a>
                  <a className="btn btn-contorno" href="#/cadastro">Cadastrar minha turma</a>
                </>
              )}
            </div>
            <a className="placar-hero" href="#/trilha" aria-label={`${s.turma}${!s.cadastrada ? ', demonstração' : ''}${s.cadastrada && !s.podeEditar ? ', modo leitura' : ''}: ${s.prox ? `${s.pts} de ${s.prox.points} pontos, faltam ${s.prox.points - s.pts} para ${s.prox.name}` : 'trilha concluída'}. Abrir a trilha.`}>
              <span className="placar-turma">
                {s.turma}
                {!s.cadastrada && <small>demonstração</small>}
                {s.cadastrada && !s.podeEditar && <small>modo leitura</small>}
              </span>
              {s.prox ? (
                <>
                  <span className="placar-linha">
                    <b className="num">{s.pts.toLocaleString('pt-BR')} de {formatarPontos(s.prox.points)}</b>
                    <span className="placar-falta num">faltam {s.prox.points - s.pts}</span>
                  </span>
                  <span className="placar-barra" aria-hidden="true"><span style={{ width: `${Math.min(100, (s.pts / s.prox.points) * 100)}%` }} /></span>
                  <span className="placar-linha">próximo marco: {s.prox.name}</span>
                </>
              ) : (
                <span className="placar-linha"><b>Trilha concluída</b><span>{s.fase}</span></span>
              )}
            </a>
          </div>
          <La3D secao={secao} />
        </div>
      </section>

      <div className="faixa" aria-hidden="true">
        <span>Papel</span><i /><span>Plástico</span><i /><span>Metal</span><i /><span>Vidro</span><i className="faixa-extra" /><span className="faixa-extra">Pontos</span><i className="faixa-extra" /><span className="faixa-extra">Projetos da turma</span>
      </div>

      <section id="trilha-preview" className="landing-secao trilha-preview" aria-labelledby="trilha-titulo">
        <div className="tp-cabeca">
          <h2 id="trilha-titulo">Seis destinos na Ilha da coleta</h2>
          <p>Cada quilo confirmado leva o Lá mais longe, e ninguém compete sozinho. Cada marco pede uma quantidade de pontos e libera uma missão: separar, compostar, conferir o extrato, comparar orçamentos. O último rende o certificado da turma.</p>
        </div>
        <div className="trilha-preview-arte">
          <div className="tp-mapa">
            <picture>
              <source media="(min-width: 768px)" srcSet="mapa/ilha-desktop.webp" />
              <img src="mapa/ilha-celular.webp" alt={`A Ilha da coleta. O Lá está em ${s.fase}, a fase ${s.indice + 1} de ${CAMPANHA.stages.length}.`} loading="lazy" />
            </picture>
            {CAMPANHA.stages.map((st, i) => {
              const [x, y] = ancora(mapa, i);
              const est = i < s.indice ? 'concluido' : i === s.indice ? 'atual' : 'futuro';
              return <img key={st.name} className="tp-marco" src={`mapa/marco-${est}.svg`} alt="" style={{ left: x + '%', top: y + '%' }} />;
            })}
            <img className="tp-la" src="mascote/frente.png" alt="" width={120} height={120} loading="lazy" style={{ left: laX + '%', top: laY + '%' }} />
          </div>
        </div>
        <div className="tp-lista">
          <ol className="mini-fases">
            {CAMPANHA.stages.map((st, i) => {
              const estadoFase = i < s.indice ? 'concluida' : i === s.indice ? 'atual' : 'futura';
              return (
                <li key={st.name} className={`mini-${estadoFase}`} aria-current={estadoFase === 'atual' ? 'step' : undefined}>
                  <span className="num" aria-hidden="true">{estadoFase === 'concluida' ? '✓' : i + 1}</span>
                  <strong>
                    {st.name}
                    {estadoFase === 'atual' && <small className="mini-aqui">{s.cadastrada ? `${s.turma} está aqui` : 'a turma da demo está aqui'}</small>}
                    {estadoFase === 'atual' && <small className="mini-missao">Missão: {st.mission}</small>}
                  </strong>
                  <em className="num">{st.points ? `${st.points} pts` : 'Início'}</em>
                  <span className="sr-only">{estadoFase === 'concluida' ? ', concluída' : estadoFase === 'atual' ? ', fase atual' : ''}</span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section id="como-funciona" className="landing-secao" aria-labelledby="como-titulo">
        <h2 id="como-titulo">Da lixeira da sala ao caixa da turma</h2>
        <ol className="passos">
          {PASSOS.map(p => (
            <li key={p.n} className={`passo passo-${p.tom}`}>
              <span className="passo-n num" aria-hidden="true">{p.n}</span>
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="caixa-coletivo" className="landing-secao caixa-exemplo" aria-labelledby="caixa-titulo">
        <div>
          <h2 id="caixa-titulo">Dinheiro só entra quando há venda</h2>
          <p>Pontos medem o avanço e nunca viram dinheiro. No caixa, cada movimento tem um nome:</p>
          <dl className="glossario">
            <div><dt className="tom-folha">Venda</dt><dd>entra o valor efetivamente recebido.</dd></div>
            <div><dt className="tom-sol">Reserva</dt><dd>separa parte do saldo para um projeto.</dd></div>
            <div><dt className="tom-agua">Pagamento</dt><dd>a despesa acontece aqui, e o saldo diminui.</dd></div>
          </dl>
        </div>
        {celular && (
          <button type="button" className="btn btn-contorno ver-exemplo" aria-expanded={verExemplo} aria-controls="extrato-exemplo" onClick={() => setVerExemplo(v => !v)}>
            {verExemplo ? 'Esconder o exemplo' : 'Ver o exemplo das camisas'}
          </button>
        )}
        <div id="extrato-exemplo" className="extrato-exemplo" role="group" aria-label="Exemplo fictício: camisas do interclasse" hidden={celular && !verExemplo}>
          <p className="extrato-titulo">Exemplo fictício · Camisas do interclasse</p>
          <div><span>Venda de latinhas</span><b className="num">+ R$ 80,00</b></div>
          <div><span>Reserva para as camisas</span><b className="num"><span aria-hidden="true">↔ </span><span className="sr-only">reservado, continua no saldo: </span>R$ 50,00</b></div>
          <div className="extrato-total"><span>Saldo total</span><b className="num">R$ 80,00</b></div>
          <div className="extrato-livre"><strong>Livre para decidir</strong><b className="num">R$ 30,00</b></div>
          <p className="extrato-depois">Depois, ao pagar as camisas</p>
          <div><span>Pagamento das camisas</span><b className="num">− R$ 50,00</b></div>
          <div className="extrato-total"><span>Saldo total</span><b className="num">R$ 30,00</b></div>
          <div className="extrato-livre"><strong>Livre continua</strong><b className="num">R$ 30,00</b></div>
        </div>
      </section>

      <section className="cta" aria-labelledby="cta-titulo">
        <img src="mascote/salto.png" alt="" width={220} height={220} loading="lazy" />
        {s.cadastrada ? (
          <div>
            <h2 id="cta-titulo">{s.prox ? `${s.turma}: próxima parada, ${s.prox.name}.` : `${s.turma} chegou ao fim da trilha.`}</h2>
            <p>{s.prox ? `Faltam ${formatarPontos(Math.max(0, s.prox.points - s.pts))} para o próximo marco. Cada pesagem conta.` : 'Trilha concluída. O certificado da turma está em Conquistas.'}</p>
            <div className="linha-botoes">
              {!s.prox ? (
                <a className="btn btn-secundario" href="#/conquistas">Ver certificado</a>
              ) : s.podeEditar ? (
                <a className="btn btn-secundario" href="#/coletas">Registrar coleta</a>
              ) : (
                <a className="btn btn-secundario" href="#/trilha">Ver a trilha da turma</a>
              )}
              <a className="btn btn-contorno" href="#/caixa">Ver extrato</a>
            </div>
          </div>
        ) : (
          <div>
            <h2 id="cta-titulo">Sua turma está pronta para a primeira fase?</h2>
            <p>O cadastro pede a escola, a turma e um contato. Dos alunos, só apelidos.</p>
            <div className="linha-botoes">
              <a className="btn btn-secundario" href="#/cadastro">Cadastrar minha turma</a>
              <a className="btn btn-contorno" href="#/escolas">Sou da escola</a>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
