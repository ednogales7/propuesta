// A pool of symbols to generate (Hearts, Roses, Stars)
const particlePool = ["♥️", "🌸", "🌹", "💖", "✨", "❤️‍🔥"];

// 1. GENTLY FLOATING PARTICLES (on the envelope screen while waiting)
const envelope = document.getElementById('envelope');

// Cover settings. The click animation is independent.
const floatingSize = 'clamp(2.375rem, 3.5vw, 2.75rem)';
const floatingIntervalMs = 360;
const floatingDurationMs = 8000;

// Space out consecutive emojis, especially on a narrow phone screen.
let previousX = 30;
function nextStartX() {
    previousX = (previousX + 22 + Math.random() * 32) % 76;
    return previousX;
}

function createFloatingParticle(progress = 0, startX = nextStartX()) {
    if (!envelope || envelope.style.display === 'none') return;

    const particle = document.createElement('div');
    particle.className = 'floating-particle';
    particle.setAttribute('aria-hidden', 'true');
    particle.textContent = particlePool[Math.floor(Math.random() * particlePool.length)];

    // Start at the bottom edge. The existing CSS drifts each emoji to the right.
    particle.style.left = startX + 'vw';
    particle.style.top = '100%';
    particle.style.fontSize = floatingSize;
    particle.style.animationDuration = floatingDurationMs + 'ms';
    particle.style.animationDelay = -(progress * floatingDurationMs) + 'ms';
    particle.style.animationIterationCount = '1';
    particle.addEventListener('animationend', () => particle.remove(), { once: true });
    envelope.appendChild(particle);
}

// Stagger five emojis so the first frame already has movement.
createFloatingParticle(0.77, 8);
createFloatingParticle(0.66, 65);
createFloatingParticle(0.42, 0);
createFloatingParticle(0.28, 68);
createFloatingParticle(0.13, 30);
const floatingInterval = setInterval(createFloatingParticle, floatingIntervalMs);


// 2. THE EXPLOSION (on Click)
envelope.addEventListener('click', function(event) {
    
    // Stop the floating background particles
    clearInterval(floatingInterval);
    document.querySelectorAll('.floating-particle').forEach(p => p.remove());

    // Calculate click location relative to the screen
    const clickX = event.clientX;
    const clickY = event.clientY;

    // A loop to create 60 explosion particles (Hearts/Roses)
    for (let i = 0; i < 60; i++) {
        createExplosionParticle(clickX, clickY);
    }

    // --- Transition Timing (Synchronized with explosion) ---
    
    // Step A: Envelope starts fading immediately (1.5s CSS transition)
    this.style.opacity = '0';
    
    // Step B: Let the 1.2s explosion animation finish before revealing the letter
    setTimeout(() => {
        this.style.display = 'none'; // Completely hide envelope screen
        
        // Step C: Reveal the letter
        const letter = document.getElementById('letter');
        letter.classList.remove('hidden');
        letter.classList.add('fade-in');
    }, 1200); // 1.2 seconds: length of the explosion animation
});

// Helper function to generate an explosion particle at specific coordinates
function createExplosionParticle(x, y) {
    const particle = document.createElement('div');
    particle.className = 'particle-burst';
    particle.innerHTML = particlePool[Math.floor(Math.random() * particlePool.length)];

    // Initial position at click location
    particle.style.left = x + 'px';
    particle.style.top = y + 'px';

    // Set dynamic explosion trajectory and scale variables (CSS properties)
    const angle = Math.random() * Math.PI * 2; // Random direction (circle)
    const distance = 80 + Math.random() * 250; // Random explosion distance

    particle.style.setProperty('--tx', Math.cos(angle) * distance + 'px');
    particle.style.setProperty('--ty', Math.sin(angle) * distance + 'px');
    particle.style.setProperty('--s', 0.5 + Math.random() * 1.5); // Random dynamic scale

    envelope.appendChild(particle);

    // Remove the element after its 1.2-second burst completes
    setTimeout(() => {
        particle.remove();
    }, 1200);
}

