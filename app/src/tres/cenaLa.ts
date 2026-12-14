import {
  AnimationMixer, CircleGeometry, DirectionalLight, Group, HemisphereLight, MathUtils,
  Mesh, MeshBasicMaterial, OrthographicCamera, PMREMGenerator, Scene, SRGBColorSpace,
  WebGLRenderer, type Object3D,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export interface CenaLa {
  rolar(progresso: number): void;
  apontar(x: number, y: number): void;
  pular(): void;
  vestir(ids: string[]): void;
  pausar(pausado: boolean): void;
  destruir(): void;
}

function liberar(raiz: Object3D) {
  raiz.traverse(objeto => {
    if (!(objeto instanceof Mesh)) return;
    objeto.geometry.dispose();
    const materiais = Array.isArray(objeto.material) ? objeto.material : [objeto.material];
    for (const material of materiais) material.dispose();
  });
}

export async function criarCenaLa(canvas: HTMLCanvasElement, url: string, sinal: AbortSignal): Promise<CenaLa> {
  const resposta = await fetch(url, { signal: sinal });
  if (!resposta.ok) throw new Error('Falha ao baixar o modelo do Lá.');
  const gltf = await new GLTFLoader().parseAsync(await resposta.arrayBuffer(), '');
  const modelo = gltf.scene;
  const cabeca = modelo.getObjectByName('Cabeca');
  const corpo = modelo.getObjectByName('Corpo');
  if (sinal.aborted || !cabeca || !corpo) {
    liberar(modelo);
    throw new Error('Cena indisponível.');
  }

  const mixer = new AnimationMixer(modelo);
  function acao(nome: string) {
    const clipe = gltf.animations.find(a => a.name === nome);
    if (!clipe) throw new Error('Clipe ausente: ' + nome);
    const a = mixer.clipAction(clipe);
    a.paused = true;
    return a.play();
  }
  const chegada = acao('Chegada');
  const respiro = acao('Respiro');
  const passada = acao('Passada');
  const salto = acao('Salto');

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = SRGBColorSpace;
  const cena = new Scene();
  const camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 40);
  camera.position.set(0, 2.9, 9.5);
  camera.lookAt(0, 1.69, 0);
  const palco = new Group();
  palco.add(modelo);
  cena.add(palco);
  const luz = new DirectionalLight(0xfff4de, 1.82);
  luz.position.set(-3, 5, 4);
  const recorte = new DirectionalLight(0xffdda5, 2.6);
  recorte.position.set(3, 4, -4);
  cena.add(luz, recorte, new HemisphereLight(0xfff8ed, 0xffcfb5, 1.05));
  const estudio = new RoomEnvironment();
  const gerador = new PMREMGenerator(renderer);
  const ambiente = gerador.fromScene(estudio, 0.032);
  cena.environment = ambiente.texture;
  cena.environmentIntensity = 0.44;
  estudio.dispose();
  gerador.dispose();

  const pecas: Object3D[] = [];
  modelo.traverse(o => {
    if (typeof o.userData.cosmetico === 'string') pecas.push(o);
  });
  const sombra = new Mesh(new CircleGeometry(1, 64), new MeshBasicMaterial({
    color: 0x572a26, transparent: true, opacity: 0.19, depthWrite: false,
  }));
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = -0.012;
  cena.add(sombra);

  const tamanho = new ResizeObserver(() => {
    const largura = canvas.clientWidth;
    const altura = canvas.clientHeight;
    if (!largura || !altura) return;
    const aspecto = largura / altura;
    const metade = Math.max(2.02, 1.72 / aspecto);
    camera.left = -metade * aspecto;
    camera.right = metade * aspecto;
    camera.top = metade;
    camera.bottom = -metade;
    camera.updateProjectionMatrix();
    renderer.setSize(largura, altura, false);
  });
  tamanho.observe(canvas);

  const alvo = { x: 0, y: 0, pagina: 0 };
  let olharX = 0, olharY = 0, pagina = 0, caminhada = 0;
  let tempo = 0, inicioSalto = -10, anterior = 0, quadro = 0;
  let pausado = true;
  const duracaoEntrada = chegada.getClip().duration;
  const duracaoSalto = salto.getClip().duration;
  const suave = MathUtils.smoothstep;
  const amortecer = MathUtils.damp;

  const poseCabeca = cabeca.quaternion.clone();
  const articulacao = cabeca;
  const tronco = corpo;
  function desenhar(agora: number) {
    const dt = anterior ? Math.min(0.06, (agora - anterior) / 1000) : 0;
    anterior = agora;
    tempo += dt;
    olharX = amortecer(olharX, alvo.x, 8, dt);
    olharY = amortecer(olharY, alvo.y, 8, dt);
    pagina = amortecer(pagina, alvo.pagina, 13, dt);
    const andando = Math.min(1, Math.abs(alvo.pagina - pagina) * 50);
    caminhada = amortecer(caminhada, andando, andando > caminhada ? 18 : 6, dt);

    // O tempo da passada é absoluto. Voltar ao mesmo trecho recupera o mesmo passo.
    const pulando = tempo - inicioSalto;
    const pesoSalto = suave(pulando, 0, 0.12) * (1 - suave(pulando, duracaoSalto - 0.18, duracaoSalto));
    const pesoEntrada = (1 - suave(tempo, duracaoEntrada - 0.37, duracaoEntrada))
      * (1 - pesoSalto) * (1 - suave(pagina, 0, 0.09));
    const livre = 1 - pesoSalto - pesoEntrada;
    salto.time = Math.min(pulando, duracaoSalto);
    salto.setEffectiveWeight(pesoSalto);
    chegada.time = Math.min(tempo, duracaoEntrada);
    chegada.setEffectiveWeight(pesoEntrada);
    passada.time = (pagina * 3.5 % 1) * passada.getClip().duration;
    passada.setEffectiveWeight(caminhada * livre);
    respiro.time = tempo % respiro.getClip().duration;
    respiro.setEffectiveWeight((1 - caminhada) * livre);
    mixer.update(0);

    palco.rotation.y = -0.18 + olharX * 0.27 - pagina * 0.83;
    palco.position.x = -0.35 * pagina + 0.36 * (1 - suave(tempo, 0, 0.95));
    poseCabeca.copy(articulacao.quaternion);
    articulacao.rotateY(olharX * 0.35);
    articulacao.rotateX(olharY * 0.19);
    const altura = Math.max(0, tronco.position.y - 0.02);
    sombra.scale.set(1.06 - altura * 0.65, 0.57 - altura * 0.35, 1);
    sombra.position.x = palco.position.x;
    sombra.material.opacity = 0.2 - altura * 0.28;
    renderer.render(cena, camera);
    articulacao.quaternion.copy(poseCabeca);
    quadro = requestAnimationFrame(desenhar);
  }

  return {
    rolar(f) { alvo.pagina = MathUtils.clamp(f, 0, 1); },
    apontar(x, y) {
      alvo.x = MathUtils.clamp(x, -1, 1);
      alvo.y = MathUtils.clamp(y, -1, 1);
    },
    pular() {
      if (tempo - inicioSalto < duracaoSalto) return;
      tempo = Math.max(tempo, duracaoEntrada);
      inicioSalto = tempo;
    },
    vestir(ids) {
      for (const peca of pecas) {
        peca.visible = ids.includes(peca.userData.cosmetico);
        peca.scale.setScalar(peca.visible ? 1 : 0);
      }
    },
    pausar(valor) {
      if (pausado === valor) return;
      pausado = valor;
      cancelAnimationFrame(quadro);
      anterior = 0;
      if (!pausado) quadro = requestAnimationFrame(desenhar);
    },
    destruir() {
      cancelAnimationFrame(quadro);
      tamanho.disconnect();
      mixer.stopAllAction();
      mixer.uncacheRoot(modelo);
      liberar(cena);
      ambiente.dispose();
      renderer.dispose();
    },
  };
}
