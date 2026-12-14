import { useId, useState, type FormEvent } from 'react';
import { MATERIAIS, nomeDoAluno, ROTULO_SITUACAO, type Coleta, type Material } from '../domain/estado';
import { formatarData, formatarKg, hojeISO, parseGramas } from '../domain/regras';
import { novoId, useLoja } from '../state/loja';
import { Botao, Selo, useEnvio } from './Comum';

const TOM = { em_conferencia: 'sol', confirmada: 'folha', precisa_ajuste: 'radiante' } as const;

export function SeloSituacao({ situacao }: { situacao: Coleta['situacao'] }) {
  return <Selo tom={TOM[situacao]}>{ROTULO_SITUACAO[situacao]}</Selo>;
}

/** Formulário de registro (ou correção) de coleta. Erros ao lado do campo, valores preservados. */
export function FormColeta({ compacto, corrigir, aoConcluir }: { compacto?: boolean; corrigir?: Coleta; aoConcluir?: () => void }) {
  const { estado } = useLoja();
  const uid = useId();
  const [material, setMaterial] = useState<Material>(corrigir?.material ?? 'Misto seco');
  const [aluno, setAluno] = useState(corrigir?.aluno ?? estado.perfil);
  const [data, setData] = useState(corrigir?.data ?? hojeISO());
  const [peso, setPeso] = useState(corrigir ? (corrigir.gramas / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 3 }) : '');
  const [erros, setErros] = useState<{ peso?: string; data?: string }>({});
  const envio = useEnvio();
  const [idRegistro, setIdRegistro] = useState(novoId);
  const turma = estado.turma.nome;

  function enviar(ev: FormEvent) {
    ev.preventDefault();
    const gramas = parseGramas(peso);
    const novos: typeof erros = {};
    if (gramas === null) novos.peso = 'Informe o peso líquido em kg, com até três casas decimais. Exemplo: 1,250.';
    if (!data || data > hojeISO()) novos.data = 'Escolha a data da pesagem (hoje ou antes).';
    setErros(novos);
    if (novos.peso || novos.data || gramas === null) {
      document.getElementById(novos.peso ? `${uid}-peso` : `${uid}-data`)?.focus();
      return;
    }
    const kg = formatarKg(gramas);
    const quem = nomeDoAluno(estado, aluno) ?? 'aluno';
    if (corrigir) {
      void envio.executar(
        { tipo: 'corrigir_coleta', id: corrigir.id, material, gramas, data },
        `Coleta corrigida para ${kg} e reenviada para conferência · ${turma}.`,
        `A correção de ${kg} da ${turma} ficou pendente.`,
        aoConcluir,
      );
      return;
    }
    void envio.executar(
      { tipo: 'registrar_coleta', id: idRegistro, material, gramas, data, agora: new Date().toISOString(), aluno },
      `Coleta de ${kg} de ${quem} registrada para a ${turma}. Os pontos entram após a conferência.`,
      `A coleta de ${kg} da ${turma} ainda não foi registrada.`,
      () => {
        setPeso('');
        setIdRegistro(novoId());
        aoConcluir?.();
      },
    );
  }

  return (
    <form className={`form-coleta ${compacto ? 'compacto' : ''}`} onSubmit={enviar} noValidate>
      {!compacto && (
        <p className="form-turma">
          Registrando para <strong>{turma}</strong>
        </p>
      )}
      <div className="campos">
        {!corrigir && (
          <div className="campo">
            <label htmlFor={`${uid}-aluno`}>Quem fez a entrega</label>
            <select id={`${uid}-aluno`} value={aluno} onChange={e => setAluno(e.target.value)} aria-describedby={`${uid}-aluno-ajuda`}>
              {estado.alunos.map(a => <option key={a.id} value={a.id}>{a.nome}</option>)}
            </select>
            <small id={`${uid}-aluno-ajuda`}>Recebe os pontos individuais. A turma soma todas as entregas.</small>
          </div>
        )}
        <div className={`campo ${erros.peso ? 'com-erro' : ''}`}>
          <label htmlFor={`${uid}-peso`}>Peso líquido (kg)</label>
          <input
            id={`${uid}-peso`}
            inputMode="decimal"
            autoComplete="off"
            placeholder="1,250"
            value={peso}
            onChange={e => setPeso(e.target.value)}
            aria-invalid={Boolean(erros.peso) || undefined}
            aria-describedby={`${uid}-peso-ajuda`}
          />
          <small id={`${uid}-peso-ajuda`} className={erros.peso ? 'erro' : ''}>
            {erros.peso ?? 'Use vírgula: 1,250 kg. Desconte o peso da caixa.'}
          </small>
        </div>
        {!compacto && (
          <>
            <div className="campo">
              <label htmlFor={`${uid}-mat`}>Material</label>
              <select id={`${uid}-mat`} value={material} onChange={e => setMaterial(e.target.value as Material)}>
                {MATERIAIS.map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className={`campo ${erros.data ? 'com-erro' : ''}`}>
              <label htmlFor={`${uid}-data`}>Data da pesagem</label>
              <input id={`${uid}-data`} type="date" value={data} max={hojeISO()} onChange={e => setData(e.target.value)} aria-invalid={Boolean(erros.data) || undefined} aria-describedby={`${uid}-data-ajuda`} />
              <small id={`${uid}-data-ajuda`} className={erros.data ? 'erro' : ''}>{erros.data ?? ' '}</small>
            </div>
          </>
        )}
      </div>
      <Botao type="submit" ocupado={envio.enviando} textoOcupado={corrigir ? 'Reenviando…' : 'Registrando…'}>
        {corrigir ? 'Reenviar para conferência' : 'Registrar coleta'}
      </Botao>
      <envio.Falha />
    </form>
  );
}

