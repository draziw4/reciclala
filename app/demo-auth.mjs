import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

const contasDemo = [
  { id: 'bia', nome: 'Bia', papel: 'aluno', alunoId: 'bia' },
  { id: 'caio', nome: 'Caio', papel: 'representante', alunoId: 'caio' },
  { id: 'nina', nome: 'Nina', papel: 'professor' },
];
const COOKIE = 'reciclala_piloto';
const DURACAO = 4 * 60 * 60;
const salDemo = randomBytes(16);
const senhaDemo = scryptSync('reciclala-demo', salDemo, 32);
const digest = v => createHash('sha256').update(v).digest('hex');
const apelidoNormalizado = nome => nome.normalize('NFKC').trim().replace(/\s+/g, ' ');
const distintivo = nome => nome.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
const equipe = conta => conta?.papel === 'representante' || conta?.papel === 'professor';
const contaPublica = a => ({ id: a.id, nome: a.nome, papel: 'aluno', alunoId: a.id });
const ficha = a => ({ id: a.id, nome: a.nome });

function arquivo(porta) {
  return process.env.RECICLALA_ALUNOS_FILE || join(homedir(), '.reciclala-piloto', 'alunos-' + porta + '.json');
}

function lerAlunos(path) {
  try {
    const dados = JSON.parse(readFileSync(path, 'utf8'));
    if (!Array.isArray(dados) || !dados.every(a => a && typeof a.id === 'string' && typeof a.nome === 'string' &&
      /^[a-f0-9]{32}$/.test(a.sal) && /^[a-f0-9]{64}$/.test(a.hash))) throw new Error('Cadastro local inválido.');
    return dados;
  } catch (erro) {
    if (erro.code === 'ENOENT') return [];
    throw erro;
  }
}

function salvarAlunos(path, alunos) {
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  const tmp = path + '.' + randomBytes(8).toString('hex') + '.tmp';
  try {
    writeFileSync(tmp, JSON.stringify(alunos), { mode: 0o600, flag: 'wx' });
    renameSync(tmp, path);
  } finally {
    rmSync(tmp, { force: true });
  }
}

