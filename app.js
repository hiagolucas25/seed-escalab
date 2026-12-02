(function(){
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  const nav=$('#nav');let lenis=null;
  // bt-wrap: o texto dos botões ganha uma cópia para rolar no hover
  $$('.btn').forEach(b=>[...b.childNodes].forEach(n=>{if(n.nodeType===3&&n.textContent.trim()){const o=document.createElement('span');o.className='bt';const i=document.createElement('span');i.textContent=n.textContent.trim();o.appendChild(i);b.replaceChild(o,n);}}));
  // opções de foto do topo: ?topo=cava, ?topo=usina-sol, ?topo=hero-bh (padrão: hero-eolica)
  const topo=new URLSearchParams(location.search).get('topo');if(topo&&/^[a-z0-9-]+$/.test(topo))$('.hero-bg').src='assets/photos/'+topo+'.jpg';

  // nav: compacta ao rolar; fundo deslizante segue o mouse e a seção ativa
  const onNav=()=>nav.classList.toggle('compact',scrollY>80);
  addEventListener('scroll',onNav,{passive:true});onNav();


  // menu de celular e tablet
  const burger=$('#burger'),mnav=$('#mnav');
  const setMenu=o=>{burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?'Fechar menu':'Abrir menu');mnav.hidden=!o;};
  burger.addEventListener('click',()=>setMenu(burger.getAttribute('aria-expanded')!=='true'));
  $$('#mnav a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false);});

  // âncoras (com e sem rolagem suave)
  $$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
    const id=a.getAttribute('href');if(id==='#')return;const t=$(id);if(!t)return;e.preventDefault();
    const off=id==='#topo'||t.tagName==='SECTION'?0:-96;
    if(lenis)lenis.scrollTo(t,{offset:off,duration:1.4});else scrollTo({top:t.getBoundingClientRect().top+scrollY+off,behavior:reduce?'auto':'smooth'});
  }));

  // setores: setas passam os cartões no celular
  const mos=$('.mosaic'),tiles=$$('.tile'),mP=$('#mosPrev'),mX=$('#mosNext');
  const mosI=()=>Math.round(mos.scrollLeft/(tiles[0].offsetWidth+12));
  const mosUpd=()=>{const i=Math.min(tiles.length-1,mosI()),end=mos.scrollLeft+mos.clientWidth>=mos.scrollWidth-4;mP.disabled=mos.scrollLeft<4;mX.disabled=end;};
  mP.addEventListener('click',()=>mos.scrollBy({left:-(tiles[0].offsetWidth+12),behavior:'smooth'}));
  mX.addEventListener('click',()=>mos.scrollBy({left:tiles[0].offsetWidth+12,behavior:'smooth'}));
  mos.addEventListener('scroll',mosUpd,{passive:true});mosUpd();

  // benefícios: passar na lista troca a foto
  const ben=$$('#ben li'),bimg=$$('.bpanel .bp');
  const showB=i=>{ben.forEach((x,k)=>x.classList.toggle('on',k===i));bimg.forEach((x,k)=>x.classList.toggle('on',k===i));};
  ben.forEach((li,i)=>li.addEventListener('click',()=>showB(i)));

  // grande BH: municípios aparecem no clique, com zoom no mapa
  const MUN={"Belo Horizonte":["Belo Horizonte","Betim","Brumadinho","Caeté","Confins","Contagem","Esmeraldas","Ibirité","Igarapé","Juatuba","Lagoa Santa","Mateus Leme","Mário Campos","Nova Lima","Pedro Leopoldo","Raposos","Ribeirão das Neves","Rio Acima","Sabará","Santa Luzia","Sarzedo","São Joaquim de Bicas","São José da Lapa","Vespasiano"],"Sete Lagoas":["Araçaí","Baldim","Cachoeira da Prata","Caetanópolis","Capim Branco","Cordisburgo","Fortuna de Minas","Funilândia","Inhaúma","Jaboticatubas","Jequitibá","Maravilhas","Matozinhos","Papagaios","Paraopeba","Pequi","Prudente de Morais","Santana de Pirapama","Santana do Riacho","Sete Lagoas"],"Itabira":["Alvinópolis","Barão de Cocais","Bela Vista de Minas","Bom Jesus do Amparo","Catas Altas","Dionísio","Ferros","Itabira","João Monlevade","Nova Era","Nova União","Rio Piracicaba","Santa Bárbara","Santa Maria de Itabira","São Domingos do Prata","São Gonçalo do Rio Abaixo","São José do Goiabal","Taquaraçu de Minas"],"Conceição do Mato Dentro":["Alvorada de Minas","Conceição do Mato Dentro","Congonhas do Norte","Dom Joaquim","Itambé do Mato Dentro","Morro do Pilar","Passabém","Rio Vermelho","Santo Antônio do Itambé","Santo Antônio do Rio Abaixo","Serra Azul de Minas","Serro","São Sebastião do Rio Preto"],"Conselheiro Lafaiete":["Casa Grande","Catas Altas da Noruega","Congonhas","Conselheiro Lafaiete","Cristiano Otoni","Desterro de Entre Rios","Entre Rios de Minas","Itaverava","Ouro Branco","Queluzito","Santana dos Montes","São Brás do Suaçuí"],"Itaguara":["Belo Vale","Bonfim","Crucilândia","Itaguara","Itatiaiuçu","Jeceaba","Moeda","Piedade dos Gerais","Rio Manso"],"Pará de Minas":["Florestal","Onça de Pitangui","Pará de Minas","Pitangui","São José da Varginha"],"Ouro Preto":["Diogo de Vasconcelos","Itabirito","Mariana","Ouro Preto"]};
  // contornos do IBGE ficam em assets/mapa-*.js
  if(window.MAPA){$('#stateG').innerHTML=MAPA.state||'';$('#metro').innerHTML=MAPA.metro||'';$('#munis').innerHTML=(MAPA.mun||[]).join('');}
  const microBtns=$$('#micro button'),mpT=$('#mpTitle'),mpL=$('#mpList'),mpN=$('#mpCount'),mpanel=$('#mpanel'),tip=$('#mtip'),
    mapFig=$('.where-map'),svg=$('.where-map svg'),metro=$('#metro'),bhMark=$('#bhMark'),labG=$('#mlabels'),back=$('#mapBack');
  const regs=$$('.where-map .micro'),muns=$$('.where-map .mun'),NS='http://www.w3.org/2000/svg';let cur=null,timers=[];
  const desk=()=>innerWidth>900;
  // no celular, ao escolher uma microrregião a tela leva até o mapa com a lista logo abaixo
  const toMap=()=>{if(desk())return;const y=mapFig.getBoundingClientRect().top+scrollY-84;if(Math.abs(y-scrollY)<40)return;if(lenis)lenis.scrollTo(y,{duration:.9});else scrollTo({top:y,behavior:reduce?'auto':'smooth'});};
  const bbox=el=>{const b=el.getBBox(),p=Math.max(b.width,b.height)*.08;return [b.x-p,b.y-p,b.width+2*p,b.height+2*p];};
  // encaixa a área no mapa; com o painel aberto, reserva a faixa da direita para a lista
  const fit=([x,y,w,h],res=0)=>{const W=svg.clientWidth,H=svg.clientHeight||1,a=(W-res)/H;if(w/h>a){const n=w/a;y-=(n-h)/2;h=n;}else{const n=h*a;x-=(n-w)/2;w=n;}return [x,y,w*W/(W-res),h];};
  const labs=regs.filter(g=>g.dataset.c!=='Belo Horizonte').map(g=>{const b=g.getBBox(),t=document.createElementNS(NS,'text');
    t.setAttribute('x',b.x+b.width/2);t.setAttribute('y',b.y+b.height/2);t.textContent=g.dataset.c;labG.appendChild(t);return t;});
  const zoom=(el,anim=true)=>{const t=fit(bbox(el),cur&&desk()?270:0),ppu=svg.clientWidth/t[2],k=.9/ppu,fs=13/ppu,sw=3/ppu,tr=`translate(635.3 536) scale(${k}) translate(-635.3 -536)`;
    if(anim&&window.gsap){gsap.to(svg,{attr:{viewBox:t.join(' ')},duration:1.1,ease:'expo.inOut'});
      gsap.to(bhMark,{attr:{transform:tr},duration:1.1,ease:'expo.inOut'});
      gsap.to(labs,{attr:{'font-size':fs,'stroke-width':sw},duration:1.1,ease:'expo.inOut'});}
    else{svg.setAttribute('viewBox',t.join(' '));bhMark.setAttribute('transform',tr);labs.forEach(l=>{l.setAttribute('font-size',fs);l.setAttribute('stroke-width',sw);});}};
  const hot=(n,on)=>{muns.forEach(m=>m.classList.toggle('hot',on&&m.dataset.n===n));$$('#mpList li').forEach(li=>li.classList.toggle('hot',on&&li.dataset.n===n));};
  const pick=c=>{cur=c;timers.forEach(clearTimeout);timers=[];tip.hidden=true;
    const el=c?regs.find(g=>g.dataset.c===c):metro;
    regs.forEach(g=>g.classList.toggle('on',g.dataset.c===c));microBtns.forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));
    muns.forEach(m=>{m.classList.remove('lit','hot');m.classList.toggle('sel',m.dataset.c===c);});
    mapFig.classList.toggle('zoomed',!!c);back.hidden=!c;mpanel.hidden=!c;
    if(c){// municípios acendem um a um, de oeste para leste, junto com a lista
      const mine=muns.filter(m=>m.dataset.c===c).map(m=>{const b=m.getBBox();return {m,x:b.x+b.width/2};}).sort((p,q)=>p.x-q.x).map(o=>o.m);
      mpT.textContent=`municípios na microrregião de ${c}`;mpN.textContent='0';
      mpL.innerHTML=mine.map(m=>`<li data-n="${m.dataset.n}">${m.dataset.n}</li>`).join('');
      const lis=$$('#mpList li'),step=Math.max(45,Math.min(110,1400/mine.length)),t0=reduce?0:650;
      mine.forEach((m,i)=>timers.push(setTimeout(()=>{m.classList.add('lit');lis[i].classList.add('in');mpN.textContent=i+1;},reduce?0:t0+i*step)));
      lis.forEach(li=>{li.addEventListener('mouseenter',()=>hot(li.dataset.n,true));li.addEventListener('mouseleave',()=>hot(null,false));});}
    zoom(el);if(c)toMap();};
  microBtns.forEach(b=>b.addEventListener('click',()=>{clearFound();pick(cur===b.dataset.c?null:b.dataset.c);}));
  regs.forEach(g=>g.addEventListener('click',()=>{if(cur!==g.dataset.c){clearFound();pick(g.dataset.c);}}));
  // passar o mouse em um município mostra o nome
  muns.forEach(m=>{m.addEventListener('mousemove',e=>{const r=mapFig.getBoundingClientRect();tip.hidden=false;tip.textContent=m.dataset.n;tip.style.left=(e.clientX-r.left)+'px';tip.style.top=(e.clientY-r.top)+'px';hot(m.dataset.n,true);
      const li=$$('#mpList li').find(l=>l.dataset.n===m.dataset.n);if(li)li.scrollIntoView({block:'nearest'});});
    m.addEventListener('mouseleave',()=>{tip.hidden=true;hot(null,false);});});
  back.addEventListener('click',()=>{pick(null);clearFound();});

  // busca: a pessoa digita a cidade, escolhe na lista e o mapa vai até ela
  const mq=$('#mq'),mqL=$('#mqList'),mqM=$('#mqMsg');
  const sem=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const TODAS=Object.entries(MUN).flatMap(([c,l])=>l.map(n=>({n,c,k:sem(n)}))).sort((a,b)=>a.n.localeCompare(b.n,'pt'));
  let found=null,ftimer=null,act=-1,res=[];
  function clearFound(){clearTimeout(ftimer);if(found)found.classList.remove('found');found=null;tip.hidden=true;}
  const showTip=m=>{const b=m.getBBox(),pt=svg.createSVGPoint();pt.x=b.x+b.width/2;pt.y=b.y+b.height/2;
    const sp=pt.matrixTransform(svg.getScreenCTM()),r=mapFig.getBoundingClientRect();
    tip.hidden=false;tip.textContent=m.dataset.n;tip.style.left=(sp.x-r.left)+'px';tip.style.top=(sp.y-r.top)+'px';};
  const closeL=()=>{mqL.hidden=true;mq.setAttribute('aria-expanded','false');act=-1;};
  const goCity=o=>{closeL();mq.value=o.n;clearFound();
    mqM.textContent=`${o.n} está na Grande BH, na microrregião de ${o.c}`;mqM.className='mq-msg ok';
    pick(o.c);const m=muns.find(x=>x.dataset.n===o.n);if(!m)return;
    found=m;m.classList.add('found');
    ftimer=setTimeout(()=>{showTip(m);const li=$$('#mpList li').find(l=>l.dataset.n===o.n);if(li){li.classList.add('hot','in');li.scrollIntoView({block:'nearest'});}},reduce?0:1200);};
  const mark=(t,q)=>{const i=sem(t).indexOf(q);return i<0?t:t.slice(0,i)+'<b>'+t.slice(i,i+q.length)+'</b>'+t.slice(i+q.length);};
  const render=()=>{const q=sem(mq.value);mqM.textContent='';mqM.className='mq-msg';
    if(!q){closeL();return;}
    res=TODAS.filter(o=>o.k.includes(q)).sort((a,b)=>(b.k.startsWith(q)-a.k.startsWith(q))).slice(0,6);
    if(!res.length){closeL();mqM.textContent='Essa cidade não está na Grande BH. Dá para participar abrindo uma unidade em um dos 105 municípios até a aceleração';mqM.className='mq-msg no';return;}
    act=0;mqL.innerHTML=res.map((o,i)=>`<li role="option" id="mq${i}" aria-selected="${i===0}" data-i="${i}"><span>${mark(o.n,q)}</span><em>${o.c}</em></li>`).join('');
    mqL.hidden=false;mq.setAttribute('aria-expanded','true');mq.setAttribute('aria-activedescendant','mq0');};
  const setAct=i=>{act=(i+res.length)%res.length;$$('#mqList li').forEach((li,k)=>li.setAttribute('aria-selected',k===act));mq.setAttribute('aria-activedescendant','mq'+act);};
  mq.addEventListener('input',render);
  mq.addEventListener('focus',()=>{if(mq.value&&!found)render();});
  mq.addEventListener('keydown',e=>{if(mqL.hidden)return;
    if(e.key==='ArrowDown'){e.preventDefault();setAct(act+1);}else if(e.key==='ArrowUp'){e.preventDefault();setAct(act-1);}
    else if(e.key==='Enter'){e.preventDefault();if(res[act])goCity(res[act]);}else if(e.key==='Escape')closeL();});
  mqL.addEventListener('mousedown',e=>{const li=e.target.closest('li');if(li){e.preventDefault();goCity(res[+li.dataset.i]);}});
  mq.addEventListener('blur',()=>setTimeout(closeL,120));
  mq.addEventListener('search',()=>{if(!mq.value){closeL();clearFound();mqM.textContent='';}});
  zoom(metro,false);
  addEventListener('resize',()=>zoom(cur?regs.find(g=>g.dataset.c===cur):metro,false));

  // verificador de requisitos
  const checks=$$('#checks button'),verdict=$('#verdict'),vText=$('#vText');
  const upd=()=>{const n=checks.filter(b=>b.getAttribute('aria-pressed')==='true').length;
    verdict.classList.toggle('ok',n===4);
    vText.textContent=n===4?'Tudo certo. Sua startup pode participar':`${n} de 4 requisitos`;};
  checks.forEach(b=>b.addEventListener('click',()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')==='true'?'false':'true');upd();}));
  upd();

  // dúvidas em sanfona
  const qs=$$('.q');
  const setQ=(q,open)=>{q.classList.toggle('open',open);q.querySelector('button').setAttribute('aria-expanded',open);
    const a=q.querySelector('.a');
    if(window.gsap&&!reduce)gsap.to(a,{height:open?'auto':0,duration:.5,ease:'power3.inOut',onComplete:()=>window.ScrollTrigger&&ScrollTrigger.refresh()});else a.style.height=open?'auto':'0';};
  qs.forEach(q=>q.querySelector('button').addEventListener('click',()=>{const o=!q.classList.contains('open');qs.forEach(x=>x!==q&&x.classList.contains('open')&&setQ(x,false));setQ(q,o);}));
  setQ(qs[0],true);


  if(reduce)return;
  (function wait(n){if(window.gsap&&window.ScrollTrigger)return init();if(n<60)setTimeout(()=>wait(n+1),200);})(0);

  function init(){
    document.documentElement.classList.add('gs');
    const hasSplit=!!window.SplitText;
    gsap.registerPlugin(ScrollTrigger,...(hasSplit?[SplitText]:[]));
    ScrollTrigger.config({ignoreMobileResize:true});

    // rolagem suave
    if(window.Lenis){
      lenis=new Lenis({duration:1.2,easing:t=>1-Math.pow(1-t,4),smoothWheel:true,prevent:n=>!!(n.closest&&n.closest('.mlist'))});
      lenis.on('scroll',ScrollTrigger.update);
      gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0);
    }

    $$('#links a').forEach(a=>{const t=$(a.getAttribute('href'));if(t)ScrollTrigger.create({trigger:t,start:'top 50%',end:'bottom 50%',refreshPriority:-1,onToggle:s=>a.classList.toggle('act',s.isActive)});});

    // abertura
    const words=hasSplit?SplitText.create('#h1 span',{type:'words'}).words:$$('#h1 span');
    gsap.timeline({defaults:{ease:'expo.out'}})
      .from('.hero-bg',{scale:1.15,duration:2.8,ease:'power3.out'},0)
      .from(words,{yPercent:35,autoAlpha:0,filter:'blur(8px)',duration:1.4,stagger:.07},.2)
      .from('.hero-row > *',{y:18,autoAlpha:0,duration:1,stagger:.1},.6)
      ;
    // parallax do topo: a foto desce mais devagar e o texto sobe e some
    // só no computador: no celular o topo rola normal, sem o texto se mexer
    gsap.matchMedia().add('(min-width: 901px)',()=>{
      gsap.fromTo('.hero-bg',{scale:1,filter:'brightness(1)'},{scale:1.14,filter:'brightness(.55)',ease:'none',immediateRender:false,scrollTrigger:{trigger:'.about',start:'top 92%',end:'top top',scrub:true}});
      gsap.to('.hero-in',{y:-80,autoAlpha:0,ease:'none',scrollTrigger:{trigger:'.about',start:'top 90%',end:'top 35%',scrub:true}});
    });

    // títulos
    $$('.t-xl').forEach(h=>{const t=hasSplit?SplitText.create(h,{type:'words'}).words:[h];
      gsap.from(t,{yPercent:35,autoAlpha:0,duration:1.1,stagger:.05,ease:'expo.out',scrollTrigger:{trigger:h,start:'top 86%'}});});

    // programa: a frase acende palavra por palavra
    if(hasSplit){const sp=SplitText.create('#statement',{type:'words'});
      gsap.from(sp.words,{opacity:.15,stagger:.05,ease:'none',scrollTrigger:{trigger:'#statement',start:'top 82%',end:'bottom 50%',scrub:true}});}
    gsap.from('.about-cta',{y:20,autoAlpha:0,duration:.9,ease:'expo.out',scrollTrigger:{trigger:'.about-top',start:'top 85%'}});
    gsap.from('.brandline > *',{y:24,autoAlpha:0,duration:1,stagger:.1,ease:'expo.out',scrollTrigger:{trigger:'.brandline',start:'top 88%'}});
    document.querySelectorAll('.num').forEach((n,i)=>gsap.fromTo(n,{clipPath:'inset(100% 0% 0% 0% round 12px)'},{clipPath:'inset(0% 0% 0% 0% round 12px)',duration:1.3,delay:i*.1,ease:'expo.inOut',scrollTrigger:{trigger:'.nums',start:'top 85%'}}));
    gsap.from('.num .n-body > *',{y:24,autoAlpha:0,duration:.9,stagger:.08,delay:.45,ease:'expo.out',scrollTrigger:{trigger:'.nums',start:'top 85%'}});

    // temas: fotos abrem em sequência e têm leve paralaxe
    $$('.tile').forEach((t,i)=>{gsap.fromTo(t,{clipPath:'inset(100% 0% 0% 0% round 12px)'},{clipPath:'inset(0% 0% 0% 0% round 12px)',duration:1.2,delay:(i%3)*.08,ease:'expo.inOut',scrollTrigger:{trigger:t,start:'top 90%'}});
      gsap.fromTo(t.querySelector('img'),{yPercent:-6,scale:1.12},{yPercent:6,scale:1.12,ease:'none',scrollTrigger:{trigger:t,start:'top bottom',end:'bottom top',scrub:true}});});

    // benefícios
    gsap.from('.bpanel',{y:50,autoAlpha:0,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:'.offer',start:'top 70%'}});
    gsap.matchMedia().add('(min-width: 901px)',()=>{
      const n=ben.length;
      ScrollTrigger.create({trigger:'.offer',start:'top top',end:'+='+(n*70)+'%',pin:true,anticipatePin:1,
        onUpdate:st=>{const f=st.progress*n,i=Math.min(n-1,Math.floor(f));showB(i);ben.forEach((li,k)=>li.style.setProperty('--p',k<i?1:k===i?(f-i):0));}});
    });
    gsap.from('.ben li',{x:-24,autoAlpha:0,duration:.9,stagger:.06,ease:'expo.out',scrollTrigger:{trigger:'.ben',start:'top 82%'}});

    // verificador
    gsap.from('.checks li,.verdict',{y:20,autoAlpha:0,duration:.8,stagger:.07,ease:'expo.out',scrollTrigger:{trigger:'.checks',start:'top 82%'}});

    // banca: a régua enche até 10 e marca o corte

    const bk=gsap.timeline({defaults:{ease:'expo.out'},scrollTrigger:{trigger:'.bank',start:'top 70%'}});
    bk.from('.bank .sec-head p',{y:16,autoAlpha:0,duration:.8},.3)
      .from('.crit4 div',{y:30,autoAlpha:0,duration:.9,stagger:.22},.6)
      .fromTo('#rFill',{scaleX:0},{scaleX:1,duration:1.6,ease:'expo.inOut'},'-=.3')
      .from('.r-ticks span',{y:8,autoAlpha:0,duration:.4,stagger:.04},'<')
      .from('.r-cut',{y:-16,autoAlpha:0,duration:.8},'-=.4')
      .from('.bank .row-cta',{y:16,autoAlpha:0,duration:.8},'-=.3');

    // escalab
    gsap.fromTo('.esc-ph img',{clipPath:'inset(0% 100% 0% 0% round 12px)'},{clipPath:'inset(0% 0% 0% 0% round 12px)',duration:1.4,ease:'expo.inOut',scrollTrigger:{trigger:'.esc',start:'top 72%'}});
    gsap.from('.esc-n div',{y:20,autoAlpha:0,duration:.9,stagger:.08,ease:'expo.out',scrollTrigger:{trigger:'.esc-n',start:'top 88%'}});

    // grande BH
    gsap.fromTo('#pulse',{scale:.6,opacity:1,transformOrigin:'50% 50%'},{scale:3,opacity:0,duration:2.2,repeat:-1,ease:'power2.out'});
    gsap.from('.micro li',{y:12,autoAlpha:0,duration:.6,stagger:.05,ease:'expo.out',scrollTrigger:{trigger:'.micro',start:'top 85%'}});

    // dúvidas
    gsap.from('.q',{y:14,autoAlpha:0,duration:.7,stagger:.04,ease:'expo.out',scrollTrigger:{trigger:'.faq',start:'top 86%'}});

    // fechamento
    gsap.fromTo('.final-img img',{scale:1.15},{scale:1,ease:'none',scrollTrigger:{trigger:'.final',start:'top bottom',end:'bottom bottom',scrub:true}});
    gsap.from('.fin-cta',{y:30,autoAlpha:0,duration:1,ease:'expo.out',scrollTrigger:{trigger:'.final',start:'top 50%'}});
    gsap.from('.foot-card',{autoAlpha:0,duration:1.1,ease:'expo.out',scrollTrigger:{trigger:'.foot-card',start:'top 92%'}});
    gsap.fromTo('.giant',{yPercent:40},{yPercent:0,ease:'none',scrollTrigger:{trigger:'.giant',start:'top bottom',end:'bottom bottom',scrub:true}});

    addEventListener('load',()=>ScrollTrigger.refresh());
  }
})();

