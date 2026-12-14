import { describe, expect, it } from 'vitest';
import { CAMPANHA } from './campanha';
import { aplicar, caixa, estadoInicial, faseAtual, migrar, pontosAtuais, saldoDoAluno, situacaoProjeto, type Acao, type Estado } from './estado';
import { parseCentavos, parseGramas } from './regras';

const agora = '2026-12-10T10:00:00';
let n = 0;
const id = () => `id-${++n}`;

function rodar(e: Estado, ...acoes: Acao[]): Estado {
  return acoes.reduce((s, a) => {
    const r = aplicar(s, a);
    if (r.erro) throw new Error(r.erro);
    return r.estado;
  }, e);
}
const registrar = (cid: string, kg: string, aluno = 'bia'): Acao => ({ tipo: 'registrar_coleta', id: cid, material: 'Plástico', gramas: parseGramas(kg)!, data: '2026-12-10', agora, aluno });
const confirmar = (cid: string): Acao => ({ tipo: 'conferir', id: cid, resultado: 'confirmada', agora });

describe('peso e pontos', () => {
  it('aceita vírgula decimal e rejeita valores inválidos', () => {
    expect(parseGramas('1,250')).toBe(1250);
    expect(parseGramas('0,05')).toBe(50);
    expect(parseGramas('5')).toBe(5000);
    expect(parseGramas('0')).toBeNull();
    expect(parseGramas('1,2345')).toBeNull();
    expect(parseGramas('-1')).toBeNull();
    expect(parseGramas('abc')).toBeNull();
  });

  it('1,250 kg em conferência não altera pontos; confirmado rende 12; +0,050 kg leva a 13', () => {
    let e = rodar(estadoInicial(), registrar('a', '1,250'));
    expect(pontosAtuais(e)).toBe(0);
    e = rodar(e, confirmar('a'));
    expect(pontosAtuais(e)).toBe(12);
    e = rodar(e, registrar('b', '0,050'), confirmar('b'));
    expect(pontosAtuais(e)).toBe(13);
  });

  it('confirmar de novo o mesmo registro preserva o total', () => {
    let e = rodar(estadoInicial(), registrar('a', '1,250'), confirmar('a'));
    e = rodar(e, confirmar('a'), confirmar('a'));
    expect(pontosAtuais(e)).toBe(12);
    // reenviar o mesmo registro também não duplica
    e = rodar(e, registrar('a', '1,250'));
    expect(e.coletas).toHaveLength(1);
  });

  it('5 kg confirmados chegam a 50 pontos e liberam a Estação de coleta', () => {
    const e = rodar(estadoInicial(), registrar('a', '5'), confirmar('a'));
    expect(pontosAtuais(e)).toBe(50);
    expect(CAMPANHA.stages[faseAtual(e)].name).toBe('Estação de coleta');
  });

  it('uma entrega grande atravessa vários marcos e o último libera um único certificado', () => {
    let e = rodar(estadoInicial(), registrar('a', '25'), confirmar('a'));
    expect(faseAtual(e)).toBe(3);
    expect(e.certificados).toHaveLength(0);
    e = rodar(e, registrar('b', '25'), confirmar('b'));
    expect(faseAtual(e)).toBe(CAMPANHA.stages.length - 1);
    expect(e.certificados).toHaveLength(1);
    expect(e.certificados[0]).toMatchObject({ turma: 'Turma 2º B', gramas: 50000, demonstracao: true });
    e = rodar(e, registrar('c', '1'), confirmar('c'));
    expect(e.certificados).toHaveLength(1);
  });

  it('“Precisa de ajuste” não soma pontos e volta à conferência após correção', () => {
    let e = rodar(estadoInicial(), registrar('a', '5'), { tipo: 'conferir', id: 'a', resultado: 'precisa_ajuste', observacao: 'Pesar sem a caixa', agora });
    expect(pontosAtuais(e)).toBe(0);
    e = rodar(e, { tipo: 'corrigir_coleta', id: 'a', material: 'Plástico', gramas: 4800, data: '2026-12-10' }, confirmar('a'));
    expect(pontosAtuais(e)).toBe(48);
  });

  it('a taxa é configurável', () => {
    const e = rodar(estadoInicial(), registrar('a', '1,250'), confirmar('a'), { tipo: 'definir_taxa', taxa: 20 });
    expect(pontosAtuais(e)).toBe(25);
  });
});

