import { useState } from 'react';
import { PAPEIS } from '../domain/permissoes';
import { useLoja } from '../state/loja';

export function AcessoConta() {
  const { conta, entrando, sair, anunciar } = useLoja();
  const [saindo, setSaindo] = useState(false);
  const [erro, setErro] = useState('');
  if (entrando) return <span className="nota">Verificando conta…</span>;
  if (!conta) return <a className="btn btn-contorno" href="#/entrar">Entrar</a>;
  return <div className="acesso-conta">
    <span className="acesso-identidade"><strong>{conta.nome}</strong> · {PAPEIS[conta.papel]}</span>
    <button className="btn btn-contorno" type="button" disabled={saindo} onClick={async () => {
      setSaindo(true); setErro('');
      try { await sair(); location.hash = '#/'; anunciar('Você saiu da conta.'); }
      catch (e) { setErro((e as Error).message); }
      finally { setSaindo(false); }
    }}>{saindo ? 'Saindo…' : 'Sair'}</button>
    {erro && <small className="erro" role="alert">{erro}</small>}
  </div>;
}
