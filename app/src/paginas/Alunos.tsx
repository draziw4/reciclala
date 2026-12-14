import { useEffect, useRef, useState } from 'react';
import { Botao } from '../components/Comum';
import { useLoja } from '../state/loja';

export function Alunos() {
  const { conta, entrando, podeEditar, podeConferir } = useLoja();
  if (!podeEditar && !podeConferir) return <section className="pagina">
    <h1 id="titulo-pagina" tabIndex={-1}>Alunos</h1>
    <p>{entrando ? 'Verificando a conta…' : 'O cadastro é feito pelo representante ou pela professora.'}</p>
    {!conta && !entrando && <a className="btn btn-contorno" href="#/entrar">Entrar</a>}
  </section>;
  return <GestaoAlunos key={conta?.id} />;
}

function GestaoAlunos() {
  const { estado, cadastrarAluno, anunciar } = useLoja();
  const tituloAcesso = useRef<HTMLHeadingElement>(null);
  const [apelido, setApelido] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  const [acesso, setAcesso] = useState<Awaited<ReturnType<typeof cadastrarAluno>> | null>(null);
  const [copiado, setCopiado] = useState(false);
  // anuncia só o nome; usuário e senha ficam na tela, sem leitura automática em voz alta
  useEffect(() => {
    if (!acesso) return;
    anunciar(`Acesso de ${acesso.aluno.nome} gerado. Usuário e senha estão logo abaixo do formulário.`);
    tituloAcesso.current?.focus();
  }, [acesso, anunciar]);

  return <section className="pagina" aria-labelledby="titulo-pagina">
    <div className="cabeca-secao"><div>
      <h1 id="titulo-pagina" tabIndex={-1}>Alunos da turma</h1>
      <p>{estado.turma.nome} · {estado.turma.escola}</p>
    </div></div>
    <div className="grade-2">
      <section className="cartao" aria-labelledby="novo-aluno">
        <h2 id="novo-aluno">Novo aluno</h2>
        <p>Use apenas um apelido de teste. O aluno poderá entrar e vestir o próprio Lá.</p>
        <form onSubmit={async e => {
          e.preventDefault();
          if (ocupado) return;
          setOcupado(true); setErro('');
          try {
            const resultado = await cadastrarAluno(apelido);
            setAcesso(resultado); setApelido(''); setCopiado(false);
          } catch (e) { setErro((e as Error).message); }
          finally { setOcupado(false); }
        }}>
          <div className="campo">
            <label htmlFor="apelido-aluno">Apelido do aluno</label>
            <input id="apelido-aluno" value={apelido} onChange={e => setApelido(e.target.value)} autoComplete="off"
              placeholder="Ex.: Sol" required minLength={2} maxLength={30} aria-invalid={Boolean(erro) || undefined}
              aria-describedby="apelido-aluno-ajuda" />
            <small id="apelido-aluno-ajuda" className={erro ? 'erro' : ''}>{erro || 'De 2 a 30 caracteres. Nada de nome completo.'}</small>
          </div>
          {erro && <p className="sr-only" role="alert">{erro}</p>}
          <Botao type="submit" ocupado={ocupado} textoOcupado="Gerando acesso…">Cadastrar e gerar acesso</Botao>
        </form>
        {acesso && <div className="acesso-gerado">
          <h3 ref={tituloAcesso} tabIndex={-1}>Acesso de {acesso.aluno.nome} gerado</h3>
          <p>Entregue estes dados só ao aluno. A senha não aparece na lista depois que você sair desta tela.</p>
          <dl><dt>Usuário</dt><dd><code>{acesso.usuario}</code></dd>
            <dt>Senha de teste</dt><dd><code>{acesso.senha}</code></dd></dl>
          <button type="button" className="btn btn-contorno" onClick={async () => {
            try { await navigator.clipboard.writeText('Usuário: ' + acesso.usuario + '\nSenha: ' + acesso.senha); setCopiado(true); }
            catch { setCopiado(false); }
          }}>{copiado ? 'Acesso copiado' : 'Copiar acesso'}</button>
        </div>}
      </section>
      <section aria-labelledby="lista-alunos">
        <h2 id="lista-alunos">Alunos cadastrados</h2>
        <ul className="lista-coletas">
          {estado.alunos.map(aluno => <li key={aluno.id} className="coleta">
            <div className="coleta-topo"><div><strong>{aluno.nome}</strong><span className="coleta-meta">Usuário: {aluno.id}</span></div></div>
          </li>)}
        </ul>
        <p className="nota">Sem saldos nesta lista: cada estudante vê só os próprios pontos no Guarda-roupa.</p>
        <p>O aluno já aparece em <strong>Quem fez a entrega?</strong> na tela <a href="#/coletas">Coletas</a>.</p>
      </section>
    </div>
  </section>;
}
