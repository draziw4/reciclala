import { useEffect, useRef, useState } from 'react';
import { Cabecalho } from './components/Cabecalho';
import { Botao } from './components/Comum';
import { Caixa } from './paginas/Caixa';
import { Coletas } from './paginas/Coletas';
import { CertificadoPagina, Conquistas } from './paginas/Conquistas';
import { Entrada } from './paginas/Entrada';
import { Entrar } from './paginas/Entrar';
import { Trilha } from './paginas/Trilha';
import { Escolas } from './paginas/Escolas';
import { Cadastro } from './paginas/Cadastro';
import { Armario } from './paginas/Armario';
import { Alunos } from './paginas/Alunos';
import { Rodape, SiteCabecalho } from './components/Site';
import { LaCorredor } from './components/LaCorredor';
import { useLoja } from './state/loja';
import { LimiteDeFalha } from './components/Falha';
import { tituloDaRota } from './titulos';

function useRota() {
  const ler = () => location.hash.replace(/^#\/?/, '');
  const [rota, setRota] = useState(ler);
  useEffect(() => {
    const f = () => setRota(ler());
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  return rota;
}

function PainelDemo() {
  const { simularFalha, setSimularFalha, despachar, anunciar, podeEditar } = useLoja();
  if (!podeEditar) return null;
  return (
    <div className="rodape nao-imprimir">
      <details>
        <summary>Controles da demonstração</summary>
        <div className="rodape-conteudo">
          <label className="alternador">
            <input type="checkbox" checked={simularFalha} onChange={e => setSimularFalha(e.target.checked)} />
            <span>Simular falha de conexão nos envios</span>
          </label>
          <Botao
            type="button"
            variante="contorno"
            onClick={() => {
              if (confirm('Apagar coletas, carteiras, guarda-roupa, caixa e certificados desta demonstração?')) {
                despachar({ tipo: 'reiniciar' });
                anunciar('Demonstração reiniciada.');
              }
            }}
          >
            Reiniciar demonstração
          </Botao>
          <p>
            Contas fictícias de teste; coletas, caixa e guarda-roupas salvos neste navegador. Antes do uso na escola, os dados e as permissões precisam ser validados no servidor da escola.
          </p>
        </div>
      </details>
    </div>
  );
}

/** Só para testar a tela de falha: abra qualquer rota com ?falha=1. */
function Quebra(): never {
  throw new Error('Falha simulada para testar a tela de erro.');
}

export function App() {
  const rota = useRota();
  const { aviso } = useLoja();
  const primeira = useRef(true);
  const [caminho, consulta] = rota.split('?');

  useEffect(() => { document.title = tituloDaRota(caminho); }, [caminho]);

  // Ao trocar de tela, leva o foco ao título (ordem de leitura previsível).
  useEffect(() => {
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    if (/(^|&)s=/.test(consulta ?? '')) return; // a landing rola até a seção pedida
    window.scrollTo(0, 0);
    document.getElementById('titulo-pagina')?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caminho]);

  let pagina;
  if (consulta?.includes('falha=1')) pagina = <Quebra />;
  else if (caminho === 'entrar') pagina = <Entrar />;
  else if (caminho.startsWith('trilha')) pagina = <Trilha />;
  else if (caminho.startsWith('coletas')) pagina = <Coletas />;
  else if (caminho.startsWith('caixa')) pagina = <Caixa />;
  else if (caminho === 'alunos') pagina = <Alunos />;
  else if (caminho.startsWith('armario')) pagina = <Armario />;
  else if (caminho.startsWith('conquistas')) pagina = <Conquistas />;
  else if (caminho.startsWith('certificado/')) pagina = <CertificadoPagina id={caminho.slice('certificado/'.length)} imprimir={consulta === 'imprimir'} />;
  else if (caminho.startsWith('cadastro')) pagina = <Cadastro />;
  else if (caminho.startsWith('escolas')) pagina = <Escolas />;
  else pagina = <Entrada secao={new URLSearchParams(consulta ?? '').get('s') ?? undefined} />;
  const publica = caminho === '' || caminho === 'entrar' || caminho.startsWith('cadastro') || caminho.startsWith('escolas');

  return (
    <>
      <a className="pular nao-imprimir" href="#conteudo" onClick={e => { e.preventDefault(); document.getElementById('titulo-pagina')?.focus(); }}>
        Pular para o conteúdo
      </a>
      {publica && <SiteCabecalho rota={caminho} />}
      <div className="moldura">
        {!publica && <Cabecalho rota={caminho} />}
        <main id="conteudo">
          {/* a falha de uma tela não derruba o cabeçalho: a navegação continua */}
          <LimiteDeFalha key={caminho}>{pagina}</LimiteDeFalha>
        </main>
        {!publica && <PainelDemo />}
      </div>
      <Rodape />
      <LaCorredor />
      <div className="aviso-vivo" role="status" aria-live="polite">
        {aviso}
      </div>
    </>
  );
}
