/**
 * Cena 3D do Lá (modelo/la.glb). Carregada sob demanda para não pesar o primeiro acesso.
 * - Ponteiro: o Lá vira o corpo e inclina o boné na direção do mouse/dedo.
 * - Rolagem: a distância rolada "arrasta" o clipe Caminhar; ao sair do hero ele gira e parte de costas.
 * - pular(): toca o clipe "Subir de fase" uma vez.
 */
import {
  AmbientLight, AnimationAction, AnimationMixer, Box3, CircleGeometry, Clock, Color, DirectionalLight, HemisphereLight,
  LoopOnce, MathUtils, Mesh, MeshBasicMaterial, Object3D, PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export interface CenaLa {
  /** progresso do hero (0 no topo, 1 quando o hero saiu) e deslocamento desde a última chamada, em px */
  rolar(progresso: number, delta: number): void;
  /** ponteiro normalizado: -1 a 1 em x e y */
  apontar(x: number, y: number): void;
  pular(): void;
  /** veste as peças pelos IDs do catálogo (nós com extras.cosmetico); as outras voltam à escala zero */
  vestir(ids: string[]): void;
  pausar(pausado: boolean): void;
  destruir(): void;
}

export async function criarCenaLa(canvas: HTMLCanvasElement, url: string, reduzido: () => boolean): Promise<CenaLa> {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;

  const cena = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0.1, 6.4);
  camera.lookAt(0, 0, 0);

  cena.add(new HemisphereLight(new Color('#FFF8EA'), new Color('#7a2a22'), 1.6));
  cena.add(new AmbientLight(0xffffff, 0.35));
  const chave = new DirectionalLight(0xffffff, 2.4);
  chave.position.set(3, 4, 5);
  cena.add(chave);
  const contra = new DirectionalLight(new Color('#FFD45A'), 1.4);
  contra.position.set(-4, 2, -3);
  cena.add(contra);

  const gltf = await new GLTFLoader().loadAsync(url);
  const modelo = gltf.scene;

  // Normaliza: altura 2.4 unidades, pés no y = -1.2, centrado em x/z.
  const caixa = new Box3().setFromObject(modelo);
  const tamanho = caixa.getSize(new Vector3());
  const centro = caixa.getCenter(new Vector3());
  const escala = 2.4 / tamanho.y;
  const pivo = new Object3D();
  modelo.position.x -= centro.x;
  modelo.position.z -= centro.z;
  modelo.position.y += -caixa.min.y - 1.2 / escala; // pés em y = -1.2 depois da escala
  pivo.add(modelo);
  pivo.scale.setScalar(escala);
  cena.add(pivo);

  // Sombra de contato simples
  const sombra = new Mesh(new CircleGeometry(0.75, 40), new MeshBasicMaterial({ color: '#201D25', transparent: true, opacity: 0.22, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2;
  sombra.position.y = -1.19;
  sombra.scale.set(1, 0.55, 1);
  cena.add(sombra);

  // Grupos vestíveis do kit v3: começam com escala zero; vestir = escala 1, mantendo os pivôs originais.
  const vestiveis: Object3D[] = [];
  modelo.traverse(o => { if (typeof o.userData?.cosmetico === 'string') vestiveis.push(o); });

  // Expressão: no modelo as pontas internas das sobrancelhas descem e o Lá parece bravo.
  // Ergue as sobrancelhas e inclina as pontas internas para cima (cara de “bora!”, não de bronca).
  const sobrancelhas: { o: Object3D; y: number; lado: number }[] = [];
  modelo.traverse(o => {
    if (o.name === 'Sobrancelha') sobrancelhas.push({ o, y: o.position.y, lado: Math.sign(o.position.x) || 1 });
  });
  let surpresa = 0; // 0 a 1: sobe mais durante o pulo
  function expressao(t: number) {
    for (const s of sobrancelhas) {
      s.o.position.y = s.y + 0.035 + surpresa * 0.05 + Math.max(0, Math.sin(t * 0.9)) ** 8 * 0.02;
      s.o.rotation.z = -s.lado * (0.1 + surpresa * 0.08);
    }
  }
  expressao(0);

  const corpo = modelo.getObjectByName('Corpo') ?? modelo;
  const bone = modelo.getObjectByName('Bone');
  const boneBase = bone ? bone.rotation.clone() : null;
  const corpoBaseY = corpo.position.y;

  const mixer = new AnimationMixer(modelo);
  const clipe = (n: string) => gltf.animations.find(a => a.name === n);
  const caminhar: AnimationAction | null = clipe('Caminhar') ? mixer.clipAction(clipe('Caminhar')!) : null;
  const subir: AnimationAction | null = clipe('Subir de fase') ? mixer.clipAction(clipe('Subir de fase')!) : null;
  if (caminhar) {
    caminhar.play();
    caminhar.paused = true; // tempo controlado pela rolagem
    caminhar.setEffectiveWeight(0);
  }
  if (subir) {
    subir.setLoop(LoopOnce, 1);
    subir.clampWhenFinished = false;
  }

  const alvo = { yaw: 0, pitch: 0, giro: 0, pesoCaminhar: 0 };
  const atual = { yaw: 0, pitch: 0, giro: 0, pesoCaminhar: 0 };
  let tempoCaminhar = 0;
  let ultimaRolagem = 0;
  let pausado = false;
  let quadro = 0;
  const relogio = new Clock();

  function redimensionar() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // em telas estreitas, afasta a câmera para o Lá caber inteiro
      camera.position.z = w / h < 0.9 ? 7.7 : 6.4;
      camera.updateProjectionMatrix();
    }
  }

  function passo() {
    const dt = Math.min(relogio.getDelta(), 0.05);
    const t = relogio.elapsedTime;
    const parado = reduzido();
    redimensionar();

    const k = parado ? 1 : 1 - Math.pow(0.0015, dt); // amortecimento independente de fps
    atual.yaw += (alvo.yaw - atual.yaw) * k;
    atual.pitch += (alvo.pitch - atual.pitch) * k;
    atual.giro += (alvo.giro - atual.giro) * k;

    // o peso da caminhada some quando a rolagem para
    if (performance.now() - ultimaRolagem > 180) alvo.pesoCaminhar = 0;
    atual.pesoCaminhar += (alvo.pesoCaminhar - atual.pesoCaminhar) * (1 - Math.pow(0.02, dt));
    if (caminhar) {
      caminhar.setEffectiveWeight(parado ? 0 : atual.pesoCaminhar);
      caminhar.time = tempoCaminhar % caminhar.getClip().duration;
    }

    pivo.rotation.y = atual.yaw + atual.giro;
    pivo.rotation.x = atual.pitch;
    if (!parado) corpo.position.y = corpoBaseY + Math.sin(t * 2.2) * 0.02; // respiração
    if (bone && boneBase) {
      bone.rotation.z = boneBase.z - atual.yaw * 0.25;
      bone.rotation.x = boneBase.x + atual.pitch * 0.6;
    }
    mixer.update(parado ? 0 : dt);
    surpresa = subir?.isRunning() ? Math.min(1, surpresa + dt * 6) : Math.max(0, surpresa - dt * 3);
    expressao(parado ? 0 : t);
    sombra.scale.x = 1 - Math.abs(Math.sin(t * 2.2)) * 0.03;
    renderer.render(cena, camera);
    if (!pausado && !parado) quadro = requestAnimationFrame(passo);
  }

  const iniciar = () => {
    cancelAnimationFrame(quadro);
    relogio.getDelta();
    quadro = requestAnimationFrame(passo);
  };
  iniciar();

  return {
    rolar(progresso, delta) {
      if (reduzido()) return iniciar();
      alvo.giro = MathUtils.clamp(progresso, 0, 1) * Math.PI * 0.95; // vira de costas ao sair do hero
      if (Math.abs(delta) > 0) {
        tempoCaminhar += Math.abs(delta) * 0.0016;
        alvo.pesoCaminhar = 1;
        ultimaRolagem = performance.now();
      }
      if (pausado) return;
    },
    apontar(x, y) {
      if (reduzido()) return;
      alvo.yaw = MathUtils.clamp(x, -1, 1) * 0.55;
      alvo.pitch = MathUtils.clamp(y, -1, 1) * 0.14;
    },
    pular() {
      if (!subir) return;
      if (reduzido()) return iniciar();
      subir.reset().setEffectiveWeight(1).fadeIn(0.08).play();
    },
    vestir(ids) {
      for (const o of vestiveis) o.scale.setScalar(ids.includes(o.userData.cosmetico) ? 1 : 0);
      renderer.render(cena, camera);
    },
    pausar(p) {
      pausado = p;
      if (!p) iniciar();
      else cancelAnimationFrame(quadro);
    },
    destruir() {
      cancelAnimationFrame(quadro);
      mixer.stopAllAction();
      renderer.dispose();
      cena.traverse(o => {
        const m = o as Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as MeshBasicMaterial | MeshBasicMaterial[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach(x => x.dispose());
      });
    },
  };
}
