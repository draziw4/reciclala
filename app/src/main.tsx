import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ProvedorLoja } from './state/loja';
import { LimiteDeFalha } from './components/Falha';
import '@fontsource-variable/bricolage-grotesque/opsz.css';
import '@fontsource-variable/dm-sans/opsz.css';
import './tokens.css';
import './estilos.css';
import { ativarBoing } from './animacoes';

ativarBoing();

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <LimiteDeFalha inteira>
      <ProvedorLoja>
        <App />
      </ProvedorLoja>
    </LimiteDeFalha>
  </StrictMode>,
);