// Recuerdos. GitHub Pages builds album.json from the contents of fotos/.
// The bundled names are only a fallback for opening the unbuilt site locally.
(() => {
  'use strict';
  const bundled = [
    "fotos/IMG_1688.webp",
    "fotos/IMG_1689.webp",
    "fotos/IMG_1761.webp",
    "fotos/IMG_1898.webp",
    "fotos/IMG_2148.webp",
    "fotos/IMG_2314.webp",
    "fotos/IMG_2375.webp",
    "fotos/IMG_2398.webp",
    "fotos/IMG_2747.webp",
    "fotos/IMG_3606.webp"
];
  const pileSize = 12; // Keep individual prints readable, regardless of album length.
  const letter = document.getElementById('letter');
  const solo = document.body.hasAttribute('data-album');
  if (!letter && !solo) return;

  function photoPaths(files) {
    // Keep the repository subpath, accents, spaces and URL punctuation intact.
    const allowed = /^fotos\/(?:[^/]+\/)*[^/]+\.(?:jpe?g|png|webp|avif|gif)$/i;
    const paths = files.filter(f => typeof f === 'string')
      .map(f => f.replace(/^\//, ''))
      .filter(f => allowed.test(f) && !f.split('/').some(part => part.startsWith('.')));
    const byName = new Intl.Collator('es', { numeric: true });
    return Array.from(new Set(paths)).sort(byName.compare)
      .map(path => path.split('/').map(encodeURIComponent).join('/'));
  }

  async function readAlbum() {
    if (solo || location.protocol === 'file:') return bundled;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8500);
    try {
      const response = await fetch('./album.json', {cache:'no-cache', signal:controller.signal});
      if (response.ok) {
        const files = await response.json();
        if (Array.isArray(files)) return photoPaths(files);
      }
    } catch {
      // A plain static preview can serve the unbuilt Liquid template.
    } finally {
      clearTimeout(timer);
    }
    return bundled;
  }

  const section = document.createElement('section');
  section.id = 'recuerdos';
  section.setAttribute('aria-labelledby', 'mem-title');
  const icon = content => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + content + '</svg>';
  section.innerHTML = `
    <div class="mem-page">
      <header class="mem-header">
        <div class="mem-ornament" aria-hidden="true">
          <svg viewBox="0 0 42 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 28C14 23 2 14 5 7C8 0 16 4 20 13C27 -1 41 -1 36 10C34 16 25 24 19 30M9 6Q6 9 10 13"/>
          </svg>
        </div>
        <h2 id="mem-title">Nuestros recuerdos</h2>
      </header>
      <div class="mem-table"></div>
      <div class="mem-footer">
        <button type="button" class="mem-action mem-show">${icon('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.5"/><path d="m4 18 5-5 3 3 4-5 5 6"/>')}Ver fotos</button>
        <span class="mem-divider" aria-hidden="true"></span>
        <div class="mem-pages" role="group" aria-label="Grupos de fotos" hidden>
          <button class="mem-back" type="button" aria-label="Grupo anterior">${icon('<path d="m15 5-7 7 7 7"/>')}</button>
          <span class="mem-page-no" aria-live="polite"></span>
          <button class="mem-forward" type="button" aria-label="Más fotos">${icon('<path d="m9 5 7 7-7 7"/>')}</button>
        </div>
        <button type="button" class="mem-action mem-again">${icon('<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6"/>')}Repetir</button>
      </div>
    </div>`;
  if (solo) document.body.append(section);
  else letter.after(section);

  const table = section.querySelector('.mem-table');
  const show = section.querySelector('.mem-show');
  const again = section.querySelector('.mem-again');
  const pages = section.querySelector('.mem-pages');
  const pageNo = section.querySelector('.mem-page-no');
  const back = section.querySelector('.mem-back');
  const forward = section.querySelector('.mem-forward');
  const divider = section.querySelector('.mem-divider');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const viewer = document.createElement('dialog');
  viewer.id = 'mem-view';
  viewer.setAttribute('aria-label', 'Nuestros recuerdos');
  viewer.innerHTML = `
    <button type="button" class="mem-close" aria-label="Cerrar">${icon('<path d="m5 5 14 14M19 5 5 19"/>')}</button>
    <div class="mem-full"><img alt="" draggable="false"></div>
    <div class="mem-nav">
      <button type="button" class="mem-prev" aria-label="Foto anterior">${icon('<path d="m15 5-7 7 7 7"/>')}</button>
      <span aria-live="polite" class="mem-counter"></span>
      <button type="button" class="mem-next" aria-label="Foto siguiente">${icon('<path d="m9 5 7 7-7 7"/>')}</button>
    </div>`;
  document.body.append(viewer);
  const full = viewer.querySelector('img');
  const counter = viewer.querySelector('.mem-counter');
  const rand = (a,b) => a + Math.random() * (b-a);
  const clamp = (n,lo,hi) => Math.max(lo, Math.min(hi,n));
  const mix = (a,b,t) => a + (b-a)*t;
  let sources = [], photos = [], cards = [], active = 0, layer = 0;
  let group = 0, groupCount = 0, prepared = false;
  let begun = false, watching = false, finished = false, loading = false;
  let clock = 0, last = 0, frame = 0, width = 0, height = 0;
  let held = null, savedOverflow = '';

  // Preload while the letter is being read. Only decoded, available photos get a place.
  function loadPhoto(src) {
    return new Promise(resolve => {
      const img = new Image();
      img.draggable = false;
      img.alt = '';
      img.decoding = 'async';
      const end = ok => {
        clearTimeout(timer);
        img.onload = img.onerror = null;
        resolve(ok ? img : null);
      };
      const timer = setTimeout(() => end(false), 30000);
      img.onload = () => end(img.naturalWidth > 0);
      img.onerror = () => end(false);
      img.src = src;
    });
  }
  async function prepare() {
    if (prepared) return;
    prepared = true;
    sources = await readAlbum();
    if (!sources.length) { section.style.display = 'none'; return; }
    groupCount = Math.ceil(sources.length / pileSize);
    pages.hidden = groupCount === 1;
    divider.hidden = !pages.hidden;
    await loadGroup(0);
  }

  // Balance the last two piles too. Only one group of full-size images is
  // needed in memory at a time. The viewer can still browse the entire album.
  async function loadGroup(requested) {
    if (loading) return;
    loading = true;
    back.disabled = forward.disabled = again.disabled = show.disabled = true;
    table.setAttribute('aria-busy','true');
    const direction = requested < group ? -1 : 1;
    for (let tries = 0; tries < groupCount; ++tries) {
      group = (requested + direction * tries + groupCount) % groupCount;
      const from = Math.floor(group * sources.length / groupCount);
      const to = Math.floor((group + 1) * sources.length / groupCount);
      const batch = await Promise.all(sources.slice(from, to).map(loadPhoto));
      photos = batch.map((img, j) => ({img, i:from+j})).filter(p => p.img);
      if (photos.length) break;
    }
    loading = false;
    table.setAttribute('aria-busy','false');
    if (!photos.length) { section.style.display = 'none'; return; }
    pageNo.textContent = (group + 1) + ' / ' + groupCount;
    show.disabled = again.disabled = back.disabled = forward.disabled = false;
    begun = false;
    updatePlay();
  }

  // Scatter across the page, with enough room to recognise each print.
  function arrange() {
    width = table.clientWidth;
    height = table.clientHeight;
    if (!width || !height) return;
    const unit = Math.min(Math.sqrt(width*height*1.34 / cards.length),
                          width*.54, height*.66);
    const placed = [];
    for (const c of cards) {
      const aspect = clamp(c.img.naturalWidth / c.img.naturalHeight, .54, 1.86);
      const ratio = 1 / (.916/aspect + .191);
      const area = unit * unit * c.size;
      const a = Math.abs(c.angle)*Math.PI/180;
      let w = Math.sqrt(area*ratio), h = w/ratio;
      const dx = w*Math.cos(a)+h*Math.sin(a);
      const dy = h*Math.cos(a)+w*Math.sin(a);
      const scale = Math.min(1, (width-16)/dx, (height-16)/dy);
      w *= scale; h *= scale;
      const bx = dx*scale/2+5, by = dy*scale/2+5;
      let best = -Infinity;
      for (const [u,v,noise] of c.points) {
        const x = mix(bx, width-bx, u), y = mix(by, height-by, v);
        let near = Infinity, crowd = 0;
        for (const p of placed) {
          const d = Math.hypot(2*(x-p.x)/(p.w+w),2*(y-p.y)/(p.h+h));
          near = Math.min(near,d);
          crowd += Math.max(0,.88-d)**2;
        }
        const score = Math.min(near,.80) - .95*crowd + .14*noise
                         - .085*Math.hypot(u-.5,v-.5);
        if (score > best) { c.x=x; c.y=y; best=score; }
      }
      c.w=w; c.h=h; c.bx=bx; c.by=by;
      if (c.manual) {
        c.x = clamp(c.manual[0]*width,bx,width-bx);
        c.y = clamp(c.manual[1]*height,by,height-by);
      }
      placed.push(c);
      const border = Math.max(4,w*.042);
      Object.assign(c.el.style, {width:w+'px', height:h+'px',
          padding:border+'px '+border+'px '+(w*.149)+'px'});
      c.drop = table.offsetTop+c.y+h*.72;
      c.duration = 2450 + 1800*c.y/height + c.linger;
      if (c.done) rest(c);
      else paint(c,clock);
    }
  }

  function pose(c,x,y,angle,pitch=0,roll=0,scale=1) {
    c.el.style.transform = 'translate3d(' + (x-c.w/2) + 'px,' + (y-c.h/2) +
      'px,0) perspective(1050px) rotateZ(' + angle + 'deg) rotateX(' +
      pitch + 'deg) rotateY(' + roll + 'deg) scale(' + scale + ')';
  }
  function rest(c) {
    pose(c, c.x, c.y, c.angle);
  }
  function settle(c) {
    c.done=true;
    c.el.style.visibility='visible';
    c.el.classList.remove('mem-in-air');
    c.el.disabled=false;
    c.el.style.zIndex=c.z;
    rest(c);
  }

  // Curved paper flight. Move on all three axes before losing height and sliding to rest.
  function paint(c,ms) {
    if (c.done || ms < c.delay) return;
    const q=(ms-c.delay)/c.duration;
    if (q>=1) { settle(c); return; }
    c.el.style.visibility='visible';
    const t=Math.min(1,q/.9);
    const wave = t*Math.PI*c.frequency + c.phase;
    const air = 1-t, sway = Math.sin(wave);
    const descent = t*(.47 + t*(.88-.35*t));
    const slide = Math.max(0,1-Math.max(0,q-.9)*10)**2;
    const floatX = c.drift*air + .44*sway*Math.sin(t*Math.PI);
    const x=c.x + Math.min(width*.21, c.w*1.05)*floatX + slide*c.slide;
    const y=c.y - c.drop*(1-descent) - c.h*.048*slide
           + Math.sin(wave*2)*c.h*.044*Math.sin(t*Math.PI);
    const spin = air*c.spin + sway*Math.sin(t*Math.PI)*13 + slide*c.twist;
    const pitch = air*22 + Math.sin(t*Math.PI)*Math.sin(wave+.5)*24;
    const roll = Math.sin(t*Math.PI)*Math.cos(wave)*29;
    pose(c,x,y,c.angle+spin,pitch,roll,1+.105*air);
    if (t===1) {
      c.el.classList.remove('mem-in-air');
      c.el.style.zIndex=c.z;
    }
  }
  function step(now) {
    frame=0;
    if (last) clock+=Math.max(0,now-last);
    last=now;
    for (const c of cards) paint(c,clock);
    finished = cards.every(c=>c.done);
    if (!finished) frame=requestAnimationFrame(step);
  }
  function pause() {
    cancelAnimationFrame(frame); frame=0; last=0;
  }
  function shuffle(a) {
    for (let i=a.length-1;i>0;--i) {
      const j=Math.floor(Math.random()*(i+1));
      [a[i],a[j]]=[a[j],a[i]];
    }
    return a;
  }
  function play() {
    pause();
    held=null;
    clock=0; begun=true; finished=false;
    layer=photos.length;
    table.replaceChildren();
    let delay=0;
    cards=shuffle(photos.slice()).map(({img,i},k)=>{
      const el=document.createElement('button');
      el.type='button';
      el.className='mem-print mem-in-air';
      el.setAttribute('aria-label','Ampliar foto '+(i+1)+' de '+sources.length);
      el.style.visibility='hidden';
      el.style.zIndex=1000+k;
      el.disabled=true;
      el.append(img); table.append(el);
      const c={el,img,i,delay,z:k+1,done:false,angle:rand(4,20)*(Math.random()<.5?-1:1),
        size:rand(.88,1.12), points:Array.from({length:100},()=>[Math.random(),Math.random(),Math.random()]),
        linger:rand(-170,450),drift:rand(-.84,.84),spin:rand(-34,34),
        phase:rand(0,2*Math.PI),frequency:rand(2.1,3.25),slide:rand(-13,13),twist:rand(-4,4)};
      delay+=rand(710,980);
      listen(c);
      return c;
    });
    arrange();
    if (reduce.matches) {
      cards.forEach(settle); finished=true;
    }
    updatePlay();
  }
  function updatePlay() {
    if (!watching || document.hidden || viewer.open || !photos.length) {
      pause(); return;
    }
    if (!begun) { play(); return; }
    if (!finished && !frame) frame=requestAnimationFrame(step);
  }
  function visibility() {
    const box=section.getBoundingClientRect();
    const seen=Math.min(innerHeight,box.bottom)-Math.max(0,box.top);
    const available=Math.min(innerHeight,box.height);
    if (available>0 && box.top<innerHeight*2.5) prepare();
    watching=available>0 && seen>available * (begun ? .08 : .42);
    updatePlay();
  }
  let scrollFrame=0;
  function onScroll() {
    if (scrollFrame) return;
    scrollFrame=requestAnimationFrame(()=>{scrollFrame=0; visibility();});
  }

  // Select a print to lift it. Desktop dragging also lets the reader rearrange the pile.
  function listen(c) {
    let moved=false;
    c.el.addEventListener('pointerdown',e=>{
      if (e.pointerType==='touch'||e.button!==0||!c.done) return;
      moved=false;
      held={c,px:e.clientX,py:e.clientY,x:c.x,y:c.y};
      c.el.setPointerCapture(e.pointerId);
    });
    c.el.addEventListener('pointermove',e=>{
      if (!held || held.c!==c) return;
      const dx=e.clientX-held.px,dy=e.clientY-held.py;
      if (!moved && Math.hypot(dx,dy)<5) return;
      if (!moved) {
        c.el.classList.add('mem-held'); c.el.style.zIndex=c.z=++layer;
      }
      moved=true;
      c.x=clamp(held.x+dx,c.bx,width-c.bx); c.y=clamp(held.y+dy,c.by,height-c.by);
      c.manual=[c.x/width,c.y/height];
      pose(c,c.x,c.y,c.angle,0,0,1.045);
    });
    function release() {
      if (held && held.c===c) {
        held=null; c.el.classList.remove('mem-held'); rest(c);
      }
    }
    c.el.addEventListener('lostpointercapture',release);
    c.el.addEventListener('pointerup',release);
    c.el.addEventListener('click',e=>{
      if (moved && e.detail) {moved=false;return;}
      if (c.done) openPhoto(c.i);
    });
  }
  function changePhoto(i) {
    active=(i+sources.length)%sources.length;
    full.src=sources[active];
    full.alt='Recuerdo '+(active+1);
    counter.textContent=(active+1)+' / '+sources.length;
  }
  full.onerror=()=>{full.alt='No se pudo cargar esta foto.';};
  function openPhoto(i) {
    if (!photos.length) return;
    changePhoto(i);
    savedOverflow=document.documentElement.style.overflow;
    document.documentElement.style.overflow='hidden';
    viewer.showModal(); pause();
  }
  viewer.querySelector('.mem-close').onclick=()=>viewer.close();
  viewer.querySelector('.mem-prev').onclick=()=>changePhoto(active-1);
  viewer.querySelector('.mem-next').onclick=()=>changePhoto(active+1);
  viewer.addEventListener('click',e=>{if(e.target===viewer) viewer.close()});
  viewer.addEventListener('close',()=>{
    document.documentElement.style.overflow=savedOverflow;
    visibility();
  });
  viewer.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft') changePhoto(active-1);
    if(e.key==='ArrowRight') changePhoto(active+1);
  });
  let start=null;
  viewer.addEventListener('touchstart',e=>{
    start=e.touches.length===1 ? e.touches[0]:null;
  },{passive:true});
  viewer.addEventListener('touchend',e=>{
    if (!start) return;
    const touch=e.changedTouches[0], dx=touch.clientX-start.clientX;
    if (Math.abs(dx)>44 && Math.abs(dx)>Math.abs(touch.clientY-start.clientY)*1.4)
      changePhoto(active+(dx<0?1:-1));
    start=null;
  },{passive:true});
  show.disabled=again.disabled=true;
  show.onclick=()=>openPhoto(photos[0].i);
  back.onclick=()=>loadGroup(group-1);
  forward.onclick=()=>loadGroup(group+1);
  again.onclick=()=>{
    section.scrollIntoView({block:'start',behavior:reduce.matches?'auto':'smooth'});
    play();
  };
  if ('ResizeObserver' in window) {
    new ResizeObserver(()=>{
      if (begun && (width!==table.clientWidth||height!==table.clientHeight)) arrange();
      visibility();
    }).observe(table);
  } else {
    addEventListener('resize',()=>{if(begun) arrange();visibility();});
  }
  addEventListener('resize',onScroll);
  addEventListener('scroll',onScroll,{passive:true});
  document.addEventListener('visibilitychange',visibility);
  if (letter) new MutationObserver(onScroll).observe(letter,{attributes:true,attributeFilter:['class']});
  visibility();
})();

