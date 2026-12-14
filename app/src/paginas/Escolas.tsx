import { CAMPANHA } from '../domain/campanha';

const DECIDE = [
  ['Quem confere a pesagem', 'Um professor, a coordenação ou outra pessoa indicada. Cada coleta fica “Em conferência” até alguém da escola confirmar.'],
  ['Como a pesagem é comprovada', 'Conferência presencial, foto da balança ou outro método: a escolha é da escola.'],
  ['Quem pode ver', 'A escola define o acesso de leitura. A turma acompanha junta o avanço, o caixa e as conquistas.'],
  ['As regras da campanha', `Taxa de pontos (hoje ${CAMPANHA.pointsPerKg} por kg), marcos da trilha e emissão de certificados, ajustáveis por campanha.`],
] as const;

const PROTEGE = [
  ['Só apelidos, nada de documentos', 'Uma conta por turma, administrada por um representante. Para os pontos do guarda-roupa, cada entrega leva um apelido ou primeiro nome. Não pedimos sobrenome, foto, documento nem contato dos alunos.'],
  ['Sem ranking individual', 'O avanço na trilha, o caixa e o certificado são da turma. O saldo de cada apelido serve só para vestir o mascote e não aparece em nenhuma lista comparativa.'],
  ['Pontos não viram dinheiro', 'Pontos medem o avanço na trilha. Receita só entra no caixa com uma venda registrada pelo valor recebido.'],
  ['Cada confirmação conta uma vez', 'Confirmar de novo a mesma coleta não soma pontos. O total da turma não infla por engano.'],
] as const;

const PERGUNTAS = [
  ['Os alunos precisam criar conta?', 'A trilha coletiva pode ser vista sem entrar. Os perfis individuais guardam os visuais da Bia e do Caio. O representante registra coletas; a professora confere. Essas contas são fictícias no piloto.'],
  ['E se a turma pesar pouco de cada vez?', 'Tudo soma. Os pontos são calculados sobre o total de gramas confirmadas, então várias coletas pequenas chegam ao mesmo lugar que uma grande.'],
  ['O certificado vale como documento?', 'Na demonstração, é uma prévia com dados fictícios. A emissão oficial, com o nome da escola e do emissor, faz parte da integração com cada escola.'],
  ['Funciona no celular?', 'Sim. Peso registrado e próxima meta ficam à mão no celular, sem precisar percorrer a ilha inteira.'],
] as const;

export function Escolas() {
  return (
    <div className="escolas-pagina">
      <header className="escolas-intro">
        <div>
          <h1 id="titulo-pagina" tabIndex={-1}>Para escolas</h1>
          <p className="destaque">A Reciclalá organiza a coleta de recicláveis como um projeto de turma. A escola decide como conferir, quem acompanha e quais são as regras da campanha.</p>
        </div>
        <p className="selo-carimbo" aria-hidden="true">Só<br />apelidos</p>
      </header>

      <section aria-labelledby="decide-titulo" className="escolas-bloco">
        <h2 id="decide-titulo">O que a escola decide</h2>
        <dl className="escolas-lista">
          {DECIDE.map(([t, d]) => (
            <div key={t}><dt>{t}</dt><dd>{d}</dd></div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="protege-titulo" className="escolas-bloco">
        <h2 id="protege-titulo">O que fica protegido</h2>
        <dl className="escolas-lista">
          {PROTEGE.map(([t, d]) => (
            <div key={t}><dt>{t}</dt><dd>{d}</dd></div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="piloto-titulo" className="escolas-bloco">
        <h2 id="piloto-titulo">O que já funciona e o que depende da escola</h2>
        <p>Este site é um protótipo com uma turma fictícia. Tudo roda no navegador, sem servidor.</p>
        <div className="tabela-rolagem" tabIndex={0} role="region" aria-label="Demonstração e integração, lado a lado">
          <table className="escolas-tabela">
            <thead>
              <tr><th scope="col">Parte</th><th scope="col">Na demonstração</th><th scope="col">Na integração com a escola</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Acesso</th><td>Modos de leitura e de representante simulados</td><td>Login real e permissões definidas pela escola</td></tr>
              <tr><th scope="row">Conferência</th><td>Botão de confirmação separado, para testar</td><td>Pessoa e método escolhidos pela escola</td></tr>
              <tr><th scope="row">Dados</th><td>Guardados só neste navegador</td><td>Servidor que aplica cada confirmação uma vez</td></tr>
              <tr><th scope="row">Certificado</th><td>Prévia identificada como demonstração</td><td>Emissão oficial com escola e emissor</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="duvidas-titulo" className="escolas-bloco">
        <h2 id="duvidas-titulo">Dúvidas frequentes</h2>
        <div className="perguntas">
          {PERGUNTAS.map(([p, r]) => (
            <details key={p}>
              <summary>{p}</summary>
              <p>{r}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="escolas-fim" aria-labelledby="escolas-fim-titulo">
        <h2 id="escolas-fim-titulo">Como começar um piloto</h2>
        <ol className="piloto-passos">
          <li>Escolham uma turma e o representante que vai registrar as coletas.</li>
          <li>Combinem quem confere a pesagem e como ela será comprovada.</li>
          <li>Cadastrem a turma e registrem a primeira coleta. A demonstração mostra o caminho todo antes disso.</li>
        </ol>
        <div className="linha-botoes">
          <a className="btn btn-secundario" href="#/trilha">Abrir a demonstração</a>
          <a className="btn btn-contorno" href="#/cadastro">Cadastrar uma turma</a>
        </div>
      </section>
    </div>
  );
}
