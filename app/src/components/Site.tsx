import { BotaoCorredor } from './LaCorredor';
import { useEffect, useRef, useState } from 'react';
import { irPara } from '../paginas/Entrada';
import { useLoja } from '../state/loja';
import { AcessoConta } from './Conta';

/** Na mesma ordem da página. “Trilha” fica reservado para o app; a seção da landing é “A ilha”. */
export const SECOES = [
  { id: 'trilha-preview', nome: 'A ilha' },
  { id: 'como-funciona', nome: 'Como funciona' },
  { id: 'caixa-coletivo', nome: 'Caixa' },
];

/** Endereço real de cada seção (pode ser copiado ou aberto em nova aba). */
export const hrefSecao = (id: string) => `#/?s=${id}`;

/** Leva à seção; se o endereço já é o mesmo, o hashchange não dispara e rolamos daqui. */
export function irParaSecao(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // nova aba: deixa o navegador agir
  e.preventDefault();
  const href = hrefSecao(id);
  if (location.hash === href) setTimeout(() => irPara(id), 30);
  else location.hash = href;
}

/** Cabeçalho da parte pública (entrada e cadastro). */
export function SiteCabecalho({ rota }: { rota: string }) {
  const { estado } = useLoja();
  const [aberto, setAberto] = useState(false);
  const [rolado, setRolado] = useState(false);
  useEffect(() => {
    const f = () => setRolado(window.scrollY > 8);
    f();
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  useEffect(() => setAberto(false), [rota]);
  const botaoMenu = useRef<HTMLButtonElement>(null);
  const cabecalho = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const f = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setAberto(false);
      botaoMenu.current?.focus();
    };
    // tocar fora do cabeçalho também fecha o menu
    // o véu cobre a página, então o toque que fecha o menu não aciona o que está embaixo
    // (o véu fecha no próprio clique: se sumisse no pointerdown, o clique cairia no que está embaixo)
    const fora = (e: PointerEvent) => {
      if (!cabecalho.current?.contains(e.target as Node)) setAberto(false);
    };
    addEventListener('keydown', f);
    addEventListener('pointerdown', fora);
    return () => {
      removeEventListener('keydown', f);
      removeEventListener('pointerdown', fora);
    };
  }, [aberto]);

  return (
    <header ref={cabecalho} className={`site-cabecalho ${rolado ? 'rolado' : ''}`}>
      <div className="site-cabecalho-linha">
        <a className="marca" href="#/">
          <img src="marca/avatar.svg" alt="" width={40} height={40} />
          <span>Reciclalá<b>.</b></span>
        </a>
        <button ref={botaoMenu} type="button" className="menu-botao" aria-expanded={aberto} aria-controls="menu-site" onClick={() => setAberto(a => !a)}>
          <span aria-hidden="true" className="menu-icone" />
          {aberto ? 'Fechar' : 'Menu'}
        </button>
 {aberto && <div className="menu-veu" aria-hidden="true" onClick={() => setAberto(false)} />}
        <nav id="menu-site" className={`site-nav ${aberto ? 'aberto' : ''}`} aria-label="Seções do site">
          <ul>
            {SECOES.map(s => (
              <li key={s.id}><a href={hrefSecao(s.id)} onClick={e => { setAberto(false); irParaSecao(e, s.id); }}>{s.nome}</a></li>
            ))}
            <li><a href="#/escolas" aria-current={rota === 'escolas' ? 'page' : undefined}>Para escolas</a></li>
          </ul>
          <div className="site-acoes">
            <AcessoConta />
            {estado.turma.cadastradaEm ? (
              <a className="btn btn-secundario" href="#/trilha">Ver a trilha da turma</a>
            ) : (
              <>
                <a className="btn btn-texto" href="#/trilha">Ver demonstração</a>
                <a className="btn btn-contorno" href="#/cadastro" aria-current={rota === 'cadastro' ? 'page' : undefined}>Cadastrar turma</a>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

export function Rodape() {
  const ano = new Date().getFullYear();
  const { estado } = useLoja();
  return (
    <footer className="site-rodape nao-imprimir">
      <div className="rodape-grade">
        <div className="rodape-marca">
          <a className="marca" href="#/">
            <img src="marca/avatar.svg" alt="" width={40} height={40} />
            <span>Reciclalá<b>.</b></span>
          </a>
          <p>A turma transforma peso em progresso e receita em decisões coletivas.</p>
        </div>
        <nav aria-label="Turma">
          <h2>Turma</h2>
          <ul>
            <li><a href="#/trilha">Trilha</a></li>
            <li><a href="#/coletas">Coletas</a></li>
            <li><a href="#/caixa">Caixa</a></li>
            <li><a href="#/conquistas">Conquistas</a></li>
          </ul>
        </nav>
        <nav aria-label="Reciclalá">
          <h2>Reciclalá</h2>
          <ul>
            {!estado.turma.cadastradaEm && <li><a href="#/cadastro">Cadastrar turma</a></li>}
            <li><a href={hrefSecao('como-funciona')} onClick={e => irParaSecao(e, 'como-funciona')}>Como funciona</a></li>
            <li><a href="#/escolas">Para escolas</a></li>
          </ul>
        </nav>
        <img className="rodape-la" src="mascote/costas.png" alt="" width={140} height={140} loading="lazy" />
      </div>
      <p className="rodape-legal">
        © {ano} Reciclalá · Protótipo demonstrativo com dados fictícios. Autenticação, conferência e emissão oficial dependem da integração com cada escola.
      </p>
      <BotaoCorredor />
    </footer>
  );
}