/* plataforma: troca das telas */
(function(){
  const sec=document.getElementById('plataforma');if(!sec)return;
  const tabs=[...sec.querySelectorAll('.pl-tab')],shots=[...sec.querySelectorAll('.pl-shot')],cap=document.getElementById('plCap');
  const T=6000;let i=0,timer=null,vis=false,left=T,start=0;
  function show(n,user){
    i=(n+shots.length)%shots.length;
    tabs.forEach((t,k)=>{t.classList.toggle('on',k===i);t.setAttribute('aria-selected',k===i)});
    shots.forEach((s,k)=>s.classList.toggle('on',k===i));
    const b=tabs[i].querySelector('.pl-prog');b.style.animation='none';b.offsetWidth;b.style.animation='';
    if(cap)cap.textContent=tabs[i].querySelector('span').textContent;
    if(user&&innerWidth<=900)tabs[i].scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});
    left=T;run();
  }
  function run(){clearTimeout(timer);if(!vis)return;start=Date.now();timer=setTimeout(()=>show(i+1),left)}
  tabs.forEach((t,k)=>t.addEventListener('click',()=>show(k,true)));
  new IntersectionObserver(([e])=>{
    vis=e.isIntersecting;sec.classList.toggle('paused',!vis);
    if(vis)run();else{clearTimeout(timer);left=Math.max(500,left-(Date.now()-start))}
  },{threshold:.35}).observe(sec);
})();

// jornada: a linha se desenha quando a seção aparece
(()=>{const tl=document.getElementById('tl');if(!tl)return;
  if(!('IntersectionObserver' in window)){tl.classList.add('in');return;}
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){tl.classList.add('in');io.disconnect();}}),{threshold:.3});io.observe(tl);})();
