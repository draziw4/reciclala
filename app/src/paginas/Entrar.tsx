import { useState } from 'react';
import { useLoja } from '../state/loja';
import { Botao } from '../components/Comum';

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
      <p className="nota">Demonstração local: <strong>bia</strong> (aluna), <strong>caio</strong> (representante) e <strong>nina</strong> (professora). A senha de teste é <code>reciclala-demo</code>.</p>
    </div>
  </section>;
}
