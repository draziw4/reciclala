# Reciclalá

A turma transforma peso em progresso e receita em decisões coletivas. A linguagem visual vem dos adesivos de skate, dos brinquedos de vinil e dos mapas de aventura. O vermelho-tomate pertence ao mascote e às ações principais; fundo papel, tinta escura e espaços generosos deixam o vermelho respirar. A ilha traz o verde e o turquesa para a experiência.

Este sistema é a referência da interface Reciclalá (MVP em `app/` no kit v2). Tudo está em português do Brasil.

## Voz e conteúdo

- **Fala com a turma, não com o aluno.** “A turma chegou ao Mirante”, nunca nomes de estudantes. Evite expor dados pessoais.
- **Verbos específicos nos botões.** “Registrar coleta”, “Confirmar 1,250 kg”, “Reservar valor”, “Ver extrato”. Nunca “OK” ou “Enviar”.
- **Durante o envio**, troque o rótulo: “Registrando…”, “Confirmando…”. O botão fica bloqueado para impedir duplo envio.
- **Identifique a turma** em toda ação que altera dados: “Registrando para **Turma 2º B**”, “Coleta de 1,250 kg registrada para a Turma 2º B.”
- **Unidades sempre explícitas.** `1,250 kg`, `120 de 200 pontos`, `R$ 30,00`. Vírgula decimal, algarismos tabulares.
- **Caixa-alta só em selos curtos** (`TRILHA DA TURMA`, `PRÉVIA · DEMONSTRAÇÃO`). Títulos em caixa de frase.
- **Sucesso é anunciado em texto** numa região viva (`role="status"`), não só por cor ou animação.
- **Falha diz o que ficou pendente** e oferece “Tentar de novo”: “A coleta de 2,500 kg da Turma 2º B ainda não foi registrada.”
- **Vazio oferece a primeira ação.** Conquistas sem certificado: “O primeiro certificado chega ao concluir a trilha.”

## Cor

| Token | Valor | Use para | Texto por cima |
|---|---|---|---|
| `radiante` | #FF4438 | Mascote, grafismos, áreas grandes, selo “Precisa de ajuste” | `tinta` |
| `acao` | #BD281F | Botão primário, erro, ênfase do hero | `branco` |
| `tinta` | #201D25 | Texto, contornos, sombra, botão secundário | `papel` |
| `papel` | #FFF8EA | Fundo principal e campos | `tinta` |
| `sol` | #FFD45A | Fase atual, “Em conferência”, reservado, certificado | `tinta` |
| `folha` | #B9E969 | Coleta confirmada, fase concluída, saldo livre | `tinta` |
| `agua` | #98EBE7 | Aprendizado, extrato, avisos informativos | `tinta` |
| `apoio` | #655C62 | Legendas sobre papel/branco | — |

Regras: vermelho `radiante` nunca carrega texto branco. Estados nunca dependem só de cor — sempre há palavra (“Confirmada”), ícone (✓, cadeado, número) ou borda (tracejada = pendente).

## Tipografia

Títulos em **Bricolage Grotesque 800**, corpo em **DM Sans 400/600/700**, fallback `system-ui` (fontes hospedadas no Google Fonts). Hero 44–80 px, títulos de seção 28–44 px, corpo 16–18 px, legendas 14 px. Peso, pontos e reais usam `font-variant-numeric: tabular-nums`. Espaçamento negativo nos títulos (−0,035 a −0,055 em).

## Forma, espaço e movimento

- Escala de espaço: 4, 8, 12, 16, 24, 32, 48, 64 px (`espaco-*`).
- Raios: campo 12, cartão 20, etiqueta 999 px (`raio-*`).
- **Contorno de 2 px em tinta** nas ações e cartões; **sombra sólida de 3 px** (`sombra-destaque`) só no que está em destaque. Ao pressionar, o botão desce 2 px.
- **Foco em dois tons**: contorno 3 px `papel` + anel 6 px `tinta` (`foco`). Campos usam contorno 3 px `acao` com 2 px de afastamento.
- Alvo de toque mínimo 44 × 44 px.
- Movimento: rolagem do hero desloca o Lá no máximo 28 px e inclina até 6°. Na trilha, o Lá parte de costas, alterna os perfis conforme o sentido, balança a cada passo (`passo`, 240 ms), fixa a posição no marco e só então salta (`salto`, 650 ms) com sete brilhos. Uma celebração por avanço, sempre com mensagem textual. Com `prefers-reduced-motion`, a pose troca na hora e a mesma mensagem aparece. Sem áudio automático nem flashes.

