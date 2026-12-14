# Reciclalá • Hero 3D

## Teste no site
Na pasta extraída, entre em `app`, rode `npm ci` e depois `npm run dev`. Abra o endereço mostrado pelo Vite. A tela inicial usa o componente React em `src/components/La3D.tsx` e o controlador em `src/tres/cenaLa.ts`. O modelo está em `public/modelo/la-hero.glb`. O serviço de contas de demonstração acompanha o servidor de desenvolvimento.

O Lá chega com um pequeno salto e passa a respirar. Mova o ponteiro pela abertura, role nos dois sentidos e clique no personagem para testar o salto. No celular, arraste a página para caminhar e toque no Lá para pular. O botão também responde a Enter e espaço. Quem usa a preferência de movimento reduzido vê uma pose fixa com as peças da conta ativa.

## Edição no Blender
Abra `blender/La-Hero.blend` no Blender. A cena foi produzida com Blender 3.3.21 LTS, renderizador Cycles, 30 quadros/s. Os marcadores na linha do tempo indicam os trechos abaixo. A tecla 0 do teclado numérico mostra a câmera. Use a barra de espaço para reproduzir.

| Trecho | Quadros inclusivos | No navegador |
| --- | --- | --- |
| Chegada | 1–46 | Uma vez ao entrar |
| Respiro | 47–119 | Ciclo suave enquanto o personagem aguarda |
| Passada | 120–160 | Rolagem controla o sentido e a fase do ciclo |
| Salto | 161–199 | Clique, toque ou teclado |

Os pivôs são objetos vazios articulados. Edite as curvas de Corpo, Cabeca, Bone, BracoE/D, CoxaE/D, JoelhoE/D e SacolaE/D. Os itens do guarda-roupa têm o atributo personalizado `cosmetico`. Para inspecionar uma peça no Blender, ajuste a escala do grupo para 1 nos três eixos. A jaqueta e os calçados têm múltiplos encaixes. A escala inicial dos grupos é zero.

A direção do olhar e o deslocamento horizontal na tela são calculados em tempo real. A câmera e o cenário de estúdio pertencem à prévia. O site ilumina o modelo em Three.js e usa o fundo da interface.

## Reexportação
Na pasta extraída, abra o Terminal e rode o comando abaixo com Blender 3.3 LTS. Ele cria `blender/la-hero.glb`. Depois de conferir a animação, copie o arquivo para `app/public/modelo/la-hero.glb`.

```bash
/Applications/Blender.app/Contents/MacOS/Blender -b blender/La-Hero.blend --python-exit-code 1 -P blender/exportar.py
```

O exportador preserva os quatro trechos da linha do tempo como clipes independentes e os seis itens do catálogo. Para mudar a duração, atualize também os intervalos no exportador.
