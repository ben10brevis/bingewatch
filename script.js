// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile menu
const menuBtn = document.getElementById('menuBtn');
const links = document.getElementById('links');
menuBtn.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', open);
});
links.addEventListener('click', e => {
  if (e.target.tagName === 'A') {
    links.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', false);
  }
});

// Slide-in on scroll
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      en.target.classList.add('in');
      io.unobserve(en.target);
    }
  });
}, { threshold: 0.18 });
document.querySelectorAll('.slide, .reveal').forEach(el => io.observe(el));

// Highlight current section in nav
const navLinks = [...links.querySelectorAll('a')];
const sections = navLinks.map(a => document.querySelector(a.getAttribute('href')));
const spy = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
    }
  });
}, { rootMargin: '-45% 0px -50% 0px' });
sections.forEach(s => s && spy.observe(s));

// Screenshot Lightbox
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbCaption = document.getElementById('lbCaption');
const lbClose = document.getElementById('lbClose');

document.querySelectorAll('.strip img').forEach(img => {
  img.addEventListener('click', () => {
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = img.alt;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  });
});

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  lbImg.src = '';
}
lbClose.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
});

// Downloads from downloads.json (with static fallback for file:// viewing)
const FALLBACK_DOWNLOADS = [
  {
    name: 'NavPlay Universal APK',
    group: 'Universal',
    version: 'v1.1 (Beta)',
    size: '194.4 MB',
    arch: 'arm64-v8a • armeabi-v7a • x86 • x86_64',
    notes: 'Recommended single APK for all Android phones, tablets, and Android TV devices.',
    link: 'https://github.com/ben10brevis/NavPlay/releases/download/v1.1/NavPlay-v1.1-beta-universal.apk',
  },
];

const list = document.getElementById('dlList');
const chips = document.getElementById('chips');
let items = [];

function render(group) {
  const shown = group === 'All' ? items : items.filter(i => i.group === group);
  list.innerHTML = '';
  if (!shown.length) {
    list.innerHTML = '<p class="muted">No downloads in this group yet.</p>';
    return;
  }
  shown.forEach(i => {
    const row = document.createElement('div');
    row.className = 'glass dl';
    const info = document.createElement('div');
    info.className = 'dl-info';
    const h = document.createElement('h3');
    h.textContent = i.name;
    const p = document.createElement('p');
    const tag = document.createElement('span');
    tag.className = 'tag';
    tag.textContent = i.group;
    p.append(tag, i.version + (i.size ? ' · ' + i.size : '') + (i.arch ? ' · ' + i.arch : ''));
    info.append(h, p);
    if (i.notes) {
      const notes = document.createElement('p');
      notes.className = 'dl-notes';
      notes.textContent = i.notes;
      info.append(notes);
    }
    const a = document.createElement('a');
    a.className = 'btn primary';
    a.textContent = i.link ? 'Download APK' : 'Coming soon';
    if (i.link) {
      a.href = i.link;
      a.rel = 'noopener';
      a.setAttribute('download', '');
    } else {
      a.setAttribute('aria-disabled', 'true');
    }
    row.append(info, a);
    list.append(row);
  });
}

function buildChips() {
  const groups = ['All', ...new Set(items.map(i => i.group))];
  chips.innerHTML = '';
  groups.forEach((g, idx) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.textContent = g;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', idx === 0);
    b.addEventListener('click', () => {
      chips.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-selected', c === b));
      render(g);
    });
    chips.append(b);
  });
}

fetch('downloads.json', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(data => {
    items = (data.downloads && data.downloads.length) ? data.downloads : FALLBACK_DOWNLOADS;
    buildChips();
    render('All');
  })
  .catch(() => {
    items = FALLBACK_DOWNLOADS;
    buildChips();
    render('All');
  });
