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
