# Reciclalá

Uma turma de escola transforma o peso dos recicláveis em progresso numa trilha ilustrada, e a receita da venda em decisões coletivas, como as camisas do interclasse. O mascote é o **Lá**, uma lixeira vermelha de boné e tênis.

**Demo ao vivo:** https://draziw4.github.io/reciclala/ — entre como Bia, Caio ou Nina para ver cada papel. Os dados ficam só no seu navegador.

![Referência visual da Reciclalá: as duas ilhas, as poses do Lá e a paleta](Referencia-Visual-Reciclala.jpg)

## O que há aqui

- **Landing** com o Lá em 3D (three.js), que caminha conforme a rolagem, acompanha o ponteiro e pula ao toque. Com movimento reduzido, a cena vira uma pose estática.
- **Trilha** em duas composições de mapa, para celular e desktop. O Lá atravessa os marcos em sprites e celebra cada fase conquistada.
- **Coletas** com peso em gramas inteiras e vírgula decimal. A conferência é idempotente: cada coleta soma pontos uma única vez.
- **Caixa da turma** em centavos inteiros, com venda, reserva para projeto e pagamento, e o saldo livre sempre à vista.
- **Guarda-roupa** com carteira individual de pontos, provador e peças que aparecem no Lá da trilha e da landing.
- **Conquistas** com certificado imprimível e selo de demonstração.
- **Papéis locais** (estudante, representante e docente) com sessão em cookie HttpOnly, servida por um plugin do Vite só em localhost.
- **Design system** com tokens e componentes documentados em [`design-system/`](design-system/).
- **Fonte 3D** do Lá no Blender, com o script de exportação, em [`blender/`](blender/).

## Stack

React 18, TypeScript, Vite 6, Vitest, Playwright, axe, three.js e Blender. Não há backend: os dados da demonstração ficam no `localStorage`.

## Executar

```bash
cd app
npm install
npm run dev     # http://localhost:5173
npm test        # critérios de aceite
npm run test:e2e # fluxo completo e acessibilidade, no Chrome instalado
```

Os detalhes, o roteiro de teste manual e as contas fictícias de demonstração estão em [`app/README.md`](app/README.md).

## Demonstração × produção

Tudo usa dados fictícios: a Turma 2º B da Escola Exemplo. Autenticação, conferência oficial da pesagem e prestação de contas ainda dependem de integração com a escola. A tabela completa está no README do app.

## Origem

O projeto partiu de um kit de briefing com direção de arte, regras da campanha e assets ([`CLAUDE.md`](CLAUDE.md), [`LEIA-ME.md`](LEIA-ME.md) e a prancha de referência). A implementação foi feita com o Claude Code.

## Licença

O código usa a licença [MIT](LICENSE). O nome Reciclalá, o mascote Lá e toda a arte têm [direitos reservados](LICENSE-ARTE.md).
