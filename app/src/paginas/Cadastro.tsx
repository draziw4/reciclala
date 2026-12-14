import { useId, useState, type FormEvent } from 'react';
import { validarCadastro, type Cadastro as DadosCadastro } from '../domain/estado';
import { parseCentavos } from '../domain/regras';
import { Botao, useEnvio } from '../components/Comum';
import { useLoja } from '../state/loja';

const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

type Erros = ReturnType<typeof validarCadastro> & { aceite?: string };

function Campo({ id, rotulo, erro, ajuda, children }: { id: string; rotulo: string; erro?: string; ajuda?: string; children: React.ReactNode }) {
  return (
    <div className={`campo ${erro ? 'com-erro' : ''}`}>
      <label htmlFor={id}>{rotulo}</label>
      {children}
      <small id={`${id}-ajuda`} className={erro ? 'erro' : ''}>{erro ?? ajuda ?? ' '}</small>
    </div>
  );
}

export function Cadastro() {
  const { estado } = useLoja();
  const uid = useId();
  const envio = useEnvio();
  const [d, setD] = useState({ escola: '', cidade: '', uf: '', turma: '', responsavel: '', contato: '', projetoNome: '', projetoMeta: '' });
  const [aceite, setAceite] = useState(false);
  const [erros, setErros] = useState<Erros>({});
  const [pronto, setPronto] = useState<string | null>(null);
  const set = (k: keyof typeof d) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setD({ ...d, [k]: e.target.value });
  const id = (k: string) => `${uid}-${k}`;
  const prop = (k: keyof Erros) => ({ id: id(k), 'aria-invalid': Boolean(erros[k]) || undefined, 'aria-describedby': `${id(k)}-ajuda` });

  function enviar(ev: FormEvent) {
    ev.preventDefault();
    const temProjeto = Boolean(d.projetoNome.trim() || d.projetoMeta.trim());
    const meta = temProjeto ? parseCentavos(d.projetoMeta) ?? -1 : 0;
    const cadastro: DadosCadastro = {
      escola: d.escola, cidade: d.cidade, uf: d.uf, turma: d.turma, responsavel: d.responsavel, contato: d.contato,
      projeto: temProjeto ? { nome: d.projetoNome || 'Projeto da turma', metaCentavos: meta } : undefined,
    };
    const e: Erros = validarCadastro(cadastro);
    if (!aceite) e.aceite = 'Confirme que a escola autorizou o cadastro da turma.';
    setErros(e);
    const primeiro = (['escola', 'cidade', 'uf', 'turma', 'responsavel', 'contato', 'projetoMeta', 'aceite'] as const).find(k => e[k]);
    if (primeiro) {
      document.getElementById(id(primeiro))?.focus();
      return;
    }
    const nome = /^turma\b/i.test(d.turma.trim()) ? d.turma.trim() : `Turma ${d.turma.trim()}`;
    void envio.executar(
      { tipo: 'cadastrar_turma', cadastro, agora: new Date().toISOString() },
      `${nome} cadastrada na ${d.escola.trim()}. A trilha começa no Portão da escola.`,
      `O cadastro da ${nome} ainda não foi concluído.`,
      () => {
        setPronto(nome);
        requestAnimationFrame(() => document.getElementById('titulo-pagina')?.focus());
      },
    );
  }

  if (pronto)
    return (
      <section className="pagina cadastro-ok" aria-labelledby="titulo-pagina">
        <img src="mascote/salto.png" alt="" width={200} height={200} />
        <div>
          <h1 id="titulo-pagina" tabIndex={-1}>{pronto} está na ilha!</h1>
          <p>O Lá espera vocês no Portão da escola. O próximo passo é registrar a primeira coleta.</p>
          <div className="linha-botoes">
            <a className="btn btn-primario" href="#/coletas">Registrar a primeira coleta</a>
            <a className="btn btn-contorno" href="#/trilha">Ver a trilha</a>
          </div>
        </div>
      </section>
    );

  return (
    <section className="pagina cadastro" aria-labelledby="titulo-pagina">
      <div className="cadastro-intro">
        <h1 id="titulo-pagina" tabIndex={-1}>Leve sua turma para a Ilha da coleta</h1>
        <p>Uma conta por turma, administrada por um representante. Não pedimos dados dos alunos: no app, eles aparecem só por apelido.</p>
        <ul className="cadastro-lista">
          <li>Trilha com seis fases e missões</li>
          <li>Registro e conferência das coletas</li>
          <li>Caixa da turma com projetos</li>
          <li>Certificado ao concluir a trilha</li>
        </ul>
        <img className="cadastro-la" src="mascote/frente.png" alt="" width={220} height={220} />
      </div>

      <form className="cartao cadastro-form" onSubmit={enviar} noValidate>
        <fieldset>
          <legend>Escola</legend>
          <Campo id={id('escola')} rotulo="Nome da escola" erro={erros.escola}>
            <input {...prop('escola')} value={d.escola} onChange={set('escola')} autoComplete="organization" placeholder="Escola Municipal Horizonte" />
          </Campo>
          <div className="linha-2">
            <Campo id={id('cidade')} rotulo="Cidade" erro={erros.cidade}>
              <input {...prop('cidade')} value={d.cidade} onChange={set('cidade')} autoComplete="address-level2" />
            </Campo>
            <Campo id={id('uf')} rotulo="UF" erro={erros.uf}>
              <select {...prop('uf')} value={d.uf} onChange={set('uf')} autoComplete="address-level1">
                <option value="">Escolha</option>
                {UFS.map(u => <option key={u}>{u}</option>)}
              </select>
            </Campo>
          </div>
        </fieldset>

        <fieldset>
          <legend>Turma</legend>
          <Campo id={id('turma')} rotulo="Turma" erro={erros.turma} ajuda="Ex.: 3º A, 9º ano B.">
            <input {...prop('turma')} value={d.turma} onChange={set('turma')} />
          </Campo>
          <Campo id={id('responsavel')} rotulo="Quem acompanha a turma" erro={erros.responsavel} ajuda="Aparece como emissor do certificado. Ex.: Coordenação pedagógica.">
            <input {...prop('responsavel')} value={d.responsavel} onChange={set('responsavel')} />
          </Campo>
          <Campo id={id('contato')} rotulo="E-mail institucional do professor responsável" erro={erros.contato} ajuda="Para avisos da campanha. Na demonstração, fica só neste navegador.">
            <input {...prop('contato')} type="email" inputMode="email" autoComplete="email" value={d.contato} onChange={set('contato')} />
          </Campo>
        </fieldset>

        <fieldset>
          <legend>Primeiro projeto <span className="opcional">(opcional)</span></legend>
          <div className="linha-2">
            <Campo id={id('projetoNome')} rotulo="Nome escolhido pela turma">
              <input id={id('projetoNome')} value={d.projetoNome} onChange={set('projetoNome')} placeholder="Camisas do interclasse" />
            </Campo>
            <Campo id={id('projetoMeta')} rotulo="Meta (R$)" erro={erros.projetoMeta}>
              <input {...prop('projetoMeta')} inputMode="decimal" value={d.projetoMeta} onChange={set('projetoMeta')} placeholder="360,00" />
            </Campo>
          </div>
        </fieldset>

        <div className={`campo aceite ${erros.aceite ? 'com-erro' : ''}`}>
          <label className="alternador">
            <input id={id('aceite')} type="checkbox" checked={aceite} onChange={e => setAceite(e.target.checked)} aria-invalid={Boolean(erros.aceite) || undefined} aria-describedby={`${id('aceite')}-ajuda`} />
            <span>A escola autorizou o cadastro desta turma na campanha.</span>
          </label>
          <small id={`${id('aceite')}-ajuda`} className={erros.aceite ? 'erro' : ''}>{erros.aceite ?? ' '}</small>
        </div>

        {estado.coletas.length + estado.lancamentos.length > 0 && (
          <p className="aviso-leitura">
            <strong>Demonstração:</strong> este navegador guarda uma turma por vez. Cadastrar a nova turma substitui os dados da {estado.turma.nome}.
          </p>
        )}
        <Botao type="submit" ocupado={envio.enviando} textoOcupado="Cadastrando…">Cadastrar turma</Botao>
        <envio.Falha />
      </form>
    </section>
  );
}
