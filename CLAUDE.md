# Reciclalá · Design system v2
## Direção de arte
A turma transforma peso em progresso e receita em decisões coletivas. A linguagem visual vem dos adesivos de skate, dos brinquedos de vinil e dos mapas de aventura. O vermelho-tomate pertence ao mascote e às ações principais. Fundo marfim, tinta escura e espaços generosos deixam o vermelho respirar. A ilha traz o verde e o turquesa para a experiência.

## Marca e personagem
Nome proposto para o mascote: **Lá**. Corpo de lixeira vermelha, tampa inclinada como boné, sobrancelhas expressivas, luvas claras e tênis altos. O sorriso e a aba são a assinatura em silhueta. No cabeçalho, use a marca curta junto de “Reciclalá”. Em avatar de 32 px, use só o rosto. Reserve uma margem de 1/4 da altura da marca. No hero, use a pose de saudação. Na trilha, use os perfis. Na conquista, use o salto. A vista traseira serve para o personagem partir em direção ao próximo destino.

## Cor e tipografia
| Token | Valor | Aplicação |
|---|---|---|
| radiante | #FF4438 | Mascote, grafismos e áreas grandes com tinta escura |
| acao | #BD281F | Botão primário com texto branco |
| tinta | #201D25 | Texto, contornos e botões secundários |
| papel | #FFF8EA | Fundo principal e cartões |
| sol | #FFD45A | Certificados e fase atual, com texto escuro |
| folha | #B9E969 | Coleta confirmada, com texto escuro |
| agua | #98EBE7 | Aprendizado e extrato, com texto escuro |
| apoio | #655C62 | Legendas sobre papel |
Títulos em Bricolage Grotesque 800, corpo em DM Sans 400/600/700. Use system-ui como fallback. Hero 44–80 px, títulos de seção 28–44 px, corpo 16–18 px, legendas 14 px. Peso, pontos e reais usam algarismos tabulares. Use letras maiúsculas apenas em selos curtos.

## Layout e componentes
Escala de espaço: 4, 8, 12, 16, 24, 32, 48, 64 px. Raios: campo 12, cartão 20, etiqueta 999 px. Contorno de 2 px nas ações e sombra sólida de 3 px em destaque. Ao pressionar, o botão desce 2 px. Foco visível em dois tons. Alvo de toque mínimo de 44 × 44 px.
| Componente | Anatomia e comportamento |
|---|---|
| Navegação da turma | Trilha, Coletas, Caixa e Conquistas. Cabeçalho com turma ativa. Representante acessa também os controles de registro. |
| Botão | Verbo específico. Primário para “Registrar coleta”, secundário para “Ver extrato”. Durante o envio, mostrar “Registrando…” e impedir duplo envio. |
| Marco de fase | Concluída com ✓, atual com anel e número, futura com cadeado e meta. Toque revela nome, requisito e atividade. |
| Coleta | Material, peso líquido em kg, data e situação. Campo decimal aceita vírgula. Erro ao lado do campo e valor preenchido preservado. |
| Progresso | Exibir “120 de 200 pontos” e a diferença até o próximo marco. O último marco troca a barra por “Trilha concluída”. |
| Caixa da turma | Saldo disponível, entradas e saídas com sinal, data e finalidade. Projetos têm custo estimado, valor reservado e valor já gasto. |
| Projeto | Nome escolhido pela turma, meta em R$, arrecadado ou reservado e quanto falta. Usar camisa do interclasse como exemplo. |
| Certificado | Nome da turma, escola, conquista, kg confirmados, data e emissor. Versão para impressão com texto selecionável e prévia identificada na demonstração. |

## Telas
**Entrada.** Hero “A próxima fase começa na coleta.” Ação “Explorar a trilha”. No desktop, texto à esquerda e Lá em escala grande à direita. No celular, composição vertical com a chamada e o botão antes do mapa.
**Área da turma.** Uma conta por turma administrada por representante. Identifique a turma em toda ação que altera dados. Leitura coletiva do avanço e do caixa. A escola define o acesso de leitura. Evite expor dados pessoais dos alunos.
**Coletas.** Lista cronológica com estados “Em conferência”, “Confirmada” e “Precisa de ajuste”. Uma coleta pendente mantém o mapa no marco atual. A confirmação acrescenta o peso elegível uma única vez. A escola ainda escolherá quem confere e por qual método.
**Caixa e projetos.** Uma venda é uma entrada com o valor efetivamente recebido. Uma compra para o interclasse é uma saída. Reservar uma parte do saldo para um projeto é uma destinação interna. A despesa acontece ao pagar. Exemplo: entrada de R$ 80, reserva de R$ 50 e R$ 30 livres. Ao gastar os R$ 50 reservados, o saldo total passa a R$ 30 e o livre continua R$ 30.
**Conquistas.** Lista de certificados da turma, com data e ação para visualizar ou imprimir. Primeira entrada vazia: “O primeiro certificado chega ao concluir a trilha.”
**Estados transversais.** Carregando: manter espaço dos números. Vazio: oferecer a primeira ação. Falha: mostrar o que ficou pendente e “Tentar de novo”. Sucesso: anunciar em texto. Sem permissão de escrita: manter a navegação de leitura.

