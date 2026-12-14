import { useState } from 'react';
import { useLoja } from '../state/loja';
import { Botao } from '../components/Comum';
import { DEMO_ESTATICA, SENHA_DEMO } from '../state/pilotoEstatico';

const ATALHOS = [
  { usuario: 'bia', rotulo: 'Bia', papel: 'Estudante: guarda-roupa e pontos próprios' },
  { usuario: 'caio', rotulo: 'Caio', papel: 'Representante: coletas, caixa e alunos' },
  { usuario: 'nina', rotulo: 'Nina', papel: 'Docente: confere as pesagens' },
];

export function Entrar() {
  const { conta, entrar } = useLoja();
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState('');
  return <section className="pagina pagina-entrar">
    <div className="cartao">
      <h1 id="titulo-pagina" tabIndex={-1}>Entrar na Reciclalá</h1>
      {conta ? <p>Você já entrou como {conta.nome}. <a href="#/">Ver a abertura</a>.</p> :
        <form onSubmit={async e => {
          e.preventDefault();
          const dados = new FormData(e.currentTarget);
          setOcupado(true); setErro('');
          try { await entrar(String(dados.get('usuario')), String(dados.get('senha'))); location.hash = '#/'; }
          catch (err) { setErro((err as Error).message); }
          finally { setOcupado(false); }
        }}>
          <div className="campo"><label htmlFor="usuario">Usuário</label><input id="usuario" name="usuario" autoComplete="username" required maxLength={40} /></div>
          <div className="campo"><label htmlFor="senha">Senha</label><input type="password" id="senha" name="senha" autoComplete="current-password" required maxLength={128} /></div>
          {erro && <p className="erro" role="alert">{erro}</p>}
          <Botao type="submit" ocupado={ocupado} textoOcupado="Entrando…">Entrar</Botao>
        </form>}
      {!conta && DEMO_ESTATICA && <div className="entrar-atalhos">
        <h2>Ou escolha um papel</h2>
        <ul>{ATALHOS.map(a => <li key={a.usuario}>
          <Botao variante="secundario" disabled={ocupado} onClick={async () => {
            setOcupado(true); setErro('');
            try { await entrar(a.usuario, SENHA_DEMO); location.hash = '#/'; }
            catch (err) { setErro((err as Error).message); setOcupado(false); }
          }}>Entrar como {a.rotulo}</Botao>
          <span>{a.papel}</span>
        </li>)}</ul>
        <p className="nota">Demonstração pública: a sessão, as coletas e os acessos criados ficam só neste navegador.</p>
      </div>}
      {!DEMO_ESTATICA && <p className="nota">Demonstração local: <strong>bia</strong> (aluna), <strong>caio</strong> (representante) e <strong>nina</strong> (professora). A senha de teste é <code>reciclala-demo</code>.</p>}
    </div>
  </section>;
}
