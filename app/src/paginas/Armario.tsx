import { useEffect, useRef, useState } from 'react';
import { ORDEM_SLOTS, PECAS, SLOTS, type Peca, type Slot, type Visual } from '../domain/catalogo';
import { caixa, nomeDoAluno, pontosAtuais, pontosDoAluno, precoDe, saldoDoAluno } from '../domain/estado';
import { formatarReais } from '../domain/regras';
import { Numero } from '../components/Comum';
import { ATLAS, type Clipe } from '../movimento/atlas';
import { precarregarCamadas, Sprite, type SpriteControle } from '../movimento/Sprite';
import { ErroEnvio, useLoja } from '../state/loja';

const pts = (n: number) => `${n.toLocaleString('pt-BR')} pts`;
const reduzido = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Guarda-roupa do Lá: cada perfil gasta o próprio saldo de pontos.
 * Provar é grátis e não salva. Comprar debita uma vez e veste. Vestir de novo e restaurar são grátis.
 * Os pontos da turma (marcos) e o caixa em reais não mudam.
 */
export function Armario() {
  const { estado, enviar, despachar, anunciar, podeEditar } = useLoja();
  const [categoria, setCategoria] = useState<Slot>('roupa');
  const [provando, setProvando] = useState<Peca | null>(null);
  const [ocupado, setOcupado] = useState<string | null>(null);
  const [aviso, setAviso] = useState('');
  const manequim = useRef<SpriteControle>(null);
  const tempo = useRef<ReturnType<typeof setTimeout>>();

  const perfil = estado.perfil;
  const nome = nomeDoAluno(estado, perfil) ?? 'Aluno';
  const conta = estado.contas[perfil];
  const saldo = saldoDoAluno(estado, perfil);
  const vestido = conta.equipado;
  const visual: Visual = provando ? { ...vestido, [provando.slot]: provando.id } : vestido;
  const titulos = ORDEM_SLOTS.map(s => PECAS.find(p => p.id === visual[s])?.nome).filter(Boolean);

  useEffect(() => precarregarCamadas(PECAS.map(p => p.id)), []);
  useEffect(() => () => clearTimeout(tempo.current), []);

  function animar(clipe: Clipe) {
    clearTimeout(tempo.current);
    manequim.current?.reiniciar(clipe);
    const ms = ATLAS.clipes[clipe].segundos * 1000;
    tempo.current = setTimeout(() => {
      if (clipe === 'salto' && !reduzido()) {
        manequim.current?.reiniciar('pouso');
        tempo.current = setTimeout(() => manequim.current?.tocar('repouso'), ATLAS.clipes.pouso.segundos * 1000);
      } else manequim.current?.tocar('repouso');
    }, reduzido() ? 220 : ms * (clipe === 'corrida' ? 3 : 1));
  }

  function trocarPerfil(id: string) {
    setProvando(null);
    setAviso('');
    despachar({ tipo: 'selecionar_perfil', aluno: id });
  }

  async function adquirir(p: Peca) {
    if (ocupado) return;
    const tem = Object.hasOwn(conta.compras, p.id);
    setOcupado(p.id);
    setAviso('');
    try {
      await enviar(tem ? { tipo: 'vestir', aluno: perfil, item: p.id } : { tipo: 'comprar', aluno: perfil, item: p.id });
      setProvando(null);
      animar('equipar');
      const novoSaldo = tem ? saldo : saldo - precoDe(estado, p.id);
      const msg = `${p.nome} ${tem ? 'vestida' : 'comprada e vestida'} no Lá de ${nome}. Saldo: ${pts(novoSaldo)}.`;
      setAviso(msg);
      anunciar(msg);
    } catch (e) {
      setAviso(e instanceof ErroEnvio ? `${e.message} ${p.nome} não foi ${tem ? 'vestida' : 'comprada'}; o saldo continua ${pts(saldo)}.` : (e as Error).message);
    } finally {
      setOcupado(null);
    }
  }

  async function restaurar() {
    setProvando(null);
    if (!vestido[categoria]) return animar('equipar');
    setOcupado('original');
    try {
      await enviar({ tipo: 'retirar', aluno: perfil, slot: categoria });
      animar('equipar');
      setAviso(`${SLOTS[categoria]}: visual original. Nada foi cobrado.`);
    } catch (e) {
      setAviso((e as Error).message);
    } finally {
      setOcupado(null);
    }
  }

  const cx = caixa(estado);

  return (
    <section className="pagina armario" aria-labelledby="titulo-pagina">
      <div className="armario-capa">
        <div>
          <h1 id="titulo-pagina" tabIndex={-1}>Guarda-roupa do Lá</h1>
          <p>Cada entrega confirmada vira pontos para quem entregou. Use os seus para vestir o mascote.</p>
        </div>
      </div>

      <div className="armario-topo">
        <label className="perfil-escolha">
          <span>Perfil de demonstração</span>
          <select value={perfil} onChange={e => trocarPerfil(e.target.value)} disabled={Boolean(ocupado)}>
            {estado.alunos.map(a => <option key={a.id} value={a.id}>{a.nome}</option>)}
          </select>
        </label>
        <dl className="tres-numeros">
          <div className="carteira">
            <dt>Saldo de {nome}</dt>
            <dd className="num"><Numero>{pts(saldo)}</Numero></dd>
          </div>
          <div>
            <dt>Pontos da turma</dt>
            <dd className="num"><Numero>{pts(pontosAtuais(estado))}</Numero></dd>
          </div>
          <div>
            <dt>Caixa da turma</dt>
            <dd className="num"><Numero>{formatarReais(cx.saldo)}</Numero></dd>
          </div>
        </dl>
      </div>
      <p className="nota armario-legenda">
        {nome} já ganhou {pts(pontosDoAluno(estado, perfil))} com as próprias entregas. Comprar peças não tira pontos da trilha nem reais do caixa.
      </p>

      <div className="provador">
        <div className="provador-vitrine">
          <div className="vitrine">
            <div className="plataforma" aria-hidden="true" />
            <Sprite ref={manequim} visual={visual} rotulo={`Lá de ${nome}: ${titulos.join(', ') || 'visual original'}${provando ? ' (prova)' : ''}`} />
          </div>
          <div className="clipes" role="group" aria-label="Testar animação">
            {(['corrida', 'salto', 'conquista'] as const).map(c => (
              <button key={c} type="button" onClick={() => animar(c)}>{{ corrida: 'Correr', salto: 'Pular', conquista: 'Comemorar' }[c]}</button>
            ))}
          </div>
          <small className="visual-status">
            {provando ? `Provando ${provando.nome} · sem cobrança` : titulos.join(' · ') || 'Visual original'}
          </small>
        </div>

        <div className="arara">
          <div className="abas-armario" role="group" aria-label="Categorias do guarda-roupa">
            {ORDEM_SLOTS.map(s => (
              <button key={s} type="button" aria-pressed={s === categoria} onClick={() => { setCategoria(s); setProvando(null); setAviso(''); }}>
                {SLOTS[s]}
              </button>
            ))}
          </div>
          <ul className="pecas">
            {PECAS.filter(p => p.slot === categoria).map(p => {
              const tem = Object.hasOwn(conta.compras, p.id);
              const emUso = vestido[p.slot] === p.id;
              const preco = precoDe(estado, p.id);
              const falta = preco - saldo;
              const texto = emUso ? 'Em uso' : tem ? 'Vestir' : 'Comprar e vestir';
              return (
                <li key={p.id} className={`peca ${provando?.id === p.id ? 'provando' : ''}`}>
                  <img src={`armario/miniaturas/${p.id}.png`} alt="" width={72} height={72} />
                  <div>
                    <h2>{p.nome}</h2>
                    <small className="num">
                      {tem ? `No armário de ${nome} · pago ${pts(conta.compras[p.id])}` : `${pts(preco)}${falta > 0 ? ` · faltam ${pts(falta)}` : ''}`}
                    </small>
                    <div className="peca-acoes">
                      <button type="button" aria-label={`Provar ${p.nome}`} aria-pressed={provando?.id === p.id} onClick={() => { setProvando(p); setAviso(''); animar('equipar'); }}>
                        Provar
                      </button>
                      {podeEditar && (
                        <button
                          type="button"
                          className="adquirir"
                          aria-label={`${texto} · ${p.nome}${tem ? '' : ` · ${preco} pontos`}`}
                          aria-busy={ocupado === p.id || undefined}
                          disabled={Boolean(ocupado) || emUso || (!tem && falta > 0)}
                          onClick={() => adquirir(p)}
                        >
                          {ocupado === p.id ? (tem ? 'Vestindo…' : 'Comprando…') : texto}
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="aviso-armario" role="status" aria-live="polite">{aviso}</p>
          {podeEditar ? (
            <button type="button" className="restaurar" disabled={Boolean(ocupado) || (!vestido[categoria] && !provando)} onClick={restaurar}>
              Restaurar {SLOTS[categoria].toLowerCase()} originais
            </button>
          ) : (
            <p className="nota">Na leitura coletiva dá para provar. Comprar e vestir fica com o representante.</p>
          )}
        </div>
      </div>
      {podeEditar && <PrecosCampanha />}
      <p className="nota">
        O Lá de {nome} é o que aparece no mapa da trilha. Pontos de peças são virtuais. Na escola, saldo e compras ficam no servidor, com cada compra aplicada uma única vez.
      </p>
    </section>
  );
}

/** Preços das peças como parâmetro da campanha. Quem já comprou mantém o preço pago. */
function PrecosCampanha() {
  const { estado, despachar, validar, anunciar } = useLoja();
  const [erro, setErro] = useState<Record<string, string>>({});
  return (
    <details className="precos-campanha">
      <summary>Preços da campanha (demonstração)</summary>
      <p className="nota">Mudar um preço vale para as próximas compras. Quem já comprou mantém o que pagou.</p>
      <ul>
        {PECAS.map(p => (
          <li key={p.id} className="campo">
            <label htmlFor={`preco-${p.id}`}>{p.nome} (pts)</label>
            <input
              id={`preco-${p.id}`}
              inputMode="numeric"
              defaultValue={precoDe(estado, p.id)}
              aria-invalid={Boolean(erro[p.id]) || undefined}
              aria-describedby={`preco-${p.id}-ajuda`}
              onBlur={e => {
                const preco = Number(e.target.value.trim());
                const acao = { tipo: 'definir_preco' as const, item: p.id, preco };
                const msg = validar(acao);
                setErro(x => ({ ...x, [p.id]: msg ?? '' }));
                if (!msg && preco !== precoDe(estado, p.id)) {
                  despachar(acao);
                  anunciar(`${p.nome} agora custa ${pts(preco)}.`);
                }
              }}
            />
            <small id={`preco-${p.id}-ajuda`} className={erro[p.id] ? 'erro' : ''}>{erro[p.id] || ' '}</small>
          </li>
        ))}
      </ul>
    </details>
  );
}