## Trilha piloto e aprendizagem
| Fase | Pontos de exemplo | Missão da turma |
|---|---:|---|
| Portão da escola | 0 | Combinar onde os materiais serão separados. |
| Estação de coleta | 50 | Reconhecer os materiais aceitos no ponto de coleta da escola. |
| Horta da turma | 100 | Distinguir o que pode ir para a compostagem do reciclável seco. |
| Oficina solar | 200 | Anotar quanto a venda rendeu e conferir o extrato. |
| Quadra do interclasse | 350 | Comparar dois orçamentos para as camisas e calcular quanto falta. |
| Mirante da conquista | 500 | Prestar contas do projeto e emitir o certificado da turma. |
Regra demonstrativa: 10 pontos por kg. Pesar em gramas inteiras; pontos = piso(gramas confirmadas acumuladas × taxa / 1000). Assim, pequenas coletas fracionadas somam. Configurar a taxa, os marcos e a emissão de certificados por campanha. Quilogramas, pontos e reais têm unidades explícitas.

## Movimento, responsividade e acesso
A rolagem do hero desloca o personagem no máximo 28 px e inclina até 6°. Usar o avanço da página como entrada, inclusive por toque ou teclado. Preservar a rolagem nativa. Na travessia, mover os pés ao longo da trilha, alternar perfil conforme o sentido e usar balanço curto a cada passo. Na chegada, fixar a posição antes de tocar o salto e as partículas. Uma celebração por avanço, com mensagem textual equivalente. Com movimento reduzido, trocar a pose imediatamente e exibir a mesma mensagem. Evitar áudio automático e flashes.
Até 639 px: uma coluna, margens de 16 px, navegação compacta e lista de fases equivalente ao mapa. De 640 a 1023 px: margens de 24 px e cartões em duas colunas quando couberem. A partir de 1024 px: área central de até 1200 px, 12 colunas e painel lateral da fase. Usar mesma ordem de leitura e mesmas ações em todas as larguras. Testar teclado, foco, zoom de 200%, vírgula decimal, valores altos e preferência por movimento reduzido.

## Handoff para implementação
Comece por um protótipo responsivo em português do Brasil. Se houver um projeto, siga sua stack. Para um projeto novo, a proposta é React, TypeScript e Vite. A demonstração HTML do kit funciona sem instalação. O MVP usa uma turma fictícia e dois modos de visualização: leitura coletiva e edição pelo representante. Trate esses modos como simulação local. Autenticação e autorização reais pertencem à integração futura.

### Peças fornecidas
| Uso | Arquivos |
|---|---|
| Identidade e interface | tokens.json para integração, tokens.css para estilos e marca/avatar.svg para cabeçalho e favicon |
| Hero e poses | mascote/saudacao.png na abertura; frente.png, costas.png, passo-esquerdo.png, passo-direito.png e salto.png na mesma pasta; todos com 512 × 512 px e canal alfa |
| Trilha | mapa/ilha-celular.webp abaixo de 768 px e mapa/ilha-desktop.webp a partir de 768 px, sempre com proporção integral; marcos SVG sobrepostos |
| Regras e rotas | campanha.js contém taxa de pontos, marcos, missões e um percurso por composição; regras.js contém o cálculo de gramas, pontos e fase |
| Movimento | demo.js contém a rolagem do hero e a travessia; modelo/la.glb contém a versão tridimensional simplificada com clipes Caminhar e Subir de fase |
| Conquista | efeitos/brilho.svg, efeitos/medalha.svg e certificado.html para abrir ou imprimir |
| Referência visual | Referencia-Visual-Reciclala.jpg reúne a arte das duas ilhas, poses e cores |

### O que implementar primeiro
1. Entregar a trilha com arte adaptativa, leitura da missão, progresso por peso confirmado e certificado ao chegar ao último marco.
2. Em Coletas, permitir que o representante registre material, data e peso. Em modo demo, oferecer um controle de conferência separado. Deixar quem valida e como comprova a pesagem em aberto para decisão da escola.
3. Em Caixa, apresentar entradas de venda, reservas e pagamentos por projeto. Usar centavos inteiros e formatar em pt-BR. Exibir quanto do saldo está livre.
4. Em Conquistas, mostrar o certificado individualizado por turma, campanha e marco. Identificar a versão fictícia como demonstração.
5. Testar os dois modos de leitura, a navegação pelo teclado e as duas composições do mapa. Em celular, manter peso e próxima meta acessíveis sem percorrer toda a ilha.

### Critérios de aceite
- Ao cadastrar 1,250 kg, os pontos continuam no valor anterior enquanto a coleta aguarda conferência. Após a confirmação, 1.250 g rendem 12 pontos na taxa piloto. Outra coleta confirmada de 0,050 kg leva o total a 13 pontos.
- Uma nova confirmação do mesmo registro preserva o total. Na integração ao backend, o identificador da coleta deve permitir que o servidor aplique cada confirmação uma vez.
- Ao atingir 5 kg confirmados, a turma chega a 50 pontos e libera a Estação de coleta. Uma entrega grande pode atravessar vários marcos. No último, liberar o certificado.
- Com movimento reduzido, atualizar fase, texto e certificado imediatamente. Redimensionar entre os dois mapas reposiciona o mascote na mesma fase.
- Uma coleta de 5 kg sozinha deixa o caixa intacto. Com venda recebida de R$ 80 e reserva de R$ 50 para camisas, exibir R$ 30 livres; depois de pagar as camisas com a reserva, os R$ 30 continuam livres.
- Distinguir no resultado final o que funciona na demonstração e o que exige integração pela escola.

### Mensagem para iniciar o trabalho
Implemente o MVP responsivo da Reciclalá seguindo este guia e a referência visual. Reaproveite os assets disponíveis e a lógica de campanha. Entregue primeiro o fluxo completo da turma, do registro da coleta ao avanço na trilha e à emissão do certificado. Use dados fictícios, mantenha a conferência do peso configurável e deixe a receita financeira vinculada à venda. Valide os critérios de aceite acima e explique como executar o projeto.
