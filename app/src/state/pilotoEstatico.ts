/**
 * Substituto do servidor local para a demonstração pública (GitHub Pages).
 * Responde às mesmas rotas de demo-auth.mjs, mas tudo fica neste navegador:
 * a sessão no sessionStorage e os acessos criados no localStorage, com a senha
 * guardada só como hash. Não é autenticação: qualquer visitante escolhe um papel.
 */
import type { Sessao } from '../domain/permissoes';

export const DEMO_ESTATICA = import.meta.env.VITE_DEMO_ESTATICA === '1';
export const SENHA_DEMO = 'reciclala-demo';

const CONTAS: Sessao[] = [
  { id: 'bia', nome: 'Bia', papel: 'aluno', alunoId: 'bia' },
  { id: 'caio', nome: 'Caio', papel: 'representante', alunoId: 'caio' },
  { id: 'nina', nome: 'Nina', papel: 'professor' },
];
const CHAVE_SESSAO = 'reciclala:sessao-demo';
const CHAVE_ACESSOS = 'reciclala:acessos-demo';

interface Acesso { id: string; nome: string; hash: string }

class ErroPiloto extends Error {}

const apelidoNormalizado = (nome: string) => nome.normalize('NFKC').trim().replace(/\s+/g, ' ');
const distintivo = (nome: string) => nome.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
const equipe = (c: Sessao | null) => c?.papel === 'representante' || c?.papel === 'professor';

function ler<T>(armazem: Storage, chave: string, padrao: T): T {
  try { const bruto = armazem.getItem(chave); return bruto ? JSON.parse(bruto) as T : padrao; }
  catch { return padrao; }
}
function gravar(armazem: Storage, chave: string, valor: unknown) {
  try { armazem.setItem(chave, JSON.stringify(valor)); } catch { /* segue em memória */ }
}
const acessos = () => ler<Acesso[]>(localStorage, CHAVE_ACESSOS, []);
const sessaoAtual = () => ler<Sessao | null>(sessionStorage, CHAVE_SESSAO, null);

async function resumo(texto: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto));
  return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function aleatorio(bytes: number) {
  return [...crypto.getRandomValues(new Uint8Array(bytes))].map(b => b.toString(36).padStart(2, '0')).join('');
}

function resposta(conta: Sessao | null) {
  return {
    conta,
    alunos: equipe(conta)
      ? [...CONTAS.filter(c => c.alunoId).map(c => ({ id: c.id, nome: c.nome })), ...acessos().map(a => ({ id: a.id, nome: a.nome }))]
      : conta?.alunoId ? [{ id: conta.alunoId, nome: conta.nome }] : [],
  };
}

export async function pilotoEstatico(rota: string, dados?: Record<string, unknown>): Promise<unknown> {
  if (rota === 'sessao') return resposta(sessaoAtual());
  if (rota === 'sair') { try { sessionStorage.removeItem(CHAVE_SESSAO); } catch { /* nada */ } return { conta: null }; }
  if (rota === 'entrar') {
    const usuario = String(dados?.usuario ?? '').trim().toLowerCase();
    const senha = String(dados?.senha ?? '');
    const demo = CONTAS.find(c => c.id === usuario);
    let conta: Sessao | null = null;
    if (demo && senha === SENHA_DEMO) conta = demo;
    else {
      const criado = acessos().find(a => a.id === usuario);
      if (criado && criado.hash === await resumo(senha)) conta = { id: criado.id, nome: criado.nome, papel: 'aluno', alunoId: criado.id };
    }
    if (!conta) throw new ErroPiloto('Usuário ou senha incorretos.');
    gravar(sessionStorage, CHAVE_SESSAO, conta);
    return resposta(conta);
  }
  if (rota === 'alunos') {
    if (!equipe(sessaoAtual())) throw new ErroPiloto('Entre como representante ou docente para cadastrar alunos.');
    const nome = apelidoNormalizado(String(dados?.apelido ?? ''));
    if (!/^[\p{L}0-9][\p{L}\p{M}0-9 .'-]{1,29}$/u.test(nome))
      throw new ErroPiloto('Use um apelido de 2 a 30 caracteres com letras ou números.');
    const lista = acessos();
    if (lista.length >= 100) throw new ErroPiloto('A demonstração comporta até 100 novos alunos.');
    if ([...CONTAS, ...lista].some(a => distintivo(a.nome) === distintivo(nome)))
      throw new ErroPiloto('Esse apelido já está em uso. Escolha outro.');
    const prefixo = distintivo(nome).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 18) || 'aluno';
    let id: string;
    do { id = prefixo + '-' + aleatorio(3).slice(0, 6); } while (lista.some(a => a.id === id));
    const senha = aleatorio(6);
    gravar(localStorage, CHAVE_ACESSOS, [...lista, { id, nome, hash: await resumo(senha) }]);
    return { aluno: { id, nome }, usuario: id, senha };
  }
  throw new ErroPiloto('Rota desconhecida.');
}
