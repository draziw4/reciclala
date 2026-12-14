import { useEffect } from 'react';
import { CAMPANHA } from '../domain/campanha';
import { faseAtual } from '../domain/estado';
import { formatarData, formatarDataExtensa, formatarKg } from '../domain/regras';
import { Botao, Selo, Vazio } from '../components/Comum';
import { useLoja } from '../state/loja';

export function Conquistas() {
  const { estado } = useLoja();
  const f = faseAtual(estado);
  const faltam = CAMPANHA.stages.length - 1 - f;
  return (
    <section className="pagina" aria-labelledby="titulo-pagina">
      <div className="cabeca-secao">
        <div>
          <h1 id="titulo-pagina" tabIndex={-1}>Certificados da turma</h1>
        </div>
      </div>
      {estado.certificados.length === 0 ? (
        <Vazio
          titulo="O primeiro certificado chega ao concluir a trilha."
          acao={<a className="btn btn-primario" href="#/trilha">Ver a trilha</a>}
        >
          <p>{faltam === 1 ? 'Falta 1 fase' : `Faltam ${faltam} fases`} até o {CAMPANHA.stages.at(-1)!.name}.</p>
        </Vazio>
      ) : (
        <ul className="grade-cartoes lista-certificados">
          {estado.certificados.map(c => (
            <li key={c.id} className="cartao certificado-cartao">
              <img src="efeitos/medalha.svg" alt="" width={64} height={77} />
              <div>
                {c.demonstracao && <Selo tom="sol">PRÉVIA · DEMONSTRAÇÃO</Selo>}
                <h2>{c.marcoNome}</h2>
                <p>{c.turma} · {c.escola}</p>
                <p className="num">{formatarKg(c.gramas)} confirmados · emitido em {formatarData(c.emitidoEm)}</p>
                <div className="linha-botoes">
                  <a className="btn btn-secundario" href={`#/certificado/${c.id}`}>Visualizar</a>
                  <a className="btn btn-contorno" href={`#/certificado/${c.id}?imprimir`}>Imprimir</a>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function CertificadoPagina({ id, imprimir }: { id: string; imprimir: boolean }) {
  const { estado } = useLoja();
  const c = estado.certificados.find(x => x.id === id);
  useEffect(() => {
    if (!c || !imprimir) return;
    const t = setTimeout(() => window.print(), 400);
    return () => clearTimeout(t);
  }, [c, imprimir]);
  if (!c)
    return (
      <section className="pagina">
        <h1 id="titulo-pagina" tabIndex={-1}>Certificado não encontrado</h1>
        <a className="btn btn-secundario" href="#/conquistas">Voltar para Conquistas</a>
      </section>
    );

  return (
    <section className="pagina pagina-certificado">
      <div className="nao-imprimir linha-botoes">
        <a className="btn btn-contorno" href="#/conquistas">← Conquistas</a>
        <Botao type="button" variante="secundario" onClick={() => window.print()}>Imprimir certificado</Botao>
      </div>
      <article className="certificado" aria-labelledby="titulo-pagina">
        {c.demonstracao && <p className="cert-demo">PRÉVIA DE DEMONSTRAÇÃO · dados fictícios · sem validade</p>}
        <img src="efeitos/medalha.svg" alt="" width={88} height={106} />
        <small>RECICLALÁ · {c.campanhaNome.toUpperCase()}</small>
        <h1 id="titulo-pagina" tabIndex={-1}>Certificado de conquista</h1>
        <p className="cert-texto">
          A <strong>{c.turma}</strong> da <strong>{c.escola}</strong> chegou ao <strong>{c.marcoNome}</strong> com{' '}
          <strong className="num">{formatarKg(c.gramas)} de recicláveis confirmados</strong> ({c.pontos} pontos).
        </p>
        <footer>
          <span>{formatarDataExtensa(c.emitidoEm)}</span>
          <span>Emissor: {c.emissor}</span>
          <span className="cert-id">Código {c.id}</span>
        </footer>
      </article>
    </section>
  );
}