describe('caixa da turma', () => {
  it('uma coleta de 5 kg sozinha deixa o caixa intacto', () => {
    const e = rodar(estadoInicial(), registrar('a', '5'), confirmar('a'));
    expect(caixa(e)).toMatchObject({ saldo: 0, livre: 0, reservadoTotal: 0 });
  });

  it('venda de R$ 80, reserva de R$ 50 → R$ 30 livres; pagar com a reserva mantém R$ 30 livres', () => {
    let e = rodar(
      estadoInicial(),
      { tipo: 'registrar_venda', id: id(), centavos: parseCentavos('80')!, data: '2026-12-10', descricao: 'Venda de latinhas' },
      { tipo: 'reservar', id: id(), projetoId: 'camisas', centavos: parseCentavos('50,00')!, data: '2026-12-10' },
    );
    expect(caixa(e)).toMatchObject({ saldo: 8000, reservadoTotal: 5000, livre: 3000 });
    e = rodar(e, { tipo: 'pagar', id: id(), centavos: 5000, data: '2026-12-11', descricao: 'Camisas', projetoId: 'camisas' });
    expect(caixa(e)).toMatchObject({ saldo: 3000, reservadoTotal: 0, livre: 3000 });
    expect(situacaoProjeto(e, e.projetos[0])).toMatchObject({ reservado: 0, gasto: 5000, falta: 31000 });
  });

  it('não reserva nem paga além do disponível', () => {
    const e = rodar(estadoInicial(), { tipo: 'registrar_venda', id: id(), centavos: 8000, data: '2026-12-10', descricao: 'Venda' });
    expect(aplicar(e, { tipo: 'reservar', id: id(), projetoId: 'camisas', centavos: 9000, data: '2026-12-10' }).erro).toBeTruthy();
    expect(aplicar(e, { tipo: 'pagar', id: id(), centavos: 9000, data: '2026-12-10', descricao: 'x' }).erro).toBeTruthy();
  });

  it('interpreta valores em reais', () => {
    expect(parseCentavos('1.234,56')).toBe(123456);
    expect(parseCentavos('R$ 80,5')).toBe(8050);
    expect(parseCentavos('80.50')).toBe(8050);
    expect(parseCentavos('0')).toBeNull();
  });
});

describe('cadastro de turma', () => {
  const cadastro = { turma: '3º A', escola: 'Escola Municipal Horizonte', cidade: 'Teresina', uf: 'PI', responsavel: 'Coordenação pedagógica', contato: 'coordenacao@escola.exemplo' };
  it('cria a turma do zero, com prefixo “Turma” e o emissor informado', () => {
    const suja = rodar(estadoInicial(), registrar('a', '5'), confirmar('a'));
    const e = rodar(suja, { tipo: 'cadastrar_turma', cadastro, agora });
    expect(e.turma).toMatchObject({ nome: 'Turma 3º A', escola: 'Escola Municipal Horizonte', emissor: 'Coordenação pedagógica', uf: 'PI' });
    expect(e.coletas).toHaveLength(0);
    expect(pontosAtuais(e)).toBe(0);
  });
  it('recusa e-mail inválido e UF ausente', () => {
    const r = aplicar(estadoInicial(), { tipo: 'cadastrar_turma', cadastro: { ...cadastro, contato: 'x@', uf: '' }, agora });
    expect(r.erro).toBeTruthy();
  });
  it('aceita um projeto inicial', () => {
    const e = rodar(estadoInicial(), { tipo: 'cadastrar_turma', cadastro: { ...cadastro, projeto: { nome: 'Passeio ao museu', metaCentavos: 50000 } }, agora });
    expect(e.projetos).toEqual([{ id: 'projeto-1', nome: 'Passeio ao museu', metaCentavos: 50000 }]);
  });
});