// Una rosa para ti. No player, downloads or 3D library required.
(() => {
  'use strict';
  const demo = document.body.hasAttribute('data-rose-demo');
  const album = document.getElementById('recuerdos');
  const anchor = album || document.getElementById('letter');
  if ((!demo && !anchor) || document.getElementById('rosa')) return;
  const page = document.createElement('section');
  page.id = 'rosa';
  page.className = 'rp-away';
  page.setAttribute('aria-labelledby', 'rp-title');
  page.innerHTML = `<div class="rp-dust" aria-hidden="true"></div>
<div class="rp-layout">
  <h2 class="rp-title" id="rp-title">Una rosa para ti</h2>
  <div class="rp-flower">
    <canvas role="img" aria-label="Una rosa roja de treinta pétalos. Arrastra para girarla."></canvas>
  </div>
  <svg class="rp-math" role="img" aria-label="Ecuaciones paramétricas de la rosa" viewBox="0 0 1930 896" xmlns="http://www.w3.org/2000/svg"><desc>φ(θ) = (π/2) exp(−θ/(8π)). X(θ) = 1 − ½(5/4 (1 − (3.6θ mod 2π)/π)² − ¼)². v = 2u² (1 − 1.28u)² sin φ. r = X(u sin φ + v cos φ). (x, y, z) = (r sin θ, r cos θ, X(u cos φ − v sin φ)).</desc><defs><linearGradient id="rp-light"><stop stop-color="#ffe2b5"/><stop offset=".47" stop-color="#ffdfcc"/><stop offset="1" stop-color="#ffacb1"/></linearGradient><path id="rp-g0" d="M334 -389Q334 -381 338 -365L453 -4Q300 34 201.0 137.0Q102 240 102 389Q102 464 130.0 558.0Q158 652 202.0 736.5Q246 821 297 877Q309 883 311 883H336Q342 883 347.0 877.0Q352 871 352 864Q352 856 348 852Q314 815 281.5 761.5Q249 708 223.5 649.0Q198 590 181.0 525.0Q164 460 164 412Q164 291 260.5 216.5Q357 142 489 117L547 301Q585 420 622.5 513.5Q660 607 716.5 696.5Q773 786 853.0 845.5Q933 905 1032 905Q1110 905 1162.5 866.0Q1215 827 1240.5 762.0Q1266 697 1266 623Q1266 501 1212.0 384.5Q1158 268 1064.0 175.5Q970 83 852.0 30.0Q734 -23 614 -23Q598 -22 579.5 -21.0Q561 -20 549 -20L481 -377Q475 -407 450.5 -426.5Q426 -446 395 -446Q370 -446 352.0 -430.5Q334 -415 334 -389ZM571 106Q594 104 637 104Q764 104 895.5 166.5Q1027 229 1113.5 338.0Q1200 447 1200 575Q1200 633 1176.5 679.0Q1153 725 1110.5 751.5Q1068 778 1012 778Q853 778 746.0 624.0Q639 470 606 293Z"/><path id="rp-g1" d="M635 -508Q521 -418 438.5 -301.5Q356 -185 303.5 -53.0Q251 79 225.0 223.0Q199 367 199 512Q199 659 225.0 803.0Q251 947 304.5 1080.0Q358 1213 441.0 1329.0Q524 1445 635 1532Q635 1536 645 1536H664Q670 1536 675.0 1530.5Q680 1525 680 1518Q680 1509 676 1505Q576 1407 509.5 1295.0Q443 1183 402.5 1056.5Q362 930 344.0 794.5Q326 659 326 512Q326 -139 674 -477Q680 -483 680 -494Q680 -499 674.5 -505.5Q669 -512 664 -512H645Q635 -512 635 -508Z"/><path id="rp-g2" d="M330 -23Q237 -23 181.0 45.0Q125 113 103.5 209.0Q82 305 82 399V401Q82 503 101.5 613.0Q121 723 158.0 832.5Q195 942 238 1028Q268 1088 315.5 1162.0Q363 1236 421.5 1300.5Q480 1365 547.5 1404.5Q615 1444 684 1444H686Q760 1444 809.5 1403.0Q859 1362 886.5 1298.0Q914 1234 925.0 1161.0Q936 1088 936 1022Q936 867 894.0 705.5Q852 544 778 393Q750 336 700.5 259.0Q651 182 595.5 121.0Q540 60 471.0 18.5Q402 -23 332 -23ZM334 31Q402 31 464.5 103.5Q527 176 574.0 279.5Q621 383 656.5 491.5Q692 600 709 676H291Q259 547 241.0 453.5Q223 360 223 270Q223 31 334 31ZM307 748H727Q749 838 762.0 898.5Q775 959 784.0 1026.0Q793 1093 793 1151Q793 1391 684 1391Q554 1391 459.5 1181.5Q365 972 307 748Z"/><path id="rp-g3" d="M133 -512Q115 -512 115 -494Q115 -485 119 -481Q469 -139 469 512Q469 1163 123 1501Q115 1506 115 1518Q115 1525 120.5 1530.5Q126 1536 133 1536H152Q158 1536 162 1532Q309 1416 407.0 1250.0Q505 1084 550.5 896.0Q596 708 596 512Q596 367 571.5 226.5Q547 86 493.5 -50.5Q440 -187 358.0 -302.5Q276 -418 162 -508Q158 -512 152 -512Z"/><path id="rp-g4" d="M154 272Q137 272 126.0 285.0Q115 298 115 313Q115 330 126.0 342.0Q137 354 154 354H1440Q1455 354 1466.0 342.0Q1477 330 1477 313Q1477 298 1466.0 285.0Q1455 272 1440 272ZM154 670Q137 670 126.0 682.0Q115 694 115 711Q115 726 126.0 739.0Q137 752 154 752H1440Q1455 752 1466.0 739.0Q1477 726 1477 711Q1477 694 1466.0 682.0Q1455 670 1440 670Z"/><path id="rp-g5" d="M207 35Q207 46 215 68Q272 187 321.5 301.5Q371 416 410.5 524.5Q450 633 483 756H352Q277 756 212.0 709.0Q147 662 104 590Q100 582 92 582H68Q49 582 49 602Q49 606 53 614Q120 728 196.5 805.5Q273 883 369 883H1112Q1133 883 1148.0 869.0Q1163 855 1163 831Q1163 801 1141.5 778.5Q1120 756 1090 756H829Q796 595 793 442Q793 245 862 86Q868 74 868 61Q868 39 855.0 20.0Q842 1 821.5 -11.0Q801 -23 778 -23Q724 -23 704.0 65.0Q684 153 684 236Q684 353 704.0 461.5Q724 570 768 756H545Q383 100 350 33Q321 -23 270 -23Q245 -23 226.0 -6.5Q207 10 207 35Z"/><path id="rp-g6" d="M102 0V55Q102 60 106 66L424 418Q496 496 541.0 549.0Q586 602 630.0 671.0Q674 740 699.5 811.5Q725 883 725 963Q725 1047 694.0 1123.5Q663 1200 601.5 1246.0Q540 1292 453 1292Q364 1292 293.0 1238.5Q222 1185 193 1100Q201 1102 215 1102Q261 1102 293.5 1071.0Q326 1040 326 991Q326 944 293.5 911.5Q261 879 215 879Q167 879 134.5 912.5Q102 946 102 991Q102 1068 131.0 1135.5Q160 1203 214.5 1255.5Q269 1308 337.5 1336.0Q406 1364 483 1364Q600 1364 701.0 1314.5Q802 1265 861.0 1174.5Q920 1084 920 963Q920 874 881.0 794.0Q842 714 781.0 648.5Q720 583 625.0 500.0Q530 417 500 389L268 166H465Q610 166 707.5 168.5Q805 171 811 176Q835 202 860 365H920L862 0Z"/><path id="rp-g7" d="M412 -23Q314 -23 240.5 28.0Q167 79 128.5 165.5Q90 252 90 348Q90 494 163.5 622.5Q237 751 363.0 828.0Q489 905 633 905Q721 905 786.5 859.5Q852 814 852 729Q852 611 758.0 553.5Q664 496 546.0 482.5Q428 469 285 469H279Q246 347 246 260Q246 169 288.0 100.0Q330 31 416 31Q538 31 650.5 87.0Q763 143 834 242Q840 248 850 248Q860 248 870.5 236.5Q881 225 881 215Q881 207 877 203Q802 98 675.0 37.5Q548 -23 412 -23ZM291 522Q410 522 511.0 533.0Q612 544 694.0 588.5Q776 633 776 727Q776 765 755.0 793.5Q734 822 700.5 837.0Q667 852 631 852Q544 852 474.5 805.0Q405 758 360.0 682.5Q315 607 291 522Z"/><path id="rp-g8" d="M209 471Q192 471 181.0 484.0Q170 497 170 512Q170 527 181.0 540.0Q192 553 209 553H1384Q1400 553 1410.5 540.0Q1421 527 1421 512Q1421 497 1410.5 484.0Q1400 471 1384 471Z"/><path id="rp-g9" d="M115 -471Q115 -465 117 -463L829 1511Q833 1523 843.0 1529.5Q853 1536 866 1536Q884 1536 895.5 1525.0Q907 1514 907 1495V1487L195 -487Q183 -512 156 -512Q139 -512 127.0 -500.0Q115 -488 115 -471Z"/><path id="rp-g10" d="M86 311Q86 434 167.0 528.5Q248 623 375 686L299 735Q229 781 185.0 857.5Q141 934 141 1018Q141 1116 192.5 1195.0Q244 1274 329.5 1319.0Q415 1364 512 1364Q603 1364 687.5 1327.0Q772 1290 826.5 1221.0Q881 1152 881 1057Q881 988 848.5 929.0Q816 870 759.5 823.0Q703 776 639 743L756 668Q837 615 886.5 529.0Q936 443 936 348Q936 237 876.5 146.0Q817 55 719.0 5.0Q621 -45 512 -45Q406 -45 307.5 -2.0Q209 41 147.5 122.5Q86 204 86 311ZM197 311Q197 230 241.5 163.0Q286 96 359.0 58.0Q432 20 512 20Q631 20 728.0 89.5Q825 159 825 274Q825 313 809.5 351.5Q794 390 766.5 421.5Q739 453 705 473L430 651Q366 617 312.5 565.0Q259 513 228.0 448.0Q197 383 197 311ZM338 936 586 776Q672 826 727.0 897.0Q782 968 782 1057Q782 1126 743.5 1183.5Q705 1241 643.0 1273.0Q581 1305 510 1305Q448 1305 385.0 1281.0Q322 1257 281.0 1209.5Q240 1162 240 1098Q240 1002 338 936Z"/><path id="rp-g11" d="M74 0Q53 0 53 27Q54 32 57.5 45.0Q61 58 66.5 65.0Q72 72 82 72Q268 72 401 211Q403 213 405.5 214.0Q408 215 408 215L856 698L612 1286Q591 1313 544.0 1320.0Q497 1327 434 1327Q414 1327 414 1354Q421 1380 425.0 1389.5Q429 1399 449 1399H961Q981 1399 981 1372Q980 1367 976.5 1354.0Q973 1341 967.5 1334.0Q962 1327 952 1327Q914 1327 873.5 1314.5Q833 1302 817 1274L993 850L1329 1210Q1332 1217 1343.0 1234.5Q1354 1252 1354 1268Q1354 1298 1328.0 1312.5Q1302 1327 1266 1327Q1245 1327 1245 1354Q1252 1380 1256.0 1389.5Q1260 1399 1280 1399H1724Q1735 1399 1740.0 1391.0Q1745 1383 1745 1372Q1744 1367 1741.0 1355.0Q1738 1343 1733.0 1335.0Q1728 1327 1718 1327Q1623 1327 1543.5 1292.5Q1464 1258 1397 1188Q1396 1187 1394.5 1186.5Q1393 1186 1391 1184L1020 784L1300 113Q1333 72 1479 72Q1499 72 1499 45Q1492 18 1487.5 9.0Q1483 0 1464 0H952Q932 0 932 27Q933 32 936.0 44.5Q939 57 944.5 64.5Q950 72 958 72Q998 72 1039.0 84.5Q1080 97 1096 125L883 635L469 188Q466 181 455.0 164.0Q444 147 444 131Q444 101 472.0 86.5Q500 72 532 72Q553 72 553 45Q546 16 542.0 8.0Q538 0 518 0Z"/><path id="rp-g12" d="M190 0V72Q446 72 446 137V1212Q340 1161 178 1161V1233Q429 1233 557 1364H586Q593 1364 599.5 1358.5Q606 1353 606 1346V137Q606 72 862 72V0Z"/><path id="rp-g13" d="M801 -2370Q548 -2158 429.5 -1835.0Q311 -1512 311 -1147Q311 -779 429.5 -455.5Q548 -132 801 78Q801 82 811 82H836Q842 82 847.0 75.5Q852 69 852 63Q852 55 848 51Q737 -64 661.5 -205.0Q586 -346 542.5 -497.5Q499 -649 480.0 -814.0Q461 -979 461 -1149Q461 -1943 848 -2343Q852 -2347 852 -2355Q852 -2361 846.5 -2367.5Q841 -2374 836 -2374H811Q801 -2374 801 -2370Z"/><path id="rp-g14" d="M178 233Q199 173 242.5 124.0Q286 75 345.5 47.5Q405 20 469 20Q617 20 673.0 135.0Q729 250 729 414Q729 485 726.5 533.5Q724 582 713 627Q694 699 646.5 753.0Q599 807 530 807Q461 807 411.5 786.0Q362 765 331.0 737.0Q300 709 276.0 678.0Q252 647 246 645H223Q218 645 210.5 651.5Q203 658 203 664V1348Q203 1353 209.5 1358.5Q216 1364 223 1364H229Q367 1298 522 1298Q674 1298 815 1364H821Q828 1364 834.0 1359.0Q840 1354 840 1348V1329Q840 1319 836 1319Q766 1226 660.5 1174.0Q555 1122 442 1122Q360 1122 274 1145V758Q342 813 395.5 836.5Q449 860 532 860Q645 860 734.5 795.0Q824 730 872.0 625.5Q920 521 920 412Q920 289 859.5 184.0Q799 79 695.0 17.0Q591 -45 469 -45Q368 -45 283.5 7.0Q199 59 150.5 147.0Q102 235 102 334Q102 380 132.0 409.0Q162 438 207 438Q252 438 282.5 408.5Q313 379 313 334Q313 290 282.5 259.5Q252 229 207 229Q200 229 191.0 230.5Q182 232 178 233Z"/><path id="rp-g15" d="M57 338V410L690 1354Q697 1364 711 1364H741Q764 1364 764 1341V410H965V338H764V137Q764 95 824.0 83.5Q884 72 963 72V0H399V72Q478 72 538.0 83.5Q598 95 598 137V338ZM125 410H610V1135Z"/><path id="rp-g16" d="M195 158Q243 88 324.0 54.0Q405 20 498 20Q617 20 667.0 121.5Q717 223 717 352Q717 410 706.5 468.0Q696 526 671.0 576.0Q646 626 602.5 656.0Q559 686 496 686H360Q342 686 342 705V723Q342 739 360 739L473 748Q545 748 592.5 802.0Q640 856 662.0 933.5Q684 1011 684 1081Q684 1179 638.0 1242.0Q592 1305 498 1305Q420 1305 349.0 1275.5Q278 1246 236 1186Q240 1187 243.0 1187.5Q246 1188 250 1188Q296 1188 327.0 1156.0Q358 1124 358 1079Q358 1035 327.0 1003.0Q296 971 250 971Q205 971 173.0 1003.0Q141 1035 141 1079Q141 1167 194.0 1232.0Q247 1297 330.5 1330.5Q414 1364 498 1364Q560 1364 629.0 1345.5Q698 1327 754.0 1292.5Q810 1258 845.5 1204.0Q881 1150 881 1081Q881 995 842.5 922.0Q804 849 737.0 796.0Q670 743 590 717Q679 700 759.0 650.0Q839 600 887.5 522.0Q936 444 936 354Q936 241 874.0 149.5Q812 58 711.0 6.5Q610 -45 498 -45Q402 -45 305.5 -8.5Q209 28 147.5 101.0Q86 174 86 276Q86 327 120.0 361.0Q154 395 205 395Q238 395 265.5 379.5Q293 364 308.5 336.0Q324 308 324 276Q324 226 289.0 192.0Q254 158 205 158Z"/><path id="rp-g17" d="M172 113Q172 159 206.0 192.0Q240 225 285 225Q313 225 340.0 210.0Q367 195 382.0 168.0Q397 141 397 113Q397 68 364.0 34.0Q331 0 285 0Q240 0 206.0 34.0Q172 68 172 113Z"/><path id="rp-g18" d="M512 -45Q385 -45 300.0 22.5Q215 90 168.5 197.5Q122 305 104.0 423.0Q86 541 86 662Q86 824 149.0 987.0Q212 1150 334.5 1257.0Q457 1364 625 1364Q695 1364 755.5 1337.5Q816 1311 850.5 1259.5Q885 1208 885 1135Q885 1093 856.5 1064.5Q828 1036 786 1036Q746 1036 717.0 1065.0Q688 1094 688 1135Q688 1175 717.0 1204.0Q746 1233 786 1233H797Q771 1270 723.5 1287.5Q676 1305 625 1305Q563 1305 510.5 1278.0Q458 1251 416.0 1205.0Q374 1159 346.0 1103.5Q318 1048 302.5 977.0Q287 906 283.0 844.0Q279 782 279 688Q315 772 381.0 825.5Q447 879 530 879Q621 879 696.0 842.0Q771 805 825.0 739.5Q879 674 907.5 590.0Q936 506 936 420Q936 300 882.5 191.5Q829 83 732.0 19.0Q635 -45 512 -45ZM512 20Q591 20 639.0 56.0Q687 92 709.5 151.5Q732 211 737.5 271.5Q743 332 743 420Q743 536 732.0 618.0Q721 700 672.0 762.5Q623 825 522 825Q439 825 385.5 769.0Q332 713 307.5 627.5Q283 542 283 463Q283 436 285 422Q285 419 284.5 417.0Q284 415 283 412Q283 324 301.0 234.0Q319 144 370.0 82.0Q421 20 512 20Z"/><path id="rp-g19" d="M61 0V72Q131 72 176.0 83.0Q221 94 221 137V696Q221 751 204.5 775.5Q188 800 157.0 805.5Q126 811 61 811V883L358 905V705Q399 793 479.5 849.0Q560 905 655 905Q891 905 932 713Q973 799 1052.0 852.0Q1131 905 1225 905Q1318 905 1381.5 875.0Q1445 845 1477.0 783.5Q1509 722 1509 629V137Q1509 94 1554.5 83.0Q1600 72 1669 72V0H1200V72Q1270 72 1315.0 83.0Q1360 94 1360 137V623Q1360 726 1331.0 789.0Q1302 852 1212 852Q1094 852 1017.0 757.0Q940 662 940 541V137Q940 94 985.0 83.0Q1030 72 1100 72V0H631V72Q701 72 746.0 83.0Q791 94 791 137V623Q791 723 762.0 787.5Q733 852 643 852Q524 852 447.5 757.0Q371 662 371 541V137Q371 94 416.0 83.0Q461 72 530 72V0Z"/><path id="rp-g20" d="M512 -23Q389 -23 284.0 39.5Q179 102 118.0 207.0Q57 312 57 436Q57 530 90.5 617.0Q124 704 186.5 772.5Q249 841 332.0 879.5Q415 918 512 918Q638 918 741.5 851.5Q845 785 905.0 673.5Q965 562 965 436Q965 313 904.0 207.5Q843 102 738.5 39.5Q634 -23 512 -23ZM512 37Q676 37 731.0 156.0Q786 275 786 459Q786 562 775.0 629.5Q764 697 727 752Q704 786 668.5 811.5Q633 837 593.5 850.5Q554 864 512 864Q448 864 390.5 835.0Q333 806 295 752Q257 694 246.5 624.5Q236 555 236 459Q236 344 256.0 252.5Q276 161 336.5 99.0Q397 37 512 37Z"/><path id="rp-g21" d="M500 -23Q379 -23 279.0 42.5Q179 108 123.5 215.0Q68 322 68 442Q68 566 128.5 672.5Q189 779 293.0 842.0Q397 905 522 905Q597 905 664.0 873.5Q731 842 780 786V1212Q780 1267 763.5 1291.5Q747 1316 716.5 1321.5Q686 1327 621 1327V1399L924 1421V186Q924 132 940.5 107.5Q957 83 987.5 77.5Q1018 72 1083 72V0L774 -23V106Q721 45 648.0 11.0Q575 -23 500 -23ZM291 178Q326 111 384.5 71.0Q443 31 512 31Q597 31 668.0 80.0Q739 129 774 207V698Q750 743 713.5 778.5Q677 814 631.5 833.0Q586 852 535 852Q428 852 363.0 791.5Q298 731 272.0 637.0Q246 543 246 440Q246 358 254.5 297.0Q263 236 291 178Z"/><path id="rp-g22" d="M102 -2374Q84 -2374 84 -2355Q84 -2347 88 -2343Q235 -2190 320.5 -1995.5Q406 -1801 440.5 -1587.5Q475 -1374 475 -1145Q475 -349 88 51Q84 55 84 63Q84 82 102 82H127Q133 82 137 78Q389 -132 507.0 -455.5Q625 -779 625 -1147Q625 -1512 507.5 -1835.0Q390 -2158 137 -2370Q133 -2374 127 -2374Z"/><path id="rp-g23" d="M219 231Q219 277 230.0 332.0Q241 387 252.0 422.5Q263 458 302.0 561.0Q341 664 342 668Q369 743 369 791Q369 852 324 852Q243 852 190.5 768.5Q138 685 113 582Q109 569 96 569H72Q55 569 55 588V594Q88 716 156.0 810.5Q224 905 328 905Q401 905 451.5 857.0Q502 809 502 735Q502 697 485 655Q445 551 422.0 488.5Q399 426 379.5 348.5Q360 271 360 205Q360 128 395.5 79.5Q431 31 506 31Q648 31 762 250Q798 321 830.0 417.0Q862 513 862 573Q862 635 842.0 669.5Q822 704 790.0 741.5Q758 779 758 801Q758 841 791.0 874.0Q824 907 864 907Q913 907 934.5 862.0Q956 817 956 760Q956 692 936.5 598.0Q917 504 882.5 403.0Q848 302 819 244Q684 -23 504 -23Q375 -23 297.0 41.5Q219 106 219 231Z"/><path id="rp-g24" d="M217 223Q217 290 235.0 360.5Q253 431 285.5 517.5Q318 604 342 668Q369 743 369 791Q369 852 324 852Q243 852 190.5 768.5Q138 685 113 582Q109 569 96 569H72Q55 569 55 588V594Q88 716 156.0 810.5Q224 905 328 905Q401 905 451.5 857.0Q502 809 502 735Q502 697 485 655Q476 630 444.0 546.0Q412 462 395.0 407.0Q378 352 367.0 299.0Q356 246 356 193Q356 125 385.0 78.0Q414 31 479 31Q610 31 709 193Q711 201 712.5 208.5Q714 216 715 223L862 817Q869 844 894.0 863.5Q919 883 948 883Q973 883 991.5 867.0Q1010 851 1010 825Q1010 813 1008 809L860 219Q846 158 846 119Q846 31 905 31Q971 31 1003.5 112.5Q1036 194 1059 301Q1063 313 1075 313H1100Q1108 313 1113.0 306.0Q1118 299 1118 293Q1096 205 1075.5 142.0Q1055 79 1011.0 28.0Q967 -23 901 -23Q836 -23 784.5 12.5Q733 48 715 109Q668 49 606.0 13.0Q544 -23 475 -23Q357 -23 287.0 41.5Q217 106 217 223Z"/><path id="rp-g25" d="M68 -6V328Q68 344 86 344H111Q123 344 127 328Q184 31 403 31Q500 31 565.5 75.0Q631 119 631 211Q631 277 580.0 323.5Q529 370 459 387L322 414Q253 429 196.5 460.0Q140 491 104.0 542.5Q68 594 68 662Q68 752 115.5 809.5Q163 867 239.0 892.5Q315 918 403 918Q508 918 586 862L645 913Q645 918 655 918H670Q676 918 681.0 912.5Q686 907 686 901V633Q686 614 670 614H645Q627 614 627 633Q627 740 567.5 805.0Q508 870 401 870Q309 870 241.5 836.0Q174 802 174 719Q174 662 222.5 625.5Q271 589 336 573L475 547Q545 531 605.5 493.0Q666 455 701.5 397.0Q737 339 737 266Q737 192 711.5 137.5Q686 83 640.5 47.0Q595 11 533.0 -6.0Q471 -23 403 -23Q275 -23 184 63L109 -18Q109 -23 98 -23H86Q68 -23 68 -6Z"/><path id="rp-g26" d="M63 0V72Q133 72 178.0 83.0Q223 94 223 137V696Q223 775 192.5 793.0Q162 811 72 811V883L367 905V137Q367 94 406.0 83.0Q445 72 510 72V0ZM150 1257Q150 1302 184.0 1336.0Q218 1370 262 1370Q291 1370 318.0 1355.0Q345 1340 360.0 1313.0Q375 1286 375 1257Q375 1213 341.0 1179.0Q307 1145 262 1145Q218 1145 184.0 1179.0Q150 1213 150 1257Z"/><path id="rp-g27" d="M61 0V72Q131 72 176.0 83.0Q221 94 221 137V696Q221 751 204.5 775.5Q188 800 157.0 805.5Q126 811 61 811V883L358 905V705Q399 793 479.5 849.0Q560 905 655 905Q797 905 868.5 837.0Q940 769 940 629V137Q940 94 985.0 83.0Q1030 72 1100 72V0H631V72Q701 72 746.0 83.0Q791 94 791 137V623Q791 723 762.0 787.5Q733 852 643 852Q524 852 447.5 757.0Q371 662 371 541V137Q371 94 416.0 83.0Q461 72 530 72V0Z"/><path id="rp-g28" d="M158 35Q158 47 160 53L313 664Q328 721 328 764Q328 852 268 852Q204 852 173.0 775.5Q142 699 113 582Q113 576 107.0 572.5Q101 569 96 569H72Q65 569 60.0 576.5Q55 584 55 590Q77 679 97.5 741.0Q118 803 161.5 854.0Q205 905 270 905Q341 905 394.5 864.0Q448 823 461 756Q513 824 579.5 864.5Q646 905 725 905Q790 905 839.5 867.0Q889 829 889 764Q889 712 856.5 673.5Q824 635 770 635Q737 635 714.5 655.5Q692 676 692 709Q692 754 725.0 789.5Q758 825 801 825Q768 852 721 852Q633 852 568.0 789.5Q503 727 451 631L305 45Q298 17 273.5 -3.0Q249 -23 219 -23Q194 -23 176.0 -7.0Q158 9 158 35Z"/><path id="rp-g29" d="M154 471Q137 471 126.0 484.0Q115 497 115 512Q115 527 126.0 540.0Q137 553 154 553H756V1157Q756 1173 768.0 1183.5Q780 1194 797 1194Q812 1194 825.0 1183.5Q838 1173 838 1157V553H1440Q1455 553 1466.0 540.0Q1477 527 1477 512Q1477 497 1466.0 484.0Q1455 471 1440 471H838V-133Q838 -149 825.0 -159.5Q812 -170 797 -170Q780 -170 768.0 -159.5Q756 -149 756 -133V471Z"/><path id="rp-g30" d="M510 -23Q386 -23 285.0 41.5Q184 106 126.0 213.5Q68 321 68 442Q68 563 125.5 674.0Q183 785 284.5 851.5Q386 918 510 918Q630 918 728.5 871.0Q827 824 827 717Q827 677 798.5 647.5Q770 618 729 618Q688 618 659.5 647.5Q631 677 631 717Q631 753 654.0 779.5Q677 806 711 813Q640 858 512 858Q414 858 354.0 793.0Q294 728 270.0 632.0Q246 536 246 442Q246 343 275.5 250.5Q305 158 370.5 97.5Q436 37 535 37Q632 37 700.0 96.5Q768 156 793 252Q793 264 809 264H834Q840 264 845.0 258.5Q850 253 850 246V240Q819 119 727.0 48.0Q635 -23 510 -23Z"/><path id="rp-g31" d="M160 59Q196 31 262 31Q326 31 375.0 92.5Q424 154 442 227L535 590Q557 689 557 725Q557 776 528.5 814.0Q500 852 449 852Q384 852 327.0 811.5Q270 771 231.0 708.5Q192 646 176 582Q172 569 160 569H135Q119 569 119 588V594Q139 670 187.0 742.5Q235 815 304.5 860.0Q374 905 453 905Q528 905 588.5 865.0Q649 825 674 756Q709 819 763.5 862.0Q818 905 883 905Q927 905 973.0 889.5Q1019 874 1048.0 842.0Q1077 810 1077 762Q1077 710 1043.5 672.5Q1010 635 958 635Q925 635 903.0 656.0Q881 677 881 709Q881 752 910.5 784.5Q940 817 981 823Q944 852 879 852Q813 852 764.5 791.0Q716 730 696 655L606 293Q584 211 584 158Q584 106 613.5 68.5Q643 31 692 31Q788 31 863.5 115.5Q939 200 963 301Q967 313 979 313H1004Q1012 313 1017.0 307.5Q1022 302 1022 295Q1022 293 1020 289Q991 167 898.0 72.0Q805 -23 688 -23Q613 -23 552.5 17.5Q492 58 467 127Q435 67 378.5 22.0Q322 -23 258 -23Q214 -23 167.5 -7.5Q121 8 92.0 40.0Q63 72 63 121Q63 169 96.5 208.5Q130 248 180 248Q214 248 237.0 227.5Q260 207 260 174Q260 131 231.5 99.0Q203 67 160 59Z"/><path id="rp-g32" d="M203 -369Q203 -360 211 -352Q285 -281 326.0 -188.0Q367 -95 367 8V33Q334 0 285 0Q238 0 205.0 33.0Q172 66 172 113Q172 161 205.0 193.0Q238 225 285 225Q358 225 389.0 157.5Q420 90 420 8Q420 -106 374.5 -208.5Q329 -311 246 -393Q238 -397 233 -397Q223 -397 213.0 -388.0Q203 -379 203 -369Z"/><path id="rp-g33" d="M172 -293Q215 -367 322 -367Q419 -367 490.0 -299.0Q561 -231 604.5 -134.5Q648 -38 672 63Q581 -23 475 -23Q394 -23 337.0 5.0Q280 33 248.5 88.5Q217 144 217 223Q217 290 235.0 360.5Q253 431 285.5 517.5Q318 604 342 668Q369 743 369 791Q369 852 324 852Q243 852 190.5 768.5Q138 685 113 582Q109 569 96 569H72Q55 569 55 588V594Q88 716 156.0 810.5Q224 905 328 905Q401 905 451.5 857.0Q502 809 502 735Q502 697 485 655Q476 630 444.0 546.0Q412 462 395.0 407.0Q378 352 367.0 299.0Q356 246 356 193Q356 125 385.0 78.0Q414 31 477 31Q604 31 705 186L860 817Q867 844 892.0 863.5Q917 883 946 883Q971 883 989.5 867.0Q1008 851 1008 825Q1008 813 1006 809L803 -6Q776 -111 704.0 -207.0Q632 -303 530.5 -361.5Q429 -420 319 -420Q266 -420 214.0 -399.5Q162 -379 130.0 -338.0Q98 -297 98 -242Q98 -186 131.0 -145.0Q164 -104 219 -104Q252 -104 274.5 -124.5Q297 -145 297 -178Q297 -225 262.0 -260.0Q227 -295 180 -295Q178 -294 176.0 -293.5Q174 -293 172 -293Z"/><path id="rp-g34" d="M100 -23Q84 -23 84 -4Q84 6 88 10Q143 105 220.5 191.5Q298 278 396.5 366.5Q495 455 594.5 544.0Q694 633 756 702H748Q703 702 616.0 731.0Q529 760 479 760Q425 760 374.0 736.5Q323 713 309 664Q306 649 293 649H268Q252 649 252 670V676Q268 736 304.5 788.0Q341 840 394.5 872.5Q448 905 506 905Q547 905 574.0 886.5Q601 868 637.0 829.0Q673 790 695.5 773.0Q718 756 752 756Q797 756 832.5 797.0Q868 838 903 899Q909 905 918 905H942Q949 905 953.5 900.0Q958 895 958 887Q958 880 954 874Q899 779 825.5 696.5Q752 614 633.5 507.5Q515 401 433.5 327.5Q352 254 281 176Q297 180 324 180Q374 180 460.5 151.5Q547 123 594 123Q645 123 697.0 145.0Q749 167 787.0 207.0Q825 247 838 299Q843 313 854 313H879Q887 313 892.0 306.5Q897 300 897 293Q897 291 895 287Q876 209 829.0 138.5Q782 68 713.5 22.5Q645 -23 567 -23Q528 -23 501.0 -5.0Q474 13 437.5 52.5Q401 92 378.0 109.5Q355 127 322 127Q220 127 139 -16Q132 -23 125 -23Z"/></defs><g fill="url(#rp-light)"><g class="rp-row" style="--i:0"><use href="#rp-g0" transform="translate(624.50 102.76) scale(0.048828 -0.048828)"/><use href="#rp-g1" transform="translate(689.88 102.76) scale(0.048828 -0.048828)"/><use href="#rp-g2" transform="translate(728.70 102.76) scale(0.048828 -0.048828)"/><use href="#rp-g3" transform="translate(775.62 102.76) scale(0.048828 -0.048828)"/><use href="#rp-g4" transform="translate(832.00 102.76) scale(0.048828 -0.048828)"/><use href="#rp-g5" transform="translate(927.24 64.48) scale(0.034180 -0.034180)"/><use href="#rp-g6" transform="translate(929.24 143.14) scale(0.034180 -0.034180)"/><use href="#rp-g7" transform="translate(994.26 102.76) scale(0.048828 -0.048828)"/><use href="#rp-g8" transform="translate(1047.05 64.50) scale(0.034180 -0.034180)"/><use href="#rp-g2" transform="translate(1101.43 64.50) scale(0.034180 -0.034180)"/><use href="#rp-g9" transform="translate(1134.28 64.50) scale(0.034180 -0.034180)"/><use href="#rp-g1" transform="translate(1169.28 64.50) scale(0.034180 -0.034180)"/><use href="#rp-g10" transform="translate(1196.45 64.50) scale(0.034180 -0.034180)"/><use href="#rp-g5" transform="translate(1231.45 64.50) scale(0.034180 -0.034180)"/><use href="#rp-g3" transform="translate(1271.34 64.50) scale(0.034180 -0.034180)"/><rect x="927.24" y="84.01" width="39.89" height="6.25"/></g>
<g class="rp-row" style="--i:1"><use href="#rp-g11" transform="translate(184.00 310.40) scale(0.048828 -0.048828)"/><use href="#rp-g1" transform="translate(266.81 310.40) scale(0.048828 -0.048828)"/><use href="#rp-g2" transform="translate(305.63 310.40) scale(0.048828 -0.048828)"/><use href="#rp-g3" transform="translate(352.55 310.40) scale(0.048828 -0.048828)"/><use href="#rp-g4" transform="translate(408.93 310.40) scale(0.048828 -0.048828)"/><use href="#rp-g12" transform="translate(504.18 310.40) scale(0.048828 -0.048828)"/><use href="#rp-g8" transform="translate(571.73 310.40) scale(0.048828 -0.048828)"/><use href="#rp-g12" transform="translate(666.98 272.90) scale(0.034180 -0.034180)"/><use href="#rp-g6" transform="translate(666.98 350.78) scale(0.034180 -0.034180)"/><use href="#rp-g13" transform="translate(714.48 226.34) scale(0.052435 -0.052435)"/><use href="#rp-g14" transform="translate(763.64 271.36) scale(0.034180 -0.034180)"/><use href="#rp-g15" transform="translate(763.64 350.78) scale(0.034180 -0.034180)"/><use href="#rp-g1" transform="translate(811.14 306.87) scale(0.055233 -0.055233)"/><use href="#rp-g12" transform="translate(855.00 310.40) scale(0.048828 -0.048828)"/><use href="#rp-g8" transform="translate(922.55 310.40) scale(0.048828 -0.048828)"/><use href="#rp-g16" transform="translate(1017.80 271.36) scale(0.034180 -0.034180)"/><use href="#rp-g17" transform="translate(1052.80 271.36) scale(0.034180 -0.034180)"/><use href="#rp-g18" transform="translate(1072.18 271.36) scale(0.034180 -0.034180)"/><use href="#rp-g2" transform="translate(1107.18 271.36) scale(0.034180 -0.034180)"/><use href="#rp-g19" transform="translate(1160.51 271.36) scale(0.034180 -0.034180)"/><use href="#rp-g20" transform="translate(1218.82 271.36) scale(0.034180 -0.034180)"/><use href="#rp-g21" transform="translate(1253.82 271.36) scale(0.034180 -0.034180)"/><use href="#rp-g6" transform="translate(1313.17 271.36) scale(0.034180 -0.034180)"/><use href="#rp-g5" transform="translate(1348.17 271.36) scale(0.034180 -0.034180)"/><use href="#rp-g5" transform="translate(1182.80 334.33) scale(0.034180 -0.034180)"/><use href="#rp-g3" transform="translate(1400.55 306.87) scale(0.055233 -0.055233)"/><use href="#rp-g6" transform="translate(1448.87 272.14) scale(0.034180 -0.034180)"/><use href="#rp-g8" transform="translate(1507.81 310.40) scale(0.048828 -0.048828)"/><use href="#rp-g12" transform="translate(1603.05 272.90) scale(0.034180 -0.034180)"/><use href="#rp-g15" transform="translate(1603.05 350.78) scale(0.034180 -0.034180)"/><use href="#rp-g22" transform="translate(1650.55 226.34) scale(0.052435 -0.052435)"/><use href="#rp-g6" transform="translate(1704.18 272.14) scale(0.034180 -0.034180)"/><rect x="666.98" y="291.65" width="35.00" height="6.25"/><rect x="763.64" y="291.65" width="35.00" height="6.25"/><rect x="1017.80" y="291.65" width="370.26" height="6.25"/><rect x="1603.05" y="291.65" width="35.00" height="6.25"/></g>
<g class="rp-row" style="--i:2"><use href="#rp-g23" transform="translate(445.00 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g4" transform="translate(510.95 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g6" transform="translate(606.19 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g24" transform="translate(656.19 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g6" transform="translate(719.67 471.63) scale(0.034180 -0.034180)"/><use href="#rp-g1" transform="translate(761.05 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g12" transform="translate(799.87 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g8" transform="translate(867.43 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g12" transform="translate(962.67 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g17" transform="translate(1012.67 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g6" transform="translate(1040.36 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g10" transform="translate(1090.36 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g24" transform="translate(1140.36 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g3" transform="translate(1197.53 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g6" transform="translate(1240.82 471.63) scale(0.034180 -0.034180)"/><use href="#rp-g25" transform="translate(1282.19 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g26" transform="translate(1321.60 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g27" transform="translate(1349.28 509.89) scale(0.048828 -0.048828)"/><use href="#rp-g0" transform="translate(1419.43 509.89) scale(0.048828 -0.048828)"/></g>
<g class="rp-row" style="--i:3"><use href="#rp-g28" transform="translate(481.00 680.00) scale(0.048828 -0.048828)"/><use href="#rp-g4" transform="translate(543.68 680.00) scale(0.048828 -0.048828)"/><use href="#rp-g11" transform="translate(638.92 680.00) scale(0.048828 -0.048828)"/><use href="#rp-g1" transform="translate(736.36 680.00) scale(0.048828 -0.048828)"/><use href="#rp-g24" transform="translate(775.18 680.00) scale(0.048828 -0.048828)"/><use href="#rp-g25" transform="translate(832.36 680.00) scale(0.048828 -0.048828)"/><use href="#rp-g26" transform="translate(871.77 680.00) scale(0.048828 -0.048828)"/><use href="#rp-g27" transform="translate(899.45 680.00) scale(0.048828 -0.048828)"/><use href="#rp-g0" transform="translate(969.60 680.00) scale(0.048828 -0.048828)"/><use href="#rp-g29" transform="translate(1052.54 680.00) scale(0.048828 -0.048828)"/><use href="#rp-g23" transform="translate(1147.78 680.00) scale(0.048828 -0.048828)"/><use href="#rp-g30" transform="translate(1196.17 680.00) scale(0.048828 -0.048828)"/><use href="#rp-g20" transform="translate(1240.56 680.00) scale(0.048828 -0.048828)"/><use href="#rp-g25" transform="translate(1290.56 680.00) scale(0.048828 -0.048828)"/><use href="#rp-g0" transform="translate(1344.59 680.00) scale(0.048828 -0.048828)"/><use href="#rp-g3" transform="translate(1409.98 680.00) scale(0.048828 -0.048828)"/></g>
<g class="rp-row" style="--i:4"><use href="#rp-g1" transform="translate(17.00 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g31" transform="translate(55.82 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g32" transform="translate(112.90 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g33" transform="translate(158.14 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g32" transform="translate(207.17 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g34" transform="translate(252.41 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g3" transform="translate(298.89 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g4" transform="translate(355.27 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g1" transform="translate(450.52 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g28" transform="translate(489.33 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g25" transform="translate(534.45 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g26" transform="translate(573.86 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g27" transform="translate(601.54 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g2" transform="translate(671.69 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g32" transform="translate(718.61 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g28" transform="translate(778.49 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g30" transform="translate(823.61 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g20" transform="translate(867.99 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g25" transform="translate(917.99 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g2" transform="translate(972.03 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g32" transform="translate(1018.95 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g11" transform="translate(1078.83 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g1" transform="translate(1161.64 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g24" transform="translate(1200.46 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g30" transform="translate(1257.64 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g20" transform="translate(1302.02 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g25" transform="translate(1352.02 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g0" transform="translate(1406.06 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g8" transform="translate(1489.00 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g23" transform="translate(1584.24 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g25" transform="translate(1632.63 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g26" transform="translate(1672.04 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g27" transform="translate(1699.72 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g0" transform="translate(1769.87 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g3" transform="translate(1835.25 852.00) scale(0.048828 -0.048828)"/><use href="#rp-g3" transform="translate(1874.07 852.00) scale(0.048828 -0.048828)"/></g></g></svg>
  <div class="rp-monogram">
    <svg viewBox="0 0 276 110" role="img" aria-label="R + D" xmlns="http://www.w3.org/2000/svg">
      <title>R + D</title>
      <g fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round">
        <path pathLength="1" d="M83 22 C71 29 62 55 47 71 C38 81 30 80 28 77 C25 72 35 65 44 69 C51 72 51 75 48 77"/>
        <path pathLength="1" d="M52 37 C49 48 35 47 39 36 C45 18 94 2 101 19 C106 31 89 48 69 50 C60 51 66 43 73 46 C84 50 73 78 96 83 C109 86 121 80 126 76"/>
        <path pathLength="1" d="M126 51 Q139 50 151 48 M141 38 Q139 48 136 61"/>
        <path pathLength="1" d="M211 20 C193 35 183 73 162 79 C149 83 149 70 166 71 C186 74 190 84 213 71 C246 52 260 7 217 12 C194 14 164 30 172 43 C178 52 196 39 197 31"/>
        <path pathLength="1" d="M105 95 Q110 92 126 92 C132 92 135 95 139 99 C133 93 123 86 128 81 C131 78 137 82 138 87 C140 80 147 76 150 80 C154 86 144 93 139 99 C147 92 156 93 171 94"/>
      </g>
    </svg>
  </div>
</div>
<div class="rp-controls">
  <button type="button" class="rp-replay" aria-label="Volver a florecer" title="Volver a florecer">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8.2 8.2 0 1 1 1.4 7M4 4v6h6"/></svg>
  </button>
  <button type="button" class="rp-toggle" aria-label="Pausar" title="Pausar">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path class="rp-pause" d="M8.5 5.5v13M15.5 5.5v13"/><path class="rp-run" d="M7 5l11 7-11 7Z"/></svg>
  </button>
</div>`;
  if (demo) document.body.appendChild(page);
  else anchor.after(page);

  const dust = page.querySelector('.rp-dust');
  const flower = page.querySelector('.rp-flower');
  const toggle = page.querySelector('.rp-toggle');
  let canvas = page.querySelector('canvas');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, PI, abs, sqrt, min, max} = Math;
  const clamp = (v,l,h) => min(h, max(l,v));
  for (let i=0; i<74; ++i) {
    const speck = document.createElement('i');
    const x = Math.random()*100, y = Math.random()*100;
    if (x>22 && x<78 && y>7 && y<94) continue;
    speck.style.cssText='left:'+x+'%;top:'+y+'%;--s:'+(0.8+1.55*Math.random())+'px;--period:'+
      (4+Math.random()*5)+'s;--phase:-'+(Math.random()*15)+'s';
    dust.appendChild(speck);
  }

  // Sample a single spiral from the rim to the centre. The final surface uses
  // the equations printed on the page. Only the opening scales phi temporarily.
  // beta is the fraction of the final petal angle, u goes from 0 to 1.
  function surface(divisions, rings) {
    const steps = 30*divisions, pitch = rings+1;
    const mesh = new Float32Array((steps+1)*pitch*9);
    const triangles = new Uint32Array(steps*rings*6);
    const rows = [];
    const k = [], dk = [];
    for (let j=0; j<=rings; j++) {
      const u=j/rings, h=1-1.28*u;
      k.push(2*u*u*h*h);
      dk.push(4*u*h*(1-2.56*u));
    }
    for (let i=0, n=0; i<=steps; ++i) {
      const theta = 2*PI*i/(3.6*divisions);
      const p = 1-2*(i%divisions)/divisions;
      const q = 1.25*p*p-.25;
      const X = 1-.5*q*q, Xp = (i%divisions) ? 9*q*p/PI : 0;
      rows.push([sin(theta),cos(theta), PI*.5*Math.exp(-theta/(8*PI)),X,Xp]);
      if (i===steps) break;
      for (let j=0; j<rings; j++) {
        const a=i*pitch+j, b=a+pitch;
        triangles[n++]=a; triangles[n++]=b; triangles[n++]=a+1;
        triangles[n++]=b; triangles[n++]=b+1; triangles[n++]=a+1;
      }
    }
    let previous=-1;
    function grow(beta) {
      if (previous===beta) return false;
      previous=beta;
      let at=0;
      for (let i=0; i<=steps; ++i) {
        const [st,ct,phi,X,Xp] = rows[i];
        const angle=phi*beta, da=-angle/(8*PI);
        const s=sin(angle), c=cos(angle);
        for (let j=0; j<=rings; ++j) {
          const u=j/rings, v=k[j]*s;
          const R=u*s + v*c, H=u*c - v*s;
          const r=X*R, h=X*H;
          // Exact tangents to the curved surface, for smooth light across the mesh.
          const ru=X*(s+dk[j]*s*c), hu=X*(c-dk[j]*s*s);
          const rt=Xp*R + X*da*(u*c+k[j]*(c*c-s*s));
          const ht=Xp*H - X*da*(u*s+2*v*c);
          const a=hu*r, b=ru*r, d=hu*rt - ru*ht;
          const inv=1/sqrt(a*a+b*b+d*d+1e-18);
          mesh[at++]=r*st; mesh[at++]=h; mesh[at++]=r*ct;
          mesh[at++]=(-a*st+d*ct)*inv;
          mesh[at++]=b*inv;
          mesh[at++]=(-a*ct-d*st)*inv;
          mesh[at++]=i*12/divisions; mesh[at++]=u*36;
          mesh[at++]=X;
        }
      }
      return true;
    }
    return {mesh, triangles, grow, rings, divisions};
  }

  function hardware(gl) {
    function make(type,code) {
      const s=gl.createShader(type);
      gl.shaderSource(s,code);
      gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      return s;
    }
    const program=gl.createProgram();
    const vertex=make(gl.VERTEX_SHADER,`#version 300 es
      precision highp float;
      layout(location=0) in vec3 point;
      layout(location=1) in vec3 normal;
      layout(location=2) in vec3 params;
      uniform mat3 camera;
      uniform vec3 projection;
      out vec3 n;
      out vec3 grid;
      void main(){
        vec3 p=camera*point;
        n=camera*normal;
        grid=params;
        gl_Position=vec4(projection.x*p.x,projection.y*(p.y-projection.z),-.55*p.z,1.);
      }`);
    const fragment=make(gl.FRAGMENT_SHADER,`#version 300 es
      precision highp float;
      in vec3 n;
      in vec3 grid;
      uniform float stroke;
      out vec4 color;
      void main(){
        vec3 N=normalize(n);
        float u=grid.y/36.;
        float diffuse=abs(dot(N,normalize(vec3(-.46,.74,.53))));
        float rim=pow(1.-abs(N.z),3.);
        float lip=smoothstep(.79,1.,u);
        float spec=pow(diffuse,9.);
        float light=(.42+.46*diffuse+.12*spec)*(.39+.61*u)*(.82+.18*grid.z);
        vec3 red=vec3(.215,.002,.026)+vec3(.94*light,.105*light*light,.122*light*light);
        red+=vec3(.115,.046,.044)*(lip+rim*.75)+vec3(.03,.082,.063)*spec*lip;
        // Antialiased parameter curves. Fade subpixel cells on the far petals.
        vec2 delta=max(fwidth(grid.xy),vec2(.0001));
        vec2 d=abs(fract(grid.xy+.5)-.5)/delta;
        vec2 wire=(1.-smoothstep(vec2(.0),vec2(.63*stroke+.38),d))*
                  (1.-smoothstep(vec2(.1),vec2(.45),delta));
        float line=max(wire.x,wire.y);
        float edge=(1.-smoothstep(0.,1.2*stroke,(36.-grid.y)/delta.y));
        red+=vec3(.25,.34,.29)*line*(.35+.5*light)+vec3(.27,.215,.18)*edge;
        color=vec4(red,1.);
      }`);
    gl.attachShader(program,vertex); gl.attachShader(program,fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.deleteShader(vertex); gl.deleteShader(fragment);
    const geo=surface(36,42);
    const vbo=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
    gl.bufferData(gl.ARRAY_BUFFER,geo.mesh.byteLength,gl.DYNAMIC_DRAW);
    for(let i=0;i<3;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,geo.triangles,gl.STATIC_DRAW);
    const view=gl.getUniformLocation(program,'camera');
    const project=gl.getUniformLocation(program,'projection');
    const line=gl.getUniformLocation(program,'stroke');
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0,0,0,0);
    return function frame(m,beta,center,scale){
      if (geo.grow(beta)) gl.bufferSubData(gl.ARRAY_BUFFER,0,geo.mesh);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(view,false,m);
      gl.uniform3f(project,scale,scale*canvas.width/canvas.height,center);
      gl.uniform1f(line,clamp(canvas.width/750,.7,1.85));
      gl.drawElements(gl.TRIANGLES,geo.triangles.length,gl.UNSIGNED_INT,0);
    };
  }

  // Software renderer for browsers that disable WebGL. The same parametric
  // surface is rasterized into a depth buffer so overlapping petals stay solid.
  function software(ctx) {
    const geo=surface(24,36);
    const data=geo.mesh, vertices=new Float32Array(data.length/9*6);
    let W=0,H=0,depth,frame,pixels;
    function triangle(a,b,c,even) {
      const x=vertices[a],y=vertices[a+1],z=vertices[a+2];
      const dx=vertices[b]-x,dy=vertices[b+1]-y;
      const ex=vertices[c]-x,ey=vertices[c+1]-y;
      const det=dx*ey-dy*ex;
      if (abs(det)<1e-6) return;
      const x0=max(0,Math.ceil(x+min(0,dx,ex))),x1=min(W-1,Math.floor(x+max(0,dx,ex)));
      const y0=max(0,Math.ceil(y+min(0,dy,ey))),y1=min(H-1,Math.floor(y+max(0,dy,ey)));
      if (x1<x0||y1<y0) return;
      const mx=ey/det,my=-ex/det,nx=-dy/det,ny=dx/det;
      const wm=1/sqrt(mx*mx+my*my),wn=1/sqrt(nx*nx+ny*ny);
      const a0=vertices[a+3],a1=vertices[a+4],a2=vertices[a+5];
      const fade=clamp(min(wm*2,wn)*.32,0,1);
      for (let j=y0; j<=y1; ++j) {
        let m=(x0-x)*mx+(j-y)*my, n=(x0-x)*nx+(j-y)*ny;
        for (let i=x0,p=j*W+x0; i<=x1; ++i,++p,m+=mx,n+=nx) {
          if (m<-.0001||n<-.0001||m+n>1.0001) continue;
          const z0=z+(vertices[b+2]-z)*m+(vertices[c+2]-z)*n;
          if (z0<depth[p]) continue;
          depth[p]=z0;
          const line=max(0,1-min((even?m:1-m)*wm,min(n,1-n)*wn))*fade;
          const ix=p*4;
          pixels[ix]=a0+(vertices[b+3]-a0)*m+(vertices[c+3]-a0)*n+39*line;
          pixels[ix+1]=a1+(vertices[b+4]-a1)*m+(vertices[c+4]-a1)*n+55*line;
          pixels[ix+2]=a2+(vertices[b+5]-a2)*m+(vertices[c+5]-a2)*n+46*line;
          pixels[ix+3]=255;
        }
      }
    }
    return function render(m,beta,center,scale) {
      if (W!==canvas.width || H!==canvas.height) {
        W=canvas.width; H=canvas.height;
        depth=new Float32Array(W*H); frame=ctx.createImageData(W,H); pixels=frame.data;
      }
      pixels.fill(0); depth.fill(-10);
      geo.grow(beta);
      const f=W*scale*.5;
      for(let i=0,a=0;i<data.length;i+=9,a+=6) {
        const x=data[i],y=data[i+1],z=data[i+2];
        vertices[a]=W*.5+f*(m[0]*x+m[6]*z);
        vertices[a+1]=H*.5-f*(m[1]*x+m[4]*y+m[7]*z-center);
        vertices[a+2]=m[2]*x+m[5]*y+m[8]*z;
        const nx=m[0]*data[i+3]+m[6]*data[i+5];
        const ny=m[1]*data[i+3]+m[4]*data[i+4]+m[7]*data[i+5];
        const nz=m[2]*data[i+3]+m[5]*data[i+4]+m[8]*data[i+5];
        const light=abs(-.45*nx+.726*ny+.52*nz), u=data[i+7]/36;
        const spec=light**9, lip=clamp((u-.79)/.21,0,1);
        const L=(.42+.46*light+.12*spec)*(.39+.61*u)*(.82+.18*data[i+8]);
        const edge=lip+.75*(1-abs(nz))**3;
        vertices[a+3]=55+240*L+29*edge;
        vertices[a+4]=1+27*L*L+12*edge+20*lip*spec;
        vertices[a+5]=7+31*L*L+11*edge+16*lip*spec;
      }
      const stride=(geo.rings+1)*6;
      for(let i=0,a=0; i<30*geo.divisions; ++i,a+=6) {
        for(let j=0; j<geo.rings; ++j,a+=6) {
          triangle(a,a+stride,a+6,!(i%2));
          triangle(a+stride+6,a+6,a+stride,!!(i%2));
        }
      }
      ctx.putImageData(frame,0,0);
    };
  }

  let render=null, cpu=false, visible=false, paused=reduce.matches;
  let elapsed=paused ? 6 : 0, angle=1.54, tilt=0, drag=null, last=0, pending=0;
  function resize(){
    if(!render) return;
    const w=flower.clientWidth, h=flower.clientHeight;
    if (!w || !h) return;
    const density=min((cpu?640:1300)/w,max(1.25,window.devicePixelRatio || 1));
    const pixels=Math.round(w*density), rows=Math.round(h*density);
    if(canvas.width!==pixels || canvas.height!==rows){
      canvas.width=pixels; canvas.height=rows;
    }
    draw();
  }
  function fallback(){
    const next=canvas.cloneNode(false);
    canvas.replaceWith(next);
    canvas=next;
    cpu=true;
    render=software(canvas.getContext('2d'));
    resize();
  }
  function initialize(){
    try {
      const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'});
      if(!gl) return fallback();
      render=hardware(gl);
      canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()},{once:true});
      resize();
    } catch {fallback();}
  }
  const matrix=new Float32Array(9);
  function draw(){
    if (!render) return;
    const q=clamp(elapsed/3.85,0,1);
    const open=q*q*(3-2*q);
    const beta=.245+.755*open;
    const elevation=clamp(.51+.245*open+.069*sin(elapsed*.39)+tilt,.38,1.03);
    const s=sin(angle), c=cos(angle), se=sin(elevation), ce=cos(elevation);
    matrix[0]=c; matrix[1]=-s*se; matrix[2]=s*ce;
    matrix[3]=0; matrix[4]=ce; matrix[5]=se;
    matrix[6]=s; matrix[7]=c*se; matrix[8]=-c*ce;
    const outer=beta*PI/2, v=.1568*sin(outer);
    const low=cos(outer+elevation)-v*sin(outer+elevation);
    const center=(.99+min(0,low))*.5;
    // Leave room for the upper rim even when dragged to a top-down view.
    const scale=.94-.20*max(0,elevation-.79);
    render(matrix,beta,center,scale);
  }
  function tick(now){
    pending=0;
    if (!visible || paused || document.hidden || drag) return;
    if (!last || now-last>=(cpu ? 49 : 30)) {
      const dt=last ? min(.95,(now-last)/1000) : 0;
      elapsed+=dt;
      angle+=dt*(.244+.26*max(0,1-elapsed/4));
      last=now;
      draw();
    }
    pending=requestAnimationFrame(tick);
  }
  function sync(){
    const here=visible && !document.hidden;
    const freeze=!here || paused || !!drag;
    page.classList.toggle('rp-away', !here);
    page.classList.toggle('rp-still', paused);
    const hint=paused ? 'Animar la rosa' : 'Pausar';
    toggle.title=hint; toggle.setAttribute('aria-label',hint);
    if(here && !render) {
      initialize();
      page.classList.add('rp-ready');
      if(!paused) page.classList.add('rp-live');
      if('ResizeObserver' in window) new ResizeObserver(resize).observe(flower);
      else window.addEventListener('resize',resize);
    }
    if(freeze) { cancelAnimationFrame(pending); pending=0; last=0; }
    else if(!pending) pending=requestAnimationFrame(tick);
  }
  toggle.addEventListener('click',()=>{ paused=!paused; sync(); });
  page.querySelector('.rp-replay').addEventListener('click',()=>{
    elapsed=0; angle=1.54; tilt=0; last=0; paused=false;
    page.classList.remove('rp-live');
    void page.offsetWidth;
    page.classList.add('rp-live');
    sync(); draw();
  });
  flower.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || !render) return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:angle,t:tilt};
    flower.setPointerCapture(e.pointerId);
    sync();
  });
  let paintEvent=0;
  flower.addEventListener('pointermove',e=>{
    if(!drag || drag.id!==e.pointerId) return;
    angle=drag.a-(e.clientX-drag.x)*5/flower.clientWidth;
    tilt=clamp(drag.t+(e.clientY-drag.y)*1.1/flower.clientHeight,-.24,.20);
    if(!paintEvent) paintEvent=requestAnimationFrame(()=>{paintEvent=0;draw();});
  });
  function release(e){
    if(drag && drag.id===e.pointerId) { drag=null; sync(); }
  }
  for (const event of ['pointerup','pointercancel','lostpointercapture'])
    flower.addEventListener(event,release);
  function motion(e){
    paused=e.matches;
    if(paused) { elapsed=max(6,elapsed); page.classList.remove('rp-live'); draw(); }
    sync();
  }
  if(reduce.addEventListener) reduce.addEventListener('change',motion);
  else reduce.addListener(motion);
  document.addEventListener('visibilitychange',sync);
  if ('IntersectionObserver' in window) {
    // Reveal the initials once the reader has scrolled far enough to see them.
    const initials=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting && entry.intersectionRatio>=.45)){
        page.classList.add('rp-sign');
        initials.disconnect();
      }
    },{threshold:.45});
    initials.observe(page.querySelector('.rp-monogram'));
    new IntersectionObserver(entries=>{
      const entry=entries[entries.length-1];
      visible=entry.isIntersecting && entry.intersectionRatio>=(render ? .08 : .36);
      sync();
    },{threshold:[0,.08,.36]}).observe(page);
  } else {
    page.classList.add('rp-sign');
    const check=()=>{const rect=page.getBoundingClientRect();
      visible=rect.height>0 && rect.top<innerHeight*.8 && rect.bottom>0; sync();};
    window.addEventListener('scroll',check,{passive:true});
    window.addEventListener('resize',check); check();
  }
})();
