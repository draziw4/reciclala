import { useId, useState, type FormEvent } from 'react';
import { caixa, situacaoProjeto, type Lancamento } from '../domain/estado';
import { formatarData, formatarReais, hojeISO, parseCentavos } from '../domain/regras';
import { Botao, Numero, Progresso, SemPermissao, Vazio, useEnvio } from '../components/Comum';
import { novoId, useLoja } from '../state/loja';

type Aba = 'venda' | 'reserva' | 'pagamento' | 'projeto';

function CampoValor({ id, rotulo, valor, setValor, erro, ajuda }: { id: string; rotulo: string; valor: string; setValor: (v: string) => void; erro?: string; ajuda: string }) {
  return (
    <div className={`campo ${erro ? 'com-erro' : ''}`}>
      <label htmlFor={id}>{rotulo}</label>
      <div className="campo-reais">
        <span aria-hidden="true">R$</span>
        <input id={id} inputMode="decimal" autoComplete="off" placeholder="0,00" value={valor} onChange={e => setValor(e.target.value)} aria-invalid={Boolean(erro) || undefined} aria-describedby={`${id}-ajuda`} />
      </div>
      <small id={`${id}-ajuda`} className={erro ? 'erro' : ''}>{erro ?? ajuda}</small>
    </div>
  );
}

