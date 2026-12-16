(function () {
  const D = window.PORTFOLIO;
  const AVATAR = 'https://static.wixstatic.com/media/5c9cb1_05c3f7ea6f6041a58a5763f0f32762d9~mv2.png';
  const page = document.body.dataset.page;

  // Header
  const header = document.createElement('header');
  header.className = 'site-header';
  const nav = [
    ['index.html#projects', 'Projects', 'projects'],
    ['index.html#personal', 'Personal', 'personal'],
    ['archive.html', 'Archive', 'archive'],
    ['resume.html', 'Resume', 'resume']
  ].filter(([, , k]) => k !== 'personal' || D.personal.length);
  header.innerHTML = `
    <a href="index.html"><img class="avatar" src="${AVATAR}" alt="Sooyeon Kim"></a>
    <a href="index.html"><h1 class="name">SOOYEON KIM</h1></a>
    <div class="role">3D Environment Artist</div>
    <nav class="nav">${nav.map(([h, t, k]) => `<a href="${h}" data-k="${k}">${t}</a>`).join('')}</nav>`;
  document.body.prepend(header);
  const activeKey = page === 'work' ? (window.findWork(new URLSearchParams(location.search).get('p')) || {}).cat : page;
  const setActive = k => header.querySelectorAll('.nav a').forEach(a => a.classList.toggle('active', a.dataset.k === k));
  setActive(activeKey);
  if (page === 'home') {
    // On the home page, the bar follows the section in view (Projects by default).
    const track = () => {
      const p = document.getElementById('personal');
      const inPersonal = p && p.isConnected && p.getBoundingClientRect().top < window.innerHeight * 0.4;
      setActive(inPersonal ? 'personal' : 'projects');
    };
    window.addEventListener('scroll', track, { passive: true });
    window.addEventListener('load', track);
    setTimeout(track, 0);
  }

  // Footer
  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `
    <div class="links">
      <a href="mailto:chloeenvart@gmail.com">Email</a>
      <a href="https://www.linkedin.com/in/chloing" target="_blank" rel="noopener">LinkedIn</a>
      <a href="https://twitter.com/artchloing" target="_blank" rel="noopener">Twitter</a>
      <a href="https://www.facebook.com/chloe.kim.946" target="_blank" rel="noopener">Facebook</a>
    </div>
    © ${new Date().getFullYear()} Sooyeon Kim`;
  document.body.append(footer);

  const card = (w, badge) => `
    <a class="card" href="project.html?p=${w.slug}">
      ${badge || ''}
      <div class="thumb"><img loading="lazy" src="${window.imgUrl(w.thumb || w.cover, 800)}" alt="${(w.title || '').replace(/<br>/g, ' ')}"></div>
      <div class="info"><h3>${w.title}</h3><p>${w.studio ? w.studio + ' · ' : ''}${w.meta}</p></div>
    </a>`;
  const fill = (id, list, badgeFn) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = list.map(w => card(w, badgeFn && badgeFn(w))).join('');
  };

  if (page === 'home') {
    fill('grid-projects', D.projects, w => w.shipped ? '<span class="badge">SHIPPED</span>' : (w.badge ? `<span class="badge soft">${w.badge}</span>` : ''));
    fill('grid-personal', D.personal);
    if (!D.personal.length) { const s = document.getElementById('personal'); if (s) s.remove(); }

    // Hero slideshow
    const slides = D.projects.concat(D.personal.slice(0, 1));
    const hero = document.getElementById('hero');
    hero.innerHTML = slides.map((w, i) =>
      `<div class="hero-slide${i ? '' : ' on'}${w.heroFit ? ' fit-h' : ''}${w.heroBottom ? ' pos-b' : ''}" style="background-image:url('${w.heroImg || window.imgUrl(w.cover, 2000)}')${w.heroPos ? ';background-position:' + w.heroPos : ''}"></div>`).join('') +
      `<div class="hero-cap"><h2></h2><p></p><a class="btn" href="#">VIEW PROJECT</a></div>
       <button class="hero-arrow prev" aria-label="Previous">‹</button>
       <button class="hero-arrow next" aria-label="Next">›</button>`;
    const els = hero.querySelectorAll('.hero-slide');
    let i = 0, timer;
    const show = n => {
      els[i].classList.remove('on');
      i = (n + els.length) % els.length;
      els[i].classList.add('on');
      const w = slides[i];
      hero.querySelector('h2').innerHTML = w.title;
      hero.querySelector('p').textContent = (w.studio ? w.studio + ' · ' : '') + w.meta;
      hero.querySelector('.btn').href = 'project.html?p=' + w.slug;
      clearInterval(timer);
      timer = setInterval(() => show(i + 1), 6000);
    };
    hero.querySelector('.prev').onclick = () => show(i - 1);
    hero.querySelector('.next').onclick = () => show(i + 1);
    show(0);
  }

  if (page === 'archive') {
    fill('grid-archive-3d', D.archive.filter(w => w.group === '3d'));
    fill('grid-archive-2d', D.archive.filter(w => w.group === '2d'));
  }

  if (page === 'work') {
    const found = window.findWork(new URLSearchParams(location.search).get('p'));
    const main = document.getElementById('work');
    if (!found) { main.innerHTML = '<div class="work-head"><h1>Not found</h1><p><a class="btn" href="index.html">BACK HOME</a></p></div>'; return; }
    const { work: w, cat } = found;
    const label = { projects: 'Project' + (w.shipped ? ' · Shipped' : (w.badge ? ' · ' + w.badge : '')), personal: 'Personal Work', archive: 'Archive · Student Work' }[cat];
    document.title = `${(w.title || '').replace(/<br>/g, ' ')} — Sooyeon Kim`;
    const tile = id => `<div class="tile"><img loading="lazy" src="${window.imgUrl(id, 1000)}" data-full="${window.imgUrl(id)}" alt="${(w.title || '').replace(/<br>/g, ' ')}"></div>`;
    const gal = (list, cls) => `<div class="gallery ${cls || ''}">${list.map(id =>
      (cls || '').startsWith('grid')
        ? tile(id)
        : `<img loading="lazy" src="${window.imgUrl(id, w.full ? 0 : 1800)}" data-full="${window.imgUrl(id)}" alt="${(w.title || '').replace(/<br>/g, ' ')}">`).join('')}</div>`;
    const vtiles = vs => vs.map(v => `<button class="vtile" data-src="${v.src}" data-poster="${v.poster}" aria-label="Play ${v.title}"><img loading="lazy" src="${window.imgUrl(v.poster, 900)}" alt="${v.title}"><span class="play"></span><span class="vt">${v.title}</span></button>`).join('');
    const vgrid = vs => `<div class="vgrid">${vtiles(vs)}</div>`;
    const slider = (list, vids, wrap) => {
      const alt = (w.title || '').replace(/<br>/g, ' ');
      const items = (vids || []).map(v => ({ v: 1, src: v.src, poster: v.poster, title: v.title })).concat(list.map(id => ({ v: 0, id })));
      const first = items[0];
      const thumbs = items.map((it, k) => it.v
        ? `<button class="th vid${k ? '' : ' on'}" data-src="${it.src}" data-poster="${window.imgUrl(it.poster, 1600)}" aria-label="Play ${it.title}"><img loading="lazy" src="${window.imgUrl(it.poster, 320)}" alt=""><span class="tplay"></span></button>`
        : `<button class="th${k ? '' : ' on'}" data-full="${window.imgUrl(it.id)}" aria-label="Image ${k + 1}"><img loading="lazy" src="${window.imgUrl(it.id, 320)}" alt=""></button>`).join('');
      return `<div class="slider${items.length < 2 ? ' one' : ''}${wrap ? ' wrap' : ''}"><div class="stage">` +
        `<img src="${first.v ? '' : window.imgUrl(first.id)}" alt="${alt}"${first.v ? ' hidden' : ''}>` +
        `<video controls playsinline preload="none"${first.v ? ` poster="${window.imgUrl(first.poster, 1600)}" src="${first.src}"` : ' hidden'}></video>` +
        `<span class="vcap"${first.v ? '' : ' hidden'}>${first.v ? first.title : ''}</span>` +
        `<button class="sl l" aria-label="Previous">‹</button><button class="sl r" aria-label="Next">›</button><span class="count">1 / ${items.length}</span></div>` +
        `<div class="thumbs">${thumbs}</div></div>`;
    };
    const list = cat === 'archive' ? D.archive.filter(x => x.group === w.group) : D[cat];
    const idx = list.indexOf(w);
    const prev = list[(idx - 1 + list.length) % list.length];
    const next = list[(idx + 1) % list.length];
    main.classList.toggle('roomy', !!w.slider);
    main.innerHTML = `
      ${w.banner ? `<div class="banner"><img src="${window.imgUrl(w.banner, 2400)}" alt="${(w.title || '').replace(/<br>/g, ' ')}"></div>` : ''}
      <div class="work-head">
        <div class="crumb">${label}</div>
        <h1>${w.title}</h1>
        <p>${w.studio ? w.studio + ' · ' : ''}${w.meta}</p>${w.summary ? `<p class="summary">${w.summary}</p>` : ''}
      </div>
      ${w.video ? `<div class="video${w.videoNarrow ? ' narrow' : ''}"><iframe src="https://www.youtube-nocookie.com/embed/${w.video}?rel=0" title="${w.title} PV" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe></div>` : ''}
      ${w.embed ? `<div class="video"><iframe src="${w.embed}" title="${w.title} 3D viewer" loading="lazy" scrolling="no" allow="fullscreen" allowfullscreen></iframe></div>` : ''}
      ${w.videos ? (w.sections ? `<h3 class="sub">${w.sections[0].title}</h3>` : '') + (w.slider ? '' : vgrid(w.videos)) : ''}
      ${w.sections ? w.sections.map((s, n) => `${n ? `<h3 class="sub">${s.title}</h3>` : ''}${w.slider ? (() => { const vs = (n === 0 && w.videos ? w.videos : []).concat(s.videos || []); return vs.length + s.images.length < 2 ? gal(s.images, 'single') : slider(s.images, vs, s.wrap); })() : s.row ? `<div class="gallery grid fit row">${vtiles(s.videos || [])}${s.images.map(tile).join('')}</div>` : (s.videos ? vgrid(s.videos) : '') + (n === 0 && !s.fit ? gal(s.images, 'grid' + (s.plain ? ' plain' : '') + (s.cols4 ? ' c4' : '')) : gal(s.images, 'grid fit' + (s.r169 ? ' r169' : '')))}`).join('') : gal(w.images)}
      ${w.bottomVideo ? `<div class="video bottom"><iframe src="https://www.youtube-nocookie.com/embed/${w.bottomVideo}?rel=0" title="${(w.title || '').replace(/<br>/g, ' ')} video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe></div>` : ''}
      ${w.textures ? `<h3 class="sub">Textures</h3>${gal(w.textures, 'tex')}` : ''}
      ${w.extra ? `<h3 class="sub">${w.extraTitle}</h3>${gal(w.extra, 'tex')}` : ''}
      <div class="work-nav">
        <a href="project.html?p=${prev.slug}">‹ ${prev.title.replace(/<br>/g, ' ')}</a>
        <a href="project.html?p=${next.slug}">${next.title.replace(/<br>/g, ' ')} ›</a>
      </div>`;

    // Video player (loads a clip only when its tile is clicked)
    if (main.querySelector('.vtile')) {
      const vb = document.createElement('div');
      vb.className = 'lb vlb';
      vb.innerHTML = '<video controls playsinline preload="none"></video><button class="x" aria-label="Close">×</button>';
      document.body.append(vb);
      const vid = vb.querySelector('video');
      const closeV = () => { vid.pause(); vid.removeAttribute('src'); vid.load(); vb.classList.remove('on'); };
      main.querySelectorAll('.vtile').forEach(b => b.onclick = () => {
        vid.poster = window.imgUrl(b.dataset.poster, 1600);
        vid.src = b.dataset.src;
        vb.classList.add('on');
        vid.play().catch(() => {});
      });
      vb.querySelector('.x').onclick = closeV;
      vb.onclick = e => { if (e.target === vb) closeV(); };
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && vb.classList.contains('on')) closeV(); });
    }

    // Lightbox
    const lb = document.createElement('div');
    lb.className = 'lb';
    lb.innerHTML = '<img alt=""><button class="x" aria-label="Close">×</button><button class="l" aria-label="Previous">‹</button><button class="r" aria-label="Next">›</button>';
    document.body.append(lb);
    let cur = 0, set = [];
    const open = (list, n) => { set = list; cur = (n + set.length) % set.length; lb.querySelector('img').src = set[cur]; lb.classList.add('on'); };
    const imgs = [...main.querySelectorAll('.gallery img')].filter(i => !i.closest('.vtile'));
    const fulls = imgs.map(i => i.dataset.full);
    imgs.forEach((im, n) => im.onclick = () => open(fulls, n));
    lb.querySelector('.x').onclick = () => lb.classList.remove('on');
    lb.querySelector('.l').onclick = e => { e.stopPropagation(); open(set, cur - 1); };
    lb.querySelector('.r').onclick = e => { e.stopPropagation(); open(set, cur + 1); };
    lb.onclick = e => { if (e.target === lb) lb.classList.remove('on'); };
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') lb.classList.remove('on');
      if (e.key === 'ArrowLeft') open(set, cur - 1);
      if (e.key === 'ArrowRight') open(set, cur + 1);
    });

    // Slideshow galleries (images and videos)
    main.querySelectorAll('.slider').forEach(sl => {
      const ths = [...sl.querySelectorAll('.th')];
      const im = sl.querySelector('.stage img');
      const vd = sl.querySelector('.stage video');
      const cap = sl.querySelector('.vcap');
      const ct = sl.querySelector('.count');
      const strip = sl.querySelector('.thumbs');
      const stage = sl.querySelector('.stage');
      stage.classList.toggle('isvid', !!ths[0] && ths[0].classList.contains('vid'));
      const imgThs = ths.filter(t => !t.classList.contains('vid'));
      const imgList = imgThs.map(t => t.dataset.full);
      let i = 0;
      const go = (k, play) => {
        i = (k + ths.length) % ths.length;
        const t = ths[i];
        if (t.classList.contains('vid')) {
          im.hidden = true;
          vd.hidden = false;
          cap.hidden = false;
          cap.textContent = t.getAttribute('aria-label').replace(/^Play /, '');
          if (vd.getAttribute('src') !== t.dataset.src) { vd.pause(); vd.poster = t.dataset.poster; vd.src = t.dataset.src; }
          if (play) vd.play().catch(() => {});
        } else {
          vd.pause();
          vd.hidden = true;
          cap.hidden = true;
          im.hidden = false;
          im.src = t.dataset.full;
          const nx = ths[(i + 1) % ths.length];
          if (nx && nx.dataset.full) { const pre = new Image(); pre.src = nx.dataset.full; }
        }
        stage.classList.toggle('isvid', t.classList.contains('vid'));
        ths.forEach((x, j) => x.classList.toggle('on', j === i));
        ct.textContent = (i + 1) + ' / ' + ths.length;
        strip.scrollTo({ left: t.offsetLeft - strip.clientWidth / 2 + t.clientWidth / 2, behavior: 'smooth' });
      };
      sl.querySelector('.sl.l').onclick = () => go(i - 1, true);
      sl.querySelector('.sl.r').onclick = () => go(i + 1, true);
      vd.addEventListener('click', () => { if (vd.paused) vd.play().catch(() => {}); });
      ths.forEach((t, j) => t.onclick = () => go(j, true));
      im.onclick = () => open(imgList, Math.max(0, imgThs.indexOf(ths[i])));
      let x0 = null;
      im.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
      im.addEventListener('touchend', e => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) go(dx < 0 ? i + 1 : i - 1);
        x0 = null;
      });
    });
  }
})();
