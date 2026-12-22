const TITULOS: Record<string, string> = {
  '': 'Reciclalá · A próxima fase começa na coleta',
  entrar: 'Entrar',
  trilha: 'Trilha',
  coletas: 'Coletas',
  caixa: 'Caixa da turma',
  alunos: 'Alunos',
  armario: 'Guarda-roupa',
  conquistas: 'Conquistas',
  certificado: 'Certificado',
  cadastro: 'Cadastrar turma',
  escolas: 'Para escolas',
};

/** Título da aba para o caminho atual (sem a consulta). Rota desconhecida cai na abertura, como no App. */
export function tituloDaRota(caminho: string): string {
  const base = caminho.split('/')[0];
  const titulo = TITULOS[base];
  return base && titulo ? `${titulo} · Reciclalá` : TITULOS[''];
}
