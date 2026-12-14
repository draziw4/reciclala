import { useEffect, useRef } from 'react';
import { CAMPANHA } from '../domain/campanha';
import { useLoja } from '../state/loja';
import { AcessoConta } from './Conta';

export const ROTAS = [
  { id: 'trilha', nome: 'Trilha' },
  { id: 'coletas', nome: 'Coletas' },
  { id: 'alunos', nome: 'Alunos' },
  { id: 'armario', nome: 'Guarda-roupa' },
  { id: 'caixa', nome: 'Caixa' },
  { id: 'conquistas', nome: 'Conquistas' },
] as const;

export function Cabecalho({ rota }: { rota: string }) {
  const { estado, podeEditar, podeConferir } = useLoja();
  const nav = useRef<HTMLElement>(null);
  // no celular a barra rola de lado: mantém a aba atual à vista
  useEffect(() => {
    const atual = nav.current?.querySelector<HTMLElement>('[aria-current="page"]');
    const barra = nav.current;
    if (!atual || !barra || barra.scrollWidth <= barra.clientWidth) return;
    barra.scrollLeft = atual.offsetLeft - (barra.clientWidth - atual.offsetWidth) / 2;
  }, [rota]);
  return (
    <header className="cabecalho">
      <div className="cabecalho-linha">
        <a className="marca" href="#/">
          <img src="marca/avatar.svg" alt="" width={40} height={40} />
          <span>Reciclalá<b>.</b></span>
        </a>
        <div className="turma-ativa">
          <span className="turma-nome">{estado.turma.nome}</span>
          <span className="turma-escola">{estado.turma.escola}{CAMPANHA.demo ? ' · Demo' : ''}</span>
        </div>
        <AcessoConta />
      </div>
      <div className="cabecalho-linha cabecalho-baixo">
        <nav ref={nav} aria-label="Navegação da turma">
          <ul>
            {ROTAS.filter(r => r.id !== 'alunos' || podeEditar || podeConferir).map(r => (
              <li key={r.id}>
                <a href={`#/${r.id}`} aria-current={rota.startsWith(r.id) || (r.id === 'conquistas' && rota.startsWith('certificado')) ? 'page' : undefined}>
                  {r.nome}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
