(() => {
  const config = window.RECICLALA_CAMPANHA;
  const get = id => document.getElementById(id);
  const asset = path => window.RECICLALA_ASSETS?.[path] || path;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const { stages, maps, pointsPerKg } = config;
  const wide = matchMedia('(min-width: 768px)');
  const map = () => maps[wide.matches ? 'desktop' : 'celular'];
  const anchor = i => i ? map().paths[i-1].at(-1) : map().paths[0][0];
  const rules = window.ReciclalaRegras;
  const fmt = grams => (grams/1000).toLocaleString('pt-BR', {maximumFractionDigits:3});
  let grams = 0, pending = 0;
  let current = 0;
  let moving = false;
  const names = ['frente','saudacao','costas','passo-esquerdo','passo-direito','salto'];
  const labels = ['Frente','Saudação','Costas','Passo à esquerda','Passo à direita','Salto'];
  document.querySelectorAll('[data-asset]').forEach(img => img.src = asset(img.dataset.asset));
  function makeImage(path, alt = '') {
    const img = document.createElement('img');
    img.src = asset(path); img.alt = alt; return img;
  }
  names.forEach((name,i) => {
    const fig = document.createElement('figure'), label = document.createElement('figcaption');
    label.textContent = labels[i]; fig.append(makeImage('mascote/'+name+'.png'),label); get('poses').append(fig);
  });
  for (const [name,hex] of Object.entries({Tomate:'#FF4438',Ação:'#BD281F',Tinta:'#201D25',Papel:'#FFF8EA',Sol:'#FFD45A',Folha:'#B9E969',Água:'#98EBE7'})) {
    const item = document.createElement('span'), swatch=document.createElement('i');
    swatch.style.background=hex; item.append(swatch,name+' '+hex);get('swatches').append(item);
  }
  function place(el, xy) { el.style.left = xy[0]+'%'; el.style.top = xy[1]+'%'; }
  function pose(name) {const img=get('walker'); if(img.dataset.pose !== name){img.src=asset('mascote/'+name+'.png');img.dataset.pose=name;}}
  function drawPins() {
    get('pins').replaceChildren();
    stages.forEach((stage,i) => {
      const state = i < current ? 'concluido' : i === current ? 'atual' : 'futuro';
      const pin = document.createElement('div'); pin.className = 'pin';
      place(pin,anchor(i)); pin.append(makeImage('mapa/marco-'+state+'.svg')); get('pins').append(pin);
    });
    place(get('player'),anchor(current));
  }
  const stageButtons = stages.map((stage,i) => {
    const li=document.createElement('li'), button=document.createElement('button'), mission=document.createElement('p');
    button.type='button';button.className='stage-choice';mission.textContent=stage.mission;
    mission.hidden=true;mission.id='missao-'+i;button.setAttribute('aria-controls',mission.id);
    button.setAttribute('aria-expanded','false');
    button.addEventListener('click',()=>{mission.hidden=!mission.hidden;button.setAttribute('aria-expanded',String(!mission.hidden));});
    li.append(button,mission);get('stage-list').append(li);return button;
  });
  function render() {
    const stage=stages[current], next=stages[current+1], points=rules.pontos(grams,pointsPerKg);
    get('number').textContent='FASE '+(current+1)+' DE '+stages.length;
    get('stage').textContent=stage.name; get('mission').textContent=stage.mission;
    get('points').textContent=points+' pontos'; get('kg').textContent=fmt(grams)+' kg confirmados';
    get('progress').max=(next||stage).points||1; get('progress').value=Math.min(points,get('progress').max);
    get('remaining').textContent=next?'Faltam '+Math.max(0,next.points-points)+' pontos para '+next.name+'.':'Trilha concluída · certificado liberado.';
    get('pending').hidden=!pending;
    get('pending-info').textContent='Em conferência · '+fmt(pending)+' kg';
    get('register').disabled=Boolean(pending)||moving; get('weight').disabled=Boolean(pending)||moving;
    get('confirm').disabled=moving;
    get('certificate').hidden=Boolean(next);get('certificate').href='certificado.html?gramas='+grams;
    stageButtons.forEach((btn,i)=>btn.textContent=stages[i].name+' · '+stages[i].points+' pts · '+(i<current?'concluída':i===current?'atual':'futura'));
    drawPins();
  }
  function sparkle(xy) {
    const fx=get('fx');fx.replaceChildren();place(fx,xy);
    for(let i=0;i<7;i++){const star=makeImage('efeitos/brilho.svg');const angle=i*Math.PI*2/7;star.style.setProperty('--dx',Math.cos(angle)*59+'px');star.style.setProperty('--dy',Math.sin(angle)*52-18+'px');fx.append(star);}
    setTimeout(()=>fx.replaceChildren(),730);
  }
  function walk(from, instant) {
    if(instant || reduced.matches) return Promise.resolve();
    const start=performance.now();
    return new Promise(done => {
      function frame(now) {
        const t=Math.min(1,(now-start)/950);
        if(t>=1 || reduced.matches){done();return;}
        const layout=map(), path=layout.paths[from], ratio=layout.aspect[1]/layout.aspect[0];
        const lengths=[0];
        for(let i=1;i<path.length;i++) lengths.push(lengths[i-1]+Math.hypot(path[i][0]-path[i-1][0],ratio*(path[i][1]-path[i-1][1])));
        const distance=lengths.at(-1)*t*t*(3-2*t);
        let i=1;while(i<path.length-1 && distance>lengths[i])i++;
        const a=path[i-1],b=path[i],u=(distance-lengths[i-1])/(lengths[i]-lengths[i-1]);
        place(get('player'),a.map((v,k)=>v+(b[k]-v)*u));pose(b[0]<a[0]?'passo-esquerdo':'passo-direito');
        const step=(now-start)/240*2*Math.PI;get('walker').style.transform='translateY('+(-Math.abs(Math.sin(step))*4)+'px) rotate('+Math.sin(step)*4+'deg)';
        requestAnimationFrame(frame);
      }requestAnimationFrame(frame);
    });
  }
  get('collect').addEventListener('submit',event=>{
    event.preventDefault(); if(pending||moving)return;
    const input=get('weight'), value=rules.gramas(input.value);
    if(value===null || !Number.isSafeInteger((grams+value)*pointsPerKg)){
      input.setAttribute('aria-invalid','true');get('live').textContent='Informe um peso positivo em kg com até três casas decimais, por exemplo 1,250.';input.focus();return;
    }
    input.removeAttribute('aria-invalid');pending=value;render();get('live').textContent='Coleta registrada. Os pontos entram após a confirmação.';get('confirm').focus();
  });
  get('confirm').addEventListener('click',async()=>{
    if(!pending||moving)return;
    const added=pending;moving=true;pending=0;grams+=added;const goal=rules.fase(rules.pontos(grams,pointsPerKg),stages);
    const advanced=goal>current;get('live').textContent='Coleta confirmada.';render();
    while(current<goal){await walk(current,reduced.matches);current++;drawPins();}
    get('walker').style.transform='';
    if(advanced && !reduced.matches){pose('salto');sparkle(anchor(current));await new Promise(resolve=>setTimeout(resolve,680));}
    pose('frente');moving=false;render();
    get('live').textContent=advanced?'Fase conquistada! '+stages[current].name+'.':'Coleta confirmada: '+fmt(added)+' kg.';
    if(current===stages.length-1)get('certificate').focus({preventScroll:true});else get('weight').focus({preventScroll:true});
  });
  wide.addEventListener('change',drawPins);
  let scheduled=false;
  function hero(){scheduled=false;const panel=get('inicio'),fraction=Math.min(1,Math.max(0,-panel.getBoundingClientRect().top/panel.offsetHeight));get('hero-la').style.transform=reduced.matches?'none':'translateY('+(-fraction*28)+'px) rotate('+fraction*6+'deg)';}
  addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(hero);}},{passive:true});
  reduced.addEventListener('change',hero);hero();render();
})();