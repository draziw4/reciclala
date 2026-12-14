import { describe, expect, it } from 'vitest';
import { aplicar, estadoInicial, pontosAtuais, saldoDoAluno } from './estado';

describe('Alunos cadastrados', () => {
  it('cria carteira sem alterar a turma ou duplicar o aluno', () => {
    const base = estadoInicial();
    const acao = { tipo: 'sincronizar_alunos', alunos: [{ id: 'sol-exemplo', nome: 'Sol' }] } as const;
    const a = aplicar(base, { ...acao, alunos: [...acao.alunos, ...acao.alunos] }).estado;
    expect(a.alunos.filter(x => x.id === 'sol-exemplo')).toHaveLength(1);
    expect(a.contas['sol-exemplo']).toEqual({ compras: {}, equipado: {} });
    expect(a.turma).toBe(base.turma);
    expect(aplicar(a, { ...acao, alunos: [...acao.alunos] }).estado).toBe(a);
  });
  it('credita os pontos da entrega confirmada ao aluno novo e à turma, uma vez', () => {
    let e = aplicar(estadoInicial(), { tipo: 'sincronizar_alunos', alunos: [{ id: 'sol-exemplo', nome: 'Sol' }] }).estado;
    e = aplicar(e, { tipo: 'registrar_coleta', id: '1', aluno: 'sol-exemplo', gramas: 2000, material: 'Papel e papelão',
      data: '2026-12-11', agora: '2026-12-11T15:00:00Z' }).estado;
    expect(pontosAtuais(e)).toBe(0);
    expect(saldoDoAluno(e, 'sol-exemplo')).toBe(0);
    const confirmar = { tipo: 'conferir', id: '1', resultado: 'confirmada', agora: '2026-12-11T15:10:00Z' } as const;
    e = aplicar(aplicar(e, confirmar).estado, confirmar).estado;
    expect(pontosAtuais(e)).toBe(20);
    expect(saldoDoAluno(e, 'sol-exemplo')).toBe(20);
    expect(saldoDoAluno(e, 'bia')).toBe(0);
  });
});
