import { useState } from 'react';
import { CAMPANHA } from '../domain/campanha';
import { gramasConfirmadas, gramasPendentes, pontosAtuais } from '../domain/estado';
import { formatarKg, formatarPontos } from '../domain/regras';
import { FormColeta, LinhaColeta } from '../components/Coleta';
import { Botao, Numero, SemPermissao, Vazio } from '../components/Comum';
import { useLoja } from '../state/loja';

function Regras() {
  const { estado, podeEditar, validar, despachar, anunciar } = useLoja();
  const [taxa, setTaxa] = useState(String(estado.taxa));
  const [erro, setErro] = useState('');
  return (
    <section className="cartao regras" aria-labelledby="regras-titulo">
      <h2 id="regras-titulo">Regra da campanha</h2>
      <p>
        pontos = piso(gramas confirmadas × taxa ÷ 1000). Hoje: <strong className="num">{estado.taxa} pontos por kg</strong>. Coletas fracionadas somam.
      </p>
      {podeEditar && (
        <form
          onSubmit={e => {
            e.preventDefault();
            const n = Number(taxa);
            const acao = { tipo: 'definir_taxa', taxa: n } as const;
            const msg = validar(acao);
            setErro(msg ?? '');
            if (msg) return;
            despachar(acao);
            anunciar(`Taxa da campanha ajustada para ${n} pontos por kg.`);
          }}
          noValidate
        >
          <div className={`campo ${erro ? 'com-erro' : ''}`}>
            <label htmlFor="taxa">Pontos por kg (demonstração)</label>
            <div className="linha-campo">
              <input id="taxa" inputMode="numeric" value={taxa} onChange={e => setTaxa(e.target.value)} aria-invalid={Boolean(erro) || undefined} aria-describedby="taxa-ajuda" />
              <Botao type="submit" variante="contorno">Aplicar taxa</Botao>
            </div>
            <small id="taxa-ajuda" className={erro ? 'erro' : ''}>{erro || 'Na integração, a taxa e os marcos vêm da configuração da campanha.'}</small>
          </div>
        </form>
      )}
      <p className="nota">
        Quem confere a pesagem e como ela é comprovada ainda serão definidos pela escola. Nesta demonstração, a conferência é um controle separado.
      </p>
    </section>
  );
}

export function Coletas() {
  const { estado, podeEditar, podeConferir } = useLoja();
  const lista = [...estado.coletas].sort((a, b) => (b.data + b.registradaEm).localeCompare(a.data + a.registradaEm));

  return (
    <section className="pagina" aria-labelledby="titulo-pagina">
      <div className="cabeca-secao">
        <div>
          <h1 id="titulo-pagina" tabIndex={-1}>Pesagens da turma</h1>
        </div>
      </div>

      <div className="numeros">
        <div className="numero numero-folha"><span>Confirmado</span><strong className="num"><Numero>{formatarKg(gramasConfirmadas(estado))}</Numero></strong></div>
        <div className="numero numero-sol"><span>Em conferência</span><strong className="num"><Numero>{formatarKg(gramasPendentes(estado))}</Numero></strong></div>
        <div className="numero"><span>Pontos</span><strong className="num"><Numero>{formatarPontos(pontosAtuais(estado))}</Numero></strong></div>
      </div>

      <div className="grade-2">
        <div>
          {podeEditar ? (
            <section className="cartao" aria-labelledby="nova-coleta">
              <h2 id="nova-coleta">Nova coleta</h2>
              <FormColeta />
            </section>
          ) : (
            <SemPermissao oque="registrar coletas" />
          )}
          <Regras />
        </div>

        <section aria-labelledby="historico">
          <h2 id="historico">Histórico</h2>
          {lista.length === 0 ? (
            <Vazio titulo="Nenhuma coleta ainda.">
              <p>Pese os recicláveis separados pela turma e registre o peso líquido em kg.</p>
              {podeEditar && <p>Comece pelo formulário <strong>Nova coleta</strong>.</p>}
            </Vazio>
          ) : (
            <ul className="lista-coletas">
              {lista.map(c => <LinhaColeta key={c.id} coleta={c} demo={CAMPANHA.demo && podeConferir} />)}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
}
