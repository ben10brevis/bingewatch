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
  if (e.target.tagName === 'A') { links.classList.remove('open'); menuBtn.setAttribute('aria-expanded', false); }
});

// Slide-in on scroll
const io = new IntersectionObserver(entries => {
  entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { threshold: 0.25 });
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

// Downloads from downloads.json
const list = document.getElementById('dlList');
const chips = document.getElementById('chips');
let items = [];

function render(group) {
  const shown = group === 'All' ? items : items.filter(i => i.group === group);
  list.innerHTML = '';
  if (!shown.length) { list.innerHTML = '<p class="muted">No downloads in this group yet.</p>'; return; }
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
    p.append(tag, 'Version ' + i.version + (i.size ? ' · ' + i.size : ''));
    info.append(h, p);
    const a = document.createElement('a');
    a.className = 'btn primary';
    a.textContent = i.link ? 'Download' : 'Coming soon';
    if (i.link) { a.href = i.link; a.rel = 'noopener'; a.setAttribute('download', ''); }
    else a.setAttribute('aria-disabled', 'true');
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
  .then(data => { items = data.downloads || []; buildChips(); render('All'); })
  .catch(() => {
    list.innerHTML = '<p class="muted">Could not load downloads.json. Open the site through a web server or GitHub Pages, not by double-clicking the file.</p>';
  });
