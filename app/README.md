# Reciclalá · MVP responsivo

React + TypeScript + Vite. Dados fictícios (Turma 2º B, Escola Exemplo), salvos no `localStorage` do navegador.

## Executar

```bash
cd app
npm install
npm run dev        # http://localhost:5173
npm test           # critérios de aceite (Vitest)
npm run build      # gera dist/ (abrir com npm run preview)
```

## Estrutura

- `src/domain/campanha.ts` — taxa, marcos, missões e rotas dos dois mapas (porta de `../campanha.js`).
- `src/domain/regras.ts` — kg → gramas inteiras, pontos = piso(g × taxa ÷ 1000), fase, R$ → centavos, formatação pt-BR.
- `src/domain/estado.ts` — coletas, conferência idempotente, caixa (venda / reserva / pagamento), projetos, certificado.
- `src/domain/aceite.test.ts` — os critérios de aceite do CLAUDE.md.
- `src/domain/catalogo.ts` — peças do guarda-roupa (porta de `armario/catalogo.js` do kit v3), categorias e perfis fictícios Bia e Caio.
- `src/movimento/` — atlas e reprodutor das folhas de sprite (porta de `movimento/atlas.js` e `player.js`): base + roupa + calçado + acessório no mesmo quadro.
- `src/paginas/Armario.tsx` — Guarda-roupa (`#/armario`): perfil, saldo individual, provador, comprar e vestir.
- `src/components/Ilha.tsx` — mapa, marcos e travessia do Lá em sprites (marcha, corrida, salto, pouso e comemoração) com o visual do perfil escolhido.
- `src/paginas/` — Entrada (landing), Escolas (página para a coordenação), Cadastro, Trilha, Coletas, Caixa, Conquistas e Certificado.
- `src/tres/cenaLa.ts` e `src/components/La3D.tsx` carregam `public/modelo/la-hero.glb` sob demanda. A chegada automática passa para a respiração. A cabeça acompanha o ponteiro. A rolagem controla a passada nos dois sentidos. Toque, clique ou Enter ativam o salto. A cena usa o visual do aluno ativo e pausa fora da tela. Com movimento reduzido, o navegador usa o sprite estático. A fonte editável está em `../blender/La-Hero.blend`.
- `src/components/Site.tsx` — cabeçalho do site (menu recolhível abaixo de 1024 px) e rodapé.

## Roteiro de teste manual

0. **Entrada** (`#/`): mova o mouse perto do Lá (ele vira o corpo e o boné), role a página (ele caminha e gira de costas, até 28 px e 6° no palco) e toque nele (pula e troca a fala). Navegue pelas seções pelo menu (A ilha, Como funciona, Caixa; cada uma tem endereço próprio, como `#/?s=caixa-coletivo`). Em Leitura coletiva, o hero troca “Registrar coleta” por “Ver a trilha da turma”. O placar do hero e a faixa final mudam conforme a turma já esteja cadastrada. **Para escolas** (`#/escolas`): o que a escola decide, o que fica protegido, demonstração × integração e dúvidas. **Cadastro** (`#/cadastro`): envie vazio para ver os erros por campo, preencha e conclua; a turma nova aparece no cabeçalho do app e o projeto opcional, no Caixa.