function FormCaixa() {
  const { estado, validar } = useLoja();
  const uid = useId();
  const [aba, setAba] = useState<Aba>('venda');
  const [valor, setValor] = useState('');
  const [texto, setTexto] = useState('');
  const [projetoId, setProjetoId] = useState(estado.projetos[0]?.id ?? '');
  const [data, setData] = useState(hojeISO());
  const [erro, setErro] = useState<{ valor?: string; texto?: string; geral?: string }>({});
  const envio = useEnvio();
  const turma = estado.turma.nome;
  const cx = caixa(estado);

  const titulos: Record<Aba, string> = { venda: 'Venda recebida', reserva: 'Reservar para projeto', pagamento: 'Pagamento', projeto: 'Novo projeto' };

  function enviar(ev: FormEvent) {
    ev.preventDefault();
    const centavos = parseCentavos(valor);
    const e: typeof erro = {};
    if (centavos === null) e.valor = 'Informe um valor em reais, por exemplo 80,00.';
    if ((aba === 'venda' || aba === 'pagamento' || aba === 'projeto') && !texto.trim())
      e.texto = aba === 'projeto' ? 'Dê um nome escolhido pela turma.' : 'Descreva a finalidade.';
    if (e.valor || e.texto || centavos === null) {
      setErro(e);
      document.getElementById(e.valor ? `${uid}-valor` : `${uid}-texto`)?.focus();
      return;
    }
    const id = novoId();
    const reais = formatarReais(centavos);
    const projeto = estado.projetos.find(p => p.id === projetoId);
    const acao =
      aba === 'venda' ? ({ tipo: 'registrar_venda', id, centavos, data, descricao: texto } as const)
      : aba === 'reserva' ? ({ tipo: 'reservar', id, projetoId, centavos, data } as const)
      : aba === 'pagamento' ? ({ tipo: 'pagar', id, centavos, data, descricao: texto, projetoId: projetoId || undefined } as const)
      : ({ tipo: 'criar_projeto', id, nome: texto, metaCentavos: centavos } as const);
    const msg = validar(acao);
    if (msg) {
      setErro({ geral: msg });
      return;
    }
    setErro({});
    const sucesso =
      aba === 'venda' ? `Entrada de ${reais} registrada no caixa da ${turma}.`
      : aba === 'reserva' ? `${reais} reservados para ${projeto?.nome} · ${turma}.`
      : aba === 'pagamento' ? `Saída de ${reais} registrada no caixa da ${turma}.`
      : `Projeto “${texto.trim()}” criado com meta de ${reais}.`;
    void envio.executar(acao, sucesso, `O lançamento de ${reais} da ${turma} ficou pendente.`, () => {
      setValor('');
      setTexto('');
    });
  }

  return (
    <section className="cartao" aria-labelledby={`${uid}-t`}>
      <h2 id={`${uid}-t`}>Lançar no caixa</h2>
      <p className="form-turma">Lançando para <strong>{turma}</strong> · Livre agora: <strong className="num">{formatarReais(cx.livre)}</strong></p>
      <div className="abas" role="radiogroup" aria-label="Tipo de lançamento">
        {(Object.keys(titulos) as Aba[]).map(a => (
          <button key={a} type="button" role="radio" aria-checked={aba === a} className="aba" onClick={() => { setAba(a); setErro({}); envio.limpar(); }}>
            {titulos[a]}
          </button>
        ))}
      </div>
      <form onSubmit={enviar} noValidate>
        {aba === 'venda' && <p className="nota">Receita só entra aqui, com o valor efetivamente recebido na venda dos recicláveis.</p>}
        {aba === 'reserva' && <p className="nota">Reservar é uma destinação interna: o saldo total não muda, só o que fica livre.</p>}
        {aba === 'pagamento' && <p className="nota">A despesa acontece ao pagar. Se escolher um projeto, o valor sai primeiro da reserva dele.</p>}

        {(aba === 'reserva' || aba === 'pagamento') && (
          <div className="campo">
            <label htmlFor={`${uid}-proj`}>Projeto</label>
            <select id={`${uid}-proj`} value={projetoId} onChange={e => setProjetoId(e.target.value)}>
              {aba === 'pagamento' && <option value="">Sem projeto (sai do livre)</option>}
              {estado.projetos.map(p => <option key={p.id} value={p.id}>{p.nome}</option>)}
            </select>
          </div>
        )}
        {aba !== 'reserva' && (
          <div className={`campo ${erro.texto ? 'com-erro' : ''}`}>
            <label htmlFor={`${uid}-texto`}>{aba === 'projeto' ? 'Nome do projeto' : 'Finalidade'}</label>
            <input
              id={`${uid}-texto`}
              value={texto}
              onChange={e => setTexto(e.target.value)}
              placeholder={aba === 'venda' ? 'Venda de latinhas à cooperativa' : aba === 'projeto' ? 'Passeio de fim de ano' : 'Camisas do interclasse'}
              aria-invalid={Boolean(erro.texto) || undefined}
              aria-describedby={`${uid}-texto-ajuda`}
            />
            <small id={`${uid}-texto-ajuda`} className={erro.texto ? 'erro' : ''}>{erro.texto ?? ' '}</small>
          </div>
        )}
        <CampoValor id={`${uid}-valor`} rotulo={aba === 'projeto' ? 'Meta (custo estimado)' : aba === 'venda' ? 'Valor recebido' : 'Valor'} valor={valor} setValor={setValor} erro={erro.valor} ajuda="Use vírgula para os centavos." />
        {aba !== 'projeto' && (
          <div className="campo">
            <label htmlFor={`${uid}-data`}>Data</label>
            <input id={`${uid}-data`} type="date" value={data} max={hojeISO()} onChange={e => setData(e.target.value)} />
          </div>
        )}
        {erro.geral && <p className="erro-geral" role="alert">{erro.geral}</p>}
        <Botao type="submit" ocupado={envio.enviando} textoOcupado="Registrando…">
          {aba === 'venda' ? 'Registrar venda' : aba === 'reserva' ? 'Reservar valor' : aba === 'pagamento' ? 'Registrar pagamento' : 'Criar projeto'}
        </Botao>
        <envio.Falha />
      </form>
    </section>
  );
}

