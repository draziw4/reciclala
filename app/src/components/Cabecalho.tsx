import { CAMPANHA } from '../domain/campanha';
import { useLoja } from '../state/loja';

export const ROTAS = [
  { id: 'trilha', nome: 'Trilha' },
  { id: 'coletas', nome: 'Coletas' },
  { id: 'armario', nome: 'Guarda-roupa' },
  { id: 'caixa', nome: 'Caixa' },
  { id: 'conquistas', nome: 'Conquistas' },
] as const;

export function Cabecalho({ rota }: { rota: string }) {
  const { estado, modo, setModo, anunciar } = useLoja();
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
      </div>
      <div className="cabecalho-linha cabecalho-baixo">
        <nav aria-label="Navegação da turma">
          <ul>
            {ROTAS.map(r => (
              <li key={r.id}>
                <a href={`#/${r.id}`} aria-current={rota.startsWith(r.id) || (r.id === 'conquistas' && rota.startsWith('certificado')) ? 'page' : undefined}>
                  {r.nome}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <fieldset className="modo">
          <legend>Visualização (simulada)</legend>
          {(['leitura', 'representante'] as const).map(m => (
            <label key={m}>
              <input
                type="radio"
                name="modo"
                value={m}
                checked={modo === m}
                onChange={() => {
                  setModo(m);
                  anunciar(m === 'leitura' ? 'Modo leitura coletiva: os controles de registro foram ocultados.' : 'Modo representante: controles de registro disponíveis.');
                }}
              />
              <span>{m === 'leitura' ? 'Leitura coletiva' : 'Representante'}</span>
            </label>
          ))}
        </fieldset>
      </div>
    </header>
  );
}