1. **Trilha** (modo Representante): registre `1,250` → aparece “Em conferência”, pontos seguem 0. Clique “Confirmar 1,250 kg” → 12 pontos.
2. Registre e confirme `0,050` → 13 pontos. Depois `3,700` → 50 pontos: o Lá parte de costas, caminha até a Estação de coleta e salta.
3. Registre `45` e confirme: o Lá atravessa vários marcos até o Mirante; “Trilha concluída” e “Ver certificado”.
4. **Coletas**: “Pedir ajuste” → “Corrigir pesagem” volta para conferência. Teste `1,2345` (erro ao lado do campo, valor mantido). Ajuste a taxa de pontos.
5. **Caixa**: venda R$ 80 → reserva R$ 50 para Camisas → R$ 30 livres; pagamento de R$ 50 do projeto → saldo R$ 30, livre R$ 30.
6. **Conquistas**: visualizar e imprimir o certificado (selo de prévia de demonstração).
7. Alterne **Leitura coletiva** no cabeçalho: controles de escrita somem, navegação continua.
8. Em “Controles da demonstração” (rodapé): simular falha de conexão (aparece “Tentar de novo”) e reiniciar a demo. Para ver a tela de falha de uma tela inteira, abra qualquer rota com `?falha=1` (ex.: `#/coletas?falha=1`): o cabeçalho continua navegável.
9. **Guarda-roupa (kit v3)**: reinicie a demo. Em Coletas, escolha Bia como responsável por 5 kg e confirme → Bia 50 pts, turma 50 pts. Em Guarda-roupa, prove o Fone (sem cobrança), depois “Comprar e vestir” a Jaqueta Folha → Bia 5 pts, turma 50, caixa intacto. Troque para Caio: saldo e armário separados. Volte à Bia, confirme mais 5 kg → o Lá corre até a Horta vestindo a jaqueta, que também aparece no Lá 3D da entrada.
10. Redimensione abaixo de 768 px: troca de mapa com o Lá na mesma fase; abaixo de 640 px, painel antes do mapa.
11. Ative “reduzir movimento” no sistema: pose e mensagem trocam na hora, sem travessia.

## Demonstração × integração com a escola

| Funciona na demonstração | Exige integração |
|---|---|
| Registro, conferência simulada, pontos, fases, travessia | Quem confere a pesagem e como ela é comprovada |
| Taxa de pontos configurável | Configuração de campanhas, marcos e emissão no servidor |
| Modos leitura / representante | Autenticação e autorização reais; acesso de leitura definido pela escola |
| Caixa em centavos, reservas e pagamentos | Persistência no servidor e prestação de contas oficial |
| Certificado com selo de prévia | Emissão oficial com emissor validado |
| Idempotência por id da coleta | Servidor aplicar cada confirmação uma única vez pelo id |
| Perfis fictícios, saldo individual, compras e visual salvos no navegador | Contas de alunos, atribuição da entrega, autorização e saldo no servidor; compra como transação idempotente |
| Preços das peças e taxa como parâmetros da campanha | Catálogo e preços definidos pela escola por campanha |

## Contas no ambiente local

Rode `npm run dev` e use **Entrar**. Contas: `bia` (aluna), `caio` (representante), `nina` (professora). Senha fictícia: `reciclala-demo`. A sessão vem do servidor local e termina no logout ou quando o servidor reinicia. O build estático sem o servidor não oferece login, exceto com `VITE_DEMO_ESTATICA=1`: nesse modo, usado na demo do GitHub Pages, a sessão e os acessos criados ficam no navegador (`src/state/pilotoEstatico.ts`) e a tela Entrar oferece atalhos por papel. Não é autenticação. Sessões e autorização da interface são para a demonstração: pesos, pontos, perfis equipados e caixa continuam no localStorage, sem sincronização entre dispositivos. Não use dados de alunos reais, nem publique essas credenciais. Para produção, mantenha identidade, dados e autorização no backend da escola.

### Cadastrar um aluno no piloto

Entre como Caio ou Nina e abra **Alunos**. Informe um apelido fictício e guarde o usuário e a senha mostrados no cadastro; a senha não é exibida de novo nem gravada em texto. O novo aluno passa a aparecer no formulário de coleta. Abra uma sessão com o usuário gerado para usar seu guarda-roupa.

Cada porta do servidor local tem seu próprio cadastro de acessos; o arquivo local com hashes fica fora do projeto. Os acessos permanecem após reiniciar o servidor. **Reiniciar demonstração** limpa coletas, pontos e peças do navegador, mas não apaga os acessos. Este piloto ainda atende uma turma por ambiente. Para uma escola com várias turmas e dispositivos, transfira também coletas, caixa, carteiras e vínculos para um backend com autorização.
