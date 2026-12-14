# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Representante da turma (usuário principal):** um aluno do Ensino Médio (15 a 17 anos), eleito pela turma. Registra coletas (material, data, peso em kg), lança vendas, reservas e pagamentos de projetos e acompanha o avanço da turma na trilha. Usa sobretudo o celular, muitas vezes na escola, logo depois de pesar os materiais.
- **A turma (leitura coletiva):** os colegas acompanham o progresso, o caixa e as conquistas sem editar nada. Muitas vezes a turma vê junto, numa tela projetada ou num celular passado de mão em mão.
- **A escola:** professor ou coordenação. Define quem confere as pesagens e como, decide quem tem acesso de leitura e aparece como emissora do certificado.

## Product Purpose

A Reciclalá transforma a reciclagem da escola num jogo de turma. O peso confirmado dos recicláveis vira pontos, e os pontos levam o mascote Lá por uma trilha de seis fases numa ilha, cada uma com uma missão de aprendizagem. O dinheiro da venda dos recicláveis entra num caixa que a turma administra junto, com projetos escolhidos por ela (exemplo: as camisas do interclasse). Ao fim da trilha, a turma recebe um certificado.

O sucesso é a turma manter a coleta ao longo da campanha, entender para onde vai cada real e prestar contas do projeto que escolheu.

## Positioning

O progresso vem só do peso conferido, e o dinheiro só da venda efetivamente recebida. Pontos nunca viram dinheiro. A unidade é a turma, não o aluno: ninguém compete sozinho e não há ranking individual. Desde o kit v3, cada entrega é atribuída a um apelido, que ganha créditos só para vestir o mascote no guarda-roupa; a trilha, o caixa e o certificado continuam coletivos. A trilha junta a coleta com missões de educação ambiental e de educação financeira (extrato, orçamento, prestação de contas).

## Operating Context

- Fase atual: **piloto numa escola**, com uma turma fictícia na demonstração.
- Ritual: separar, pesar em balança, registrar, aguardar a conferência da escola e só então avançar na trilha.
- Caixa: a venda é uma entrada; a reserva é uma destinação interna do saldo; a despesa acontece no pagamento. O "livre para decidir" é o saldo menos as reservas.
- O certificado é impresso ou aberto como documento e traz turma, escola, conquista, kg confirmados, data e emissor.

## Capabilities and Constraints

- Stack existente: React 18, TypeScript e Vite, com o mascote em 3D via three.js (`public/modelo/la.glb`).
- Regras de campanha configuráveis: taxa demonstrativa de 10 pontos por kg, `pontos = piso(gramas confirmadas × taxa / 1000)`, seis marcos (0, 50, 100, 200, 350 e 500 pontos).
- Valores em gramas inteiras e centavos inteiros, formatados em pt-BR com vírgula decimal.
- A confirmação de uma coleta vale uma única vez (idempotente pelo identificador da coleta).
- Dois modos: leitura coletiva e edição pelo representante. Hoje são simulação local; autenticação e autorização reais ficam para a integração com a escola.
- **Em aberto (decisão da escola):** quem confere a pesagem e por qual método de comprovação.
- **Em aberto:** a validade oficial do certificado fora da demonstração.

## Brand Commitments

- Nome: **Reciclalá**. Mascote: **Lá**, uma lixeira vermelha com a tampa como boné, sobrancelhas expressivas, luvas claras e tênis altos.
- A linguagem vem de adesivos de skate, brinquedos de vinil e mapas de aventura; essas referências foram definidas no CLAUDE.md do kit e são obrigatórias.
- Tokens e tipografia do kit (`src/tokens.css`, CLAUDE.md): vermelho do mascote e das ações principais, fundo marfim e tinta escura; Bricolage Grotesque 800 nos títulos e DM Sans no corpo.
- Voz em português do Brasil, verbos específicos nas ações ("Registrar coleta", "Ver extrato") e linguagem de turma ("a turma", "a próxima fase").
- Usuários de Ensino Médio: o tom é de aventura e de turma, nunca infantilizado.

## Evidence on Hand

- Kit de arte: poses do mascote (`public/mascote/`), mapas da ilha para celular e desktop (`public/mapa/`), efeitos de conquista, marca/avatar e o modelo 3D com os clipes Caminhar e Subir de fase.
- A referência visual (`../Referencia-Visual-Reciclala.jpg`) e o design system publicado em claude.ai.
- Todos os dados são fictícios (Turma 2º B, Escola Exemplo). **Não existem** escolas parceiras, depoimentos, números de impacto nem resultados do piloto ainda; nada disso deve ser inventado.

## Product Principles

1. **A turma é a unidade.** O avanço, o caixa e as conquistas são coletivos; alunos aparecem só por apelido, sem sobrenome, foto, documento ou contato.
2. **Só conta o que foi conferido.** Um peso pendente não move a trilha, e só uma venda gera receita.
3. **Transparência do dinheiro.** Cada entrada, reserva e saída aparece com sinal, data e finalidade, e o saldo livre fica sempre claro.
4. **Aprender fazendo.** Cada fase da trilha é uma missão real da turma, não um enfeite.
5. **A escola decide a conferência.** O produto deixa configuráveis a validação e as regras da campanha.

## Accessibility & Inclusion

- Alvos de toque de no mínimo 44 × 44 px e foco visível em dois tons.
- O celular é o principal aparelho: peso e próxima meta ficam acessíveis sem percorrer a ilha inteira.
- Respeitar a preferência por movimento reduzido (troca de pose imediata e a mesma mensagem em texto), sem áudio automático nem flashes.
- Testar teclado, zoom de 200%, vírgula decimal e valores altos.
- Toda celebração tem uma mensagem textual equivalente.
