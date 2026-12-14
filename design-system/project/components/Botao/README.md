# Botao

Botão com verbo específico e contorno de 2 px em tinta.

- **primario** (acao, texto branco): a ação para a qual a tela existe — “Registrar coleta”, “Explorar a trilha”. Uma por vista.
- **secundario** (tinta, texto papel): ação de apoio — “Ver extrato”, “Confirmar 1,250 kg”.
- **contorno** (papel): alternativa — “Pedir ajuste”, “Tentar de novo”.
- **texto**: cancelar ou voltar.

**Movimento de desenho animado** (estilos em `bundle.css`, gatilho no `bundle.js`):

- **Hover:** sobe 2 px, a sombra cresce para 5 px e o botão treme como gelatina (520 ms). A seta `aria-hidden` dentro dele corre para frente e volta.
- **Apertar:** achata (escala 1,07 × 0,88), desce 2 px e a sombra encolhe para 1 px.
- **Soltar:** a classe `rl-boing` estica, quica até parar (560 ms) e solta um anel de “puf” (acao no primário, tinta nos demais). Vale para mouse, toque e teclado.
- **Enviando** (`ocupado`): tremedeira curta de quem está fazendo força.
- **Movimento reduzido:** nada treme nem quica; fica só a descida de 2 px ao apertar.

Durante o envio passe `ocupado` e `textoOcupado="Registrando…"`: o botão bloqueia e anuncia `aria-busy`. Ao pressionar, desce 2 px e a sombra encolhe. Altura mínima 48 px (alvo 44 × 44). O consumidor fornece o `onClick`/`type`.
