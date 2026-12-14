import { useState } from 'react';
import { CAMPANHA } from '../domain/campanha';
import { faseAtual, gramasConfirmadas, gramasPendentes, nomeDoAluno, pontosAtuais } from '../domain/estado';
import { formatarKg } from '../domain/regras';
import { ConferenciaDemo, FormColeta } from '../components/Coleta';
import { Numero, Progresso, Selo } from '../components/Comum';
import { Ilha } from '../components/Ilha';
import { useLoja } from '../state/loja';

export function Trilha() {
  const { estado, podeEditar, podeConferir, perfilAtivo } = useLoja();
  const [selecionada, setSelecionada] = useState<number | null>(null);
  const stages = CAMPANHA.stages;
  const f = faseAtual(estado);
  const pts = pontosAtuais(estado);
  const prox = stages[f + 1];
  const pendentes = estado.coletas.filter(c => c.situacao === 'em_conferencia');
  const cert = estado.certificados[0];

  return (
    <section className="pagina" aria-labelledby="titulo-pagina">
      <div className="cabeca-secao">
        <div>
          <h1 id="titulo-pagina" tabIndex={-1}>Ilha da coleta</h1>
        </div>
        <div className="cabeca-selos">
          {perfilAtivo && <a className="selo selo-papel selo-link" href="#/armario">Lá de {nomeDoAluno(estado, perfilAtivo)} · trocar visual</a>}
          <Selo tom="papel">{estado.taxa} pontos por kg</Selo>
        </div>
      </div>

      <div className="jornada">
        <aside className="painel-fase" aria-labelledby="fase-nome">
          <span className="rotulo rotulo-acao">FASE {f + 1} DE {stages.length}</span>
          <h2 id="fase-nome">{stages[f].name}</h2>
          <p className="missao"><strong>Missão:</strong> {stages[f].mission}</p>

          <div className="placar">
            <strong className="num"><Numero largura="10ch">{prox ? `${pts} de ${prox.points} pontos` : `${pts} pontos`}</Numero></strong>
            <span className="num"><Numero>{formatarKg(gramasConfirmadas(estado))}</Numero> confirmados</span>
          </div>
          {prox ? (
            <>
              <Progresso valor={pts} max={prox.points} rotulo={`Progresso até ${prox.name}`} />
              <p className="falta">Faltam <strong className="num">{prox.points - pts} pontos</strong> para {prox.name}.</p>
            </>
          ) : (
            <p className="concluida">
              <img src="efeitos/medalha.svg" alt="" width={40} height={40} /> Trilha concluída
            </p>
          )}

          {estado.faseCelebrada < f && (
            <a className="liberada-aviso" href="#mapa-trilha" onClick={e => { e.preventDefault(); document.getElementById('mapa-trilha')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); (document.querySelector('.ilha-caminhar') as HTMLElement | null)?.focus({ preventScroll: true }); }}>
              <strong>Nova fase liberada!</strong> Leve o Lá até {stages[f].name} no mapa ↓
            </a>
          )}

          {pendentes.length > 0 && (
            <div className="pendente" role="status">
              <strong className="num">Em conferência · {formatarKg(gramasPendentes(estado))}</strong>
              <span>O mapa fica no marco atual até a confirmação.</span>
            </div>
          )}

          {podeEditar ? (
            <>
              <h3 className="sub">Registrar coleta da {estado.turma.nome}</h3>
              <FormColeta compacto />
              <p className="nota">Material e data completos ficam em <a href="#/coletas">Coletas</a>.</p>
            </>
          ) : null}

          {podeConferir && pendentes.map(c => <ConferenciaDemo key={c.id} coleta={c} />)}

          {cert && (
            <a className="btn btn-secundario certificado-link" href={`#/certificado/${cert.id}`}>Ver certificado</a>
          )}
        </aside>

        <div className="mapa-area" id="mapa-trilha">
          <Ilha fase={f} pontos={pts} selecionada={selecionada} onSelecionar={setSelecionada} />
        </div>

        <div className="lista-fases">
          <h2 className="h-lista">Fases e metas</h2>
          <ol>
            {stages.map((s, i) => {
              const st = i < f ? 'concluida' : i === f ? 'atual' : 'futura';
              return (
                <li key={s.name} className={`fase-item fase-${st}`}>
                  <span className="fase-icone" aria-hidden="true">{st === 'concluida' ? '✓' : st === 'atual' ? i + 1 : '🔒'}</span>
                  <div>
                    <strong>{s.name}</strong> <span className="num fase-pts">· {s.points} pts</span>
                    <span className="sr-only"> · {st}</span>
                    <p>{s.mission}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