export function demoAuth() {
  const sessoes = new Map();
  const tentativas = new Map();
  const instalar = servidor => {
    servidor.middlewares.use(async (req, res, next) => {
      const rota = req.url?.split('?')[0];
      if (!rota?.startsWith('/api/piloto/')) return next();
      const enviar = (status, corpo, cookie) => {
        res.writeHead(status, {
          'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
          ...(cookie ? { 'Set-Cookie': cookie } : {}),
        });
        res.end(JSON.stringify(corpo));
      };
      if (!/^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/.test(req.headers.host ?? ''))
        return enviar(403, { erro: 'O login de demonstração só funciona no próprio computador.' });
      const agora = Date.now();
      for (const [chave, v] of sessoes) if (v.ate <= agora) sessoes.delete(chave);
      for (const [chave, v] of tentativas) if (v.ate <= agora) tentativas.delete(chave);
      const token = (req.headers.cookie ?? '').split(';').map(x => x.trim()).find(x => x.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);
      const chave = token && /^[a-f0-9]{64}$/.test(token) ? digest(token) : '';
      const atual = sessoes.get(chave)?.conta ?? null;
      const caminho = arquivo(req.socket.localPort);
      const resposta = conta => ({
        conta, alunos: equipe(conta) ? [...contasDemo.filter(a => a.alunoId), ...lerAlunos(caminho)].map(ficha)
          : conta?.alunoId ? [ficha(conta)] : [],
      });
      const cookie = valor => COOKIE + '=' + valor + '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' + (valor ? DURACAO : 0);
      try {
        if (req.method === 'GET' && rota === '/api/piloto/sessao')
          return enviar(200, resposta(atual));
        if (req.method !== 'POST' || req.headers.origin !== 'http://' + req.headers.host)
          return enviar(403, { erro: 'Envio não autorizado.' });
        if (rota === '/api/piloto/sair') {
          sessoes.delete(chave);
          return enviar(200, { conta: null }, cookie(''));
        }
        if (rota !== '/api/piloto/entrar' && rota !== '/api/piloto/alunos') return enviar(404, { erro: 'Rota não encontrada.' });
        if (rota === '/api/piloto/alunos' && !equipe(atual))
          return enviar(403, { erro: 'Somente o representante ou a professora podem cadastrar alunos.' });
        if (!String(req.headers['content-type']).startsWith('application/json'))
          return enviar(415, { erro: 'Formato inválido.' });
        let corpo = '';
        for await (const pedaco of req) {
          corpo += pedaco;
          if (corpo.length > 2048) return enviar(413, { erro: 'Dados muito longos.' });
        }
        let dados;
        try { dados = JSON.parse(corpo); }
        catch { return enviar(400, { erro: 'Dados inválidos.' }); }
        if (!dados || typeof dados !== 'object' || Array.isArray(dados)) return enviar(400, { erro: 'Dados inválidos.' });
        if (rota === '/api/piloto/alunos') {
          const nome = typeof dados.apelido === 'string' ? apelidoNormalizado(dados.apelido) : '';
          if (!/^[\p{L}0-9][\p{L}\p{M}0-9 .'-]{1,29}$/u.test(nome))
            return enviar(400, { erro: 'Use um apelido de 2 a 30 caracteres com letras ou números.' });
          const alunos = lerAlunos(caminho);
          if (alunos.length >= 100) return enviar(409, { erro: 'A demonstração comporta até 100 novos alunos.' });
          if ([...contasDemo, ...alunos].some(a => distintivo(a.nome) === distintivo(nome)))
            return enviar(409, { erro: 'Esse apelido já está em uso. Escolha outro.' });
          const prefixo = distintivo(nome).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 18) || 'aluno';
          let id;
          do { id = prefixo + '-' + randomBytes(3).toString('hex'); } while (alunos.some(a => a.id === id));
          const senha = randomBytes(9).toString('base64url');
          const sal = randomBytes(16);
          const aluno = { id, nome, sal: sal.toString('hex'), hash: scryptSync(senha, sal, 32).toString('hex') };
          salvarAlunos(caminho, [...alunos, aluno]);
          return enviar(201, { aluno: ficha(aluno), usuario: id, senha });
        }

        const ip = req.socket.remoteAddress ?? 'local';
        const janela = tentativas.get(ip) ?? { total: 0, ate: agora + 60000 };
        if (janela.total >= 10) return enviar(429, { erro: 'Muitas tentativas. Tente novamente em um minuto.' });
        const id = typeof dados.usuario === 'string' ? dados.usuario.trim().toLowerCase() : '';
        const demo = contasDemo.find(p => p.id === id);
        const aluno = demo ? undefined : lerAlunos(caminho).find(p => p.id === id);
        const conta = demo ?? (aluno ? contaPublica(aluno) : null);
        const sal = aluno ? Buffer.from(aluno.sal, 'hex') : salDemo;
        const hash = aluno ? Buffer.from(aluno.hash, 'hex') : senhaDemo;
        const valida = typeof dados.senha === 'string' && dados.senha.length <= 128 &&
          timingSafeEqual(scryptSync(dados.senha, sal, 32), hash);
        if (!conta || !valida) {
          janela.total += 1;
          tentativas.set(ip, janela);
          return enviar(401, { erro: 'Usuário ou senha incorretos.' });
        }
        const payload = resposta(conta);
        tentativas.delete(ip);
        sessoes.delete(chave);
        const novo = randomBytes(32).toString('hex');
        sessoes.set(digest(novo), { conta, ate: agora + DURACAO * 1000 });
        return enviar(200, payload, cookie(novo));
      } catch {
        return enviar(500, { erro: 'Não foi possível ler ou salvar os acessos locais. Tente novamente.' });
      }
    });
  };
  return { name: 'reciclala-auth-local', configureServer: instalar, configurePreviewServer: instalar };
}