## Layout

- Até 639 px: uma coluna, margens 16 px, navegação compacta, painel da fase **antes** do mapa e lista de fases equivalente ao mapa.
- 640–1023 px: margens 24 px, cartões em duas colunas.
- A partir de 1024 px: área central de até 1200 px, 12 colunas, mapa em 8 e painel lateral da fase em 4 (fixo ao rolar).
- Mesma ordem de leitura e mesmas ações em todas as larguras.

## Mascote e marca

O mascote se chama **Lá**: corpo de lixeira vermelha, tampa inclinada como boné, sobrancelhas expressivas, luvas claras e tênis altos. O sorriso e a aba são a assinatura em silhueta.

| Situação | Arte (grupo Mascote) |
|---|---|
| Hero da Entrada | `saudacao.png` |
| Parado no mapa | `frente.png` |
| Partindo rumo ao próximo marco | `costas.png` |
| Caminhando | `passo-esquerdo.png` / `passo-direito.png` |
| Chegada a um marco, conquista | `salto.png` |

Cabeçalho: `avatar.svg` (40 px; 32 px no celular) + “Reciclalá” com o ponto em `acao`. Em avatar de 32 px, só o rosto. Margem de proteção: 1/4 da altura da marca. As poses são PNG 512 × 512 com alfa: nunca recolorir nem recortar o boné.

## Mapa

`ilha-celular.webp` (1024 × 1536) abaixo de 768 px e `ilha-desktop.webp` (1536 × 1024) a partir de 768 px, sempre na proporção integral. Os marcos são botões sobrepostos (mín. 44 px) com três estados: concluída (`marco-concluido.svg`, ✓ em folha), atual (anel + número da fase em sol) e futura (`marco-futuro.svg`, cadeado). Tocar revela nome, requisito em pontos e missão. As coordenadas de cada composição ficam em `campanha.ts` (0–100 a partir do canto superior esquerdo).

## Regras de negócio que a interface expressa

- **Pontos** = piso(gramas confirmadas × taxa ÷ 1000). Taxa piloto: 10 pontos por kg, configurável por campanha. Coletas pequenas somam.
- **Coleta** passa por “Em conferência” (sol, borda tracejada) → “Confirmada” (folha) ou “Precisa de ajuste” (radiante). Só a confirmada move pontos e mapa; confirmar de novo não soma.
- **Caixa**: venda = entrada (+); pagamento = saída (−); reserva = destinação interna (↔) que não altera o saldo, só o livre. Coletas nunca geram dinheiro. Valores em centavos inteiros, formatados em pt-BR.
- **Certificado** ao chegar no último marco, um por turma, campanha e marco. A versão fictícia leva o selo “PRÉVIA DE DEMONSTRAÇÃO”.

## Componentes

`components/bundle.js` define `window.Reciclala` e espera React 18 na página. Todos usam as variáveis de `tokens.css` e as classes `rl-*` de `components/bundle.css`.

- **Botao** — primário (acao), secundário (tinta), contorno (papel), texto; estado `ocupado`.
- **Selo** — etiqueta em pílula por tom; `SeloSituacao` para coletas.
- **Campo** — rótulo, ajuda e erro ao lado do campo, valor preservado.
- **Progresso** — “120 de 200 pontos” + barra + quanto falta; no último marco vira “Trilha concluída”.
- **MarcoFase** — os três estados de fase no mapa e na lista.
- **Coleta** — material, peso líquido, data e situação.
- **ResumoCaixa** — saldo, reservado e livre.
- **Projeto** — meta, reservado, já gasto e quanto falta.
- **Certificado** — turma, escola, conquista, kg, data e emissor, com selo de demonstração.
- **Carteira** — saldo de pontos de um apelido, ao lado dos pontos e do caixa da turma; sem ranking.
- **Peca** — item do guarda-roupa: provar grátis, comprar e vestir uma vez, “Faltam N pts” sem saldo.
- **FaseConquistada** — cartão da chegada a um marco, com pontos da turma e a nova missão.
- **Falha** — o que continua salvo, o que conferir antes de reenviar e “Tentar de novo”.
