import { Component, type ErrorInfo, type ReactNode } from 'react';

const CHAVE_ESTADO = 'reciclala:estado:v1';

/**
 * Tela de falha: quando uma parte do site quebra, mostra o que aconteceu e como seguir,
 * em vez de uma página em branco. Não usa a loja, porque a própria loja pode ser a causa.
 * - "Tentar de novo" redesenha a parte que falhou; na segunda falha seguida, recarrega a página.
 * - Os dados da demonstração ficam no navegador; só o botão de reiniciar os apaga, e pede confirmação.
 */
export class LimiteDeFalha extends Component<{ children: ReactNode; inteira?: boolean }, { erro: Error | null; tentativas: number }> {
  state = { erro: null as Error | null, tentativas: 0 };

  static getDerivedStateFromError(erro: Error) {
    return { erro };
  }

  componentDidCatch(erro: Error, info: ErrorInfo) {
    console.error('[Reciclalá] Falha na tela:', erro, info.componentStack);
  }

  componentDidMount() {
    if (this.state.erro) requestAnimationFrame(() => document.getElementById('falha-titulo')?.focus());
  }

  componentDidUpdate(_: unknown, antes: { erro: Error | null }) {
    // leva o foco ao título da falha, para teclado e leitor de tela saberem o que aconteceu
    if (this.state.erro && !antes.erro) requestAnimationFrame(() => document.getElementById('falha-titulo')?.focus());
  }

  private tentar = () => {
    if (this.state.tentativas >= 1) return location.reload();
    this.setState(s => ({ erro: null, tentativas: s.tentativas + 1 }));
  };

  private reiniciar = () => {
    if (!confirm('Apagar os dados desta demonstração neste navegador e começar de novo?')) return;
    try {
      localStorage.removeItem(CHAVE_ESTADO);
    } catch {
      /* sem armazenamento: o recarregamento já começa do zero */
    }
    location.hash = '#/';
    location.reload();
  };

  render() {
    const { erro } = this.state;
    if (!erro) return this.props.children;
    return (
      <section className={`falha-tela ${this.props.inteira ? 'falha-inteira' : ''}`} aria-labelledby="falha-titulo">
        <img src="mascote/frente.png" alt="" width={160} height={160} />
        <div>
          <h1 id="falha-titulo" tabIndex={-1}>Algo travou nesta tela.</h1>
          <p role="alert">O que já estava salvo continua neste navegador.</p>
          <p>Se você estava registrando uma coleta, uma venda ou uma compra, confira na lista se ela aparece antes de enviar de novo. Cada registro só conta uma vez.</p>
          <div className="linha-botoes">
            <button type="button" className="btn btn-primario" onClick={this.tentar}>Tentar de novo</button>
            <a className="btn btn-contorno" href="#/" onClick={() => this.setState({ erro: null, tentativas: 0 })}>Voltar ao início</a>
          </div>
          <details className="falha-detalhes">
            <summary>Continua travando?</summary>
            <p>Os dados salvos podem estar corrompidos. Reiniciar apaga as coletas, o caixa e o guarda-roupa desta demonstração.</p>
            <button type="button" className="btn btn-texto" onClick={this.reiniciar}>Reiniciar a demonstração</button>
            <p className="falha-tecnico">Detalhe técnico: {erro.message || 'erro desconhecido'}</p>
          </details>
        </div>
      </section>
    );
  }
}
