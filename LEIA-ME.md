# Reciclalá · Kit v2
Abra index.html para experimentar a trilha offline. Digite 5 kg e use Registrar coleta. O mapa permanece no portão até você escolher Confirmar na demo. Com 50 kg acumulados, surge o certificado de exemplo. Recarregar a página reinicia a simulação. O caixa ilustrado tem valores independentes da pesagem.

## Para o Claude
**Claude Code.** Extraia o ZIP. Abra a pasta que contém CLAUDE.md e index.html no Claude Code. Use a mensagem no final de CLAUDE.md. O modelo GLB, as duas ilhas e os PNGs já estão nas pastas referenciadas.

**Claude no chat.** Envie CLAUDE.md e Referencia-Visual-Reciclala.jpg para apresentar o projeto. Para ele montar a interface com as artes originais, disponibilize também os arquivos de mascote/, mapa/, efeitos/ e marca/, além de campanha.js e tokens.json, no projeto em que o código será executado. A prancha JPG é uma referência; cada peça de produção está separada no ZIP.

## Conteúdo
campanha.js é a configuração única da campanha de exemplo. Cada composição do mapa tem coordenadas de 0 a 100 a partir do canto superior esquerdo. Ajuste as rotas se mudar o enquadramento.

O GLB é uma interpretação geométrica leve para uso em tempo real. Os clipes Caminhar (0,8 s) e Subir de fase (1 s) animam pivôs de braços, pernas e corpo. A frente aponta para +Z. A demonstração usa renders PNG para funcionar sem uma biblioteca 3D.

As fontes especificadas são Bricolage Grotesque e DM Sans. A demonstração offline usa as fontes disponíveis no dispositivo. A especificação inclui as telas completas de Coletas, Caixa e Conquistas para a etapa de implementação; a prévia cobre o fluxo de peso e fase, um exemplo de orçamento e a emissão demonstrativa.
