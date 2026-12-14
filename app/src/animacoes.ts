/**
 * Quique de desenho animado ao clicar em botões (mouse, toque ou teclado).
 * Põe a classe .boing, que toca a animação do CSS, e a retira ao terminar.
 */
const SELETOR = '.btn, .aba, .menu-botao';

export function ativarBoing() {
  document.addEventListener('click', e => {
    const alvo = (e.target as Element | null)?.closest<HTMLElement>(SELETOR);
    if (!alvo || (alvo as HTMLButtonElement).disabled) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    alvo.classList.remove('boing');
    void alvo.offsetWidth; // reinicia a animação em cliques seguidos
    alvo.classList.add('boing');
    window.setTimeout(() => alvo.classList.remove('boing'), 700); // garantia caso o animationend não chegue
  });
  document.addEventListener('animationend', e => {
    if ((e as AnimationEvent).animationName === 'boing') (e.target as HTMLElement).classList.remove('boing');
  });
}