function linhaExtrato(l: Lancamento, nomeProjeto: (id?: string) => string) {
  if (l.tipo === 'venda') return { sinal: '+', classe: 'entrada', titulo: l.descricao, detalhe: 'Venda · entrada', valor: l.centavos };
  if (l.tipo === 'pagamento')
    return { sinal: '−', classe: 'saida', titulo: l.descricao, detalhe: l.projetoId ? `Pagamento · ${nomeProjeto(l.projetoId)}${l.daReserva ? ` · ${formatarReais(l.daReserva)} da reserva` : ''}` : 'Pagamento · saldo livre', valor: l.centavos };
  return {
    sinal: '↔',
    classe: 'interna',
    titulo: l.centavos > 0 ? `Reserva para ${nomeProjeto(l.projetoId)}` : `Reserva liberada de ${nomeProjeto(l.projetoId)}`,
    detalhe: 'Destinação interna · não altera o saldo',
    valor: Math.abs(l.centavos),
  };
}

export function Caixa() {
  const { estado, podeEditar } = useLoja();
  const cx = caixa(estado);
  const nome = (id?: string) => estado.projetos.find(p => p.id === id)?.nome ?? 'projeto';
  const extrato = [...estado.lancamentos].reverse();

  return (
    <section className="pagina" aria-labelledby="titulo-pagina">
      <div className="cabeca-secao">
        <div>
          <h1 id="titulo-pagina" tabIndex={-1}>Dinheiro da turma, decidido em conjunto</h1>
        </div>
      </div>

      <div className="numeros">
        <div className="numero"><span>Saldo total</span><strong className="num"><Numero>{formatarReais(cx.saldo)}</Numero></strong></div>
        <div className="numero numero-sol"><span>Reservado</span><strong className="num"><Numero>{formatarReais(cx.reservadoTotal)}</Numero></strong></div>
        <div className="numero numero-folha numero-destaque"><span>Livre para decidir</span><strong className="num"><Numero>{formatarReais(cx.livre)}</Numero></strong></div>
      </div>
      <p className="nota">Coletas e pontos não geram dinheiro. O caixa só recebe entradas de vendas registradas.</p>

      <section aria-labelledby="projetos-t" className="bloco">
        <h2 id="projetos-t">Projetos</h2>
        <div className="grade-cartoes">
          {estado.projetos.map(p => {
            const s = situacaoProjeto(estado, p, cx);
            return (
              <article key={p.id} className="cartao projeto">
                <h3>{p.nome}</h3>
                <dl>
                  <div><dt>Meta</dt><dd className="num">{formatarReais(p.metaCentavos)}</dd></div>
                  <div><dt>Reservado</dt><dd className="num">{formatarReais(s.reservado)}</dd></div>
                  <div><dt>Já gasto</dt><dd className="num">{formatarReais(s.gasto)}</dd></div>
                </dl>
                <Progresso valor={s.reservado + s.gasto} max={p.metaCentavos} rotulo={`Arrecadado para ${p.nome}`} />
                <p className="falta">{s.falta > 0 ? <>Faltam <strong className="num">{formatarReais(s.falta)}</strong></> : <strong>Meta alcançada</strong>}</p>
              </article>
            );
          })}
        </div>
      </section>

      <div className="grade-2 bloco">
        {podeEditar ? <FormCaixa /> : <SemPermissao oque="lançar vendas, reservas e pagamentos" />}
        <section aria-labelledby="extrato-t">
          <h2 id="extrato-t">Extrato</h2>
          {extrato.length === 0 ? (
            <Vazio titulo="Nenhum lançamento ainda.">
              <p>Quando a turma vender os recicláveis, registre o valor recebido como a primeira entrada.</p>
            </Vazio>
          ) : (
            <ul className="extrato">
              {extrato.map(l => {
                const x = linhaExtrato(l, nome);
                return (
                  <li key={l.id} className={`mov mov-${x.classe}`}>
                    <div>
                      <strong>{x.titulo}</strong>
                      <span>{formatarData(l.data)} · {x.detalhe}</span>
                    </div>
                    <b className="num">{x.sinal} {formatarReais(x.valor)}</b>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
}