describe('guarda-roupa e carteira individual', () => {
  const comprar = (aluno: string, item: string): Acao => ({ tipo: 'comprar', aluno, item });

  it('Bia confirma 5 kg: 50 pts dela e 50 da turma; Jaqueta Folha deixa 5 pts e a turma segue com 50', () => {
    let e = rodar(estadoInicial(), registrar('a', '5', 'bia'));
    expect(saldoDoAluno(e, 'bia')).toBe(0); // pendente não credita
    e = rodar(e, confirmar('a'));
    expect(saldoDoAluno(e, 'bia')).toBe(50);
    expect(pontosAtuais(e)).toBe(50);
    e = rodar(e, comprar('bia', 'jaqueta-folha'));
    expect(saldoDoAluno(e, 'bia')).toBe(5);
    expect(pontosAtuais(e)).toBe(50);
    expect(faseAtual(e)).toBe(1);
    expect(saldoDoAluno(e, 'caio')).toBe(0);
    expect(e.contas.bia.equipado.roupa).toBe('jaqueta-folha');
    expect(e.contas.caio.equipado).toEqual({});
  });

  it('repetir a compra preserva o saldo; sem saldo preserva inventário e equipamento', () => {
    let e = rodar(estadoInicial(), registrar('a', '5'), confirmar('a'), comprar('bia', 'jaqueta-folha'));
    e = rodar(e, comprar('bia', 'jaqueta-folha'));
    expect(saldoDoAluno(e, 'bia')).toBe(5);
    const r = aplicar(e, comprar('bia', 'fone-uva'));
    expect(r.erro).toMatch(/insuficiente/);
    expect(r.estado).toBe(e);
    expect(aplicar(e, comprar('caio', 'oculos-sol')).erro).toMatch(/insuficiente/);
  });

  it('retirar e vestir de novo não cobram de novo; vestir sem comprar falha', () => {
    let e = rodar(estadoInicial(), registrar('a', '5'), confirmar('a'), comprar('bia', 'jaqueta-folha'));
    e = rodar(e, { tipo: 'retirar', aluno: 'bia', slot: 'roupa' });
    expect(e.contas.bia.equipado.roupa).toBeUndefined();
    e = rodar(e, { tipo: 'vestir', aluno: 'bia', item: 'jaqueta-folha' });
    expect(saldoDoAluno(e, 'bia')).toBe(5);
    expect(aplicar(e, { tipo: 'vestir', aluno: 'bia', item: 'regata-quadra' }).erro).toMatch(/Adquira/);
  });

  it('uma peça por categoria; frações somam antes de arredondar', () => {
    let e = rodar(estadoInicial(), registrar('a', '0,950'), confirmar('a'), registrar('b', '0,050'), confirmar('b'));
    expect(saldoDoAluno(e, 'bia')).toBe(10); // 9,5 + 0,5 = 10, não 9 + 0
    e = rodar(e, registrar('c', '5'), confirmar('c'), comprar('bia', 'regata-quadra'), comprar('bia', 'tenis-menta'));
    expect(e.contas.bia.equipado).toEqual({ roupa: 'regata-quadra', calcado: 'tenis-menta' });
    expect(saldoDoAluno(e, 'bia')).toBe(10);
  });

  it('preço pago fica registrado mesmo se a campanha mudar o preço depois; caixa em reais intacto', () => {
    let e = rodar(estadoInicial(), registrar('a', '5'), confirmar('a'), { tipo: 'definir_preco', item: 'oculos-sol', preco: 40 });
    e = rodar(e, comprar('bia', 'oculos-sol'), { tipo: 'definir_preco', item: 'oculos-sol', preco: 10 });
    expect(saldoDoAluno(e, 'bia')).toBe(10);
    expect(caixa(e).saldo).toBe(0);
  });

  it('coleta exige um perfil da turma e o estado salvo da v1 é migrado', () => {
    expect(aplicar(estadoInicial(), registrar('x', '1', 'ninguem')).erro).toMatch(/entrega/);
    const v1 = { ...estadoInicial(), versao: 1 } as unknown as Record<string, unknown>;
    delete v1.contas; delete v1.alunos; delete v1.precos; delete v1.perfil;
    const m = migrar(v1)!;
    expect(m.versao).toBe(2);
    expect(m.contas.bia).toBeDefined();
  });
});