/**
 * Depois da conferência o controle some. O foco vai para a linha da coleta (em Coletas)
 * ou para o nome da fase (na Trilha), para quem usa teclado não voltar ao topo da página.
 */
function focarAposConferir(id: string) {
  requestAnimationFrame(() => {
    const alvo = document.getElementById(`coleta-${id}`) ?? document.getElementById('fase-nome');
    if (alvo) { alvo.setAttribute('tabindex', '-1'); alvo.focus(); }
  });
}

/** Controle de conferência separado, apenas na demonstração. */
export function ConferenciaDemo({ coleta }: { coleta: Coleta }) {
  const { estado } = useLoja();
  const envio = useEnvio();
  const [ajuste, setAjuste] = useState(false);
  const [obs, setObs] = useState('');
  const kg = formatarKg(coleta.gramas);
  const t = estado.turma.nome;
  const agora = () => new Date().toISOString();

  return (
    <div className="conferencia" aria-label={`Conferência simulada da coleta de ${kg}`} role="group">
      <span className="conferencia-rotulo">Conferência · demo</span>
      {!ajuste ? (
        <div className="linha-botoes">
          <Botao
            type="button"
            variante="secundario"
            ocupado={envio.enviando}
            textoOcupado="Confirmando…"
            onClick={() => envio.executar({ tipo: 'conferir', id: coleta.id, resultado: 'confirmada', agora: agora() }, `Coleta de ${kg} confirmada · ${t}.`, `A confirmação de ${kg} ficou pendente.`, () => focarAposConferir(coleta.id))}
          >
            Confirmar {kg}
          </Botao>
          <Botao type="button" variante="contorno" disabled={envio.enviando} onClick={() => setAjuste(true)}>
            Pedir ajuste
          </Botao>
        </div>
      ) : (
        <form
          className="ajuste"
          onSubmit={e => {
            e.preventDefault();
            void envio.executar(
              { tipo: 'conferir', id: coleta.id, resultado: 'precisa_ajuste', observacao: obs.trim() || 'Conferir a pesagem.', agora: agora() },
              `Coleta de ${kg} marcada como “Precisa de ajuste” · ${t}.`,
              'O pedido de ajuste ficou pendente.',
              () => focarAposConferir(coleta.id),
            );
          }}
        >
          <label htmlFor={`obs-${coleta.id}`}>O que precisa ser ajustado?</label>
          <input id={`obs-${coleta.id}`} value={obs} onChange={e => setObs(e.target.value)} placeholder="Ex.: pesar sem a caixa" />
          <div className="linha-botoes">
            <Botao type="submit" variante="secundario" ocupado={envio.enviando} textoOcupado="Enviando…">Enviar ajuste</Botao>
            <Botao type="button" variante="texto" onClick={() => setAjuste(false)}>Cancelar</Botao>
          </div>
        </form>
      )}
      <envio.Falha />
    </div>
  );
}

export function LinhaColeta({ coleta, demo }: { coleta: Coleta; demo: boolean }) {
  const { podeEditar, estado } = useLoja();
  const quem = nomeDoAluno(estado, coleta.aluno);
  const [corrigindo, setCorrigindo] = useState(false);
  return (
    <li id={`coleta-${coleta.id}`} className={`coleta coleta-${coleta.situacao}`}>
      <div className="coleta-topo">
        <div>
          <strong className="coleta-peso num">{formatarKg(coleta.gramas)}</strong>
          <span className="coleta-meta">{coleta.material} · {formatarData(coleta.data)}{quem ? ` · ${quem}` : ''}</span>
        </div>
        <SeloSituacao situacao={coleta.situacao} />
      </div>
      {coleta.situacao === 'precisa_ajuste' && (
        <p className="coleta-obs">
          <strong>Ajuste pedido:</strong> {coleta.observacao}
        </p>
      )}
      {coleta.situacao === 'em_conferencia' && demo && <ConferenciaDemo coleta={coleta} />}
      {coleta.situacao === 'precisa_ajuste' && podeEditar &&
        (corrigindo ? (
          <FormColeta corrigir={coleta} aoConcluir={() => setCorrigindo(false)} />
        ) : (
          <Botao type="button" variante="contorno" onClick={() => setCorrigindo(true)}>Corrigir pesagem</Botao>
        ))}
    </li>
  );
}
