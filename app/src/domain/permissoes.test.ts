import { describe, expect, it } from 'vitest';
import { permite, type Sessao } from './permissoes';
const bia: Sessao = { id: 'bia', nome: 'Bia', papel: 'aluno', alunoId: 'bia' };
const caio: Sessao = { id: 'caio', nome: 'Caio', papel: 'representante', alunoId: 'caio' };
const nina: Sessao = { id: 'nina', nome: 'Nina', papel: 'professor' };
describe('Papéis do piloto', () => {
  it('protege o guarda-roupa individual', () => {
    const a = { tipo: 'vestir', aluno: 'bia', item: 'jaqueta-folha' } as const;
    expect(permite(bia, a)).toBe(true);
    expect(permite(caio, a)).toBe(false);
    expect(permite(nina, a)).toBe(false);
    expect(permite(null, a)).toBe(false);
  });
  it('separa registro de conferência', () => {
    const a = { tipo: 'conferir', id: '1', resultado: 'confirmada', agora: '' } as const;
    expect(permite(nina, a)).toBe(true);
    expect(permite(caio, a)).toBe(false);
    expect(permite(bia, a)).toBe(false);
    expect(permite(caio, { tipo: 'definir_taxa', taxa: 10 })).toBe(true);
    expect(permite(nina, { tipo: 'definir_taxa', taxa: 10 })).toBe(false);
  });
});
