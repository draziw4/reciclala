/* A pesagem usa gramas inteiras; a taxa é aplicada ao total da turma. */
window.ReciclalaRegras = {
  gramas(texto) {
    const match = /^(\d+)(?:[.,](\d{1,3}))?$/.exec(texto.trim());
    if (!match) return null;
    const valor = Number(match[1]) * 1000 + Number((match[2] || '').padEnd(3, '0'));
    return Number.isSafeInteger(valor) && valor > 0 ? valor : null;
  },
  pontos(gramas, taxa) { return Math.floor(gramas * taxa / 1000); },
  fase(pontos, fases) { return fases.reduce((indice, fase, i) => pontos >= fase.points ? i : indice, 0); }
};
