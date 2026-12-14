# Peca

Um item do guarda-roupa: miniatura, nome, preço em pontos e as ações de provar, comprar, vestir.

- **Provar** é grátis e não salva nada; a miniatura ganha fundo água enquanto o provador mostra a peça.
- **Comprar e vestir** debita o preço uma única vez. Sem saldo, o botão fica desabilitado e diz quanto falta (“Faltam 30 pts”), nunca só fica cinza.
- **Vestir** e retirar não custam nada. Um item por espaço (roupa, calçado, acessório).
- No modo leitura (`podeComprar={false}`) fica só “Provar”.

O preço é parâmetro da campanha e o valor pago fica gravado na compra.
