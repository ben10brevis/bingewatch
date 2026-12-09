// Vercel Web Analytics
import { inject } from '@vercel/analytics';
inject();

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

// NavPlay-style smooth cursor navigating light + per-card spotlight sheen
const pointerGlow = document.getElementById('pointerGlow');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (pointerGlow && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
  let targetX = window.innerWidth * 0.5;
  let targetY = window.innerHeight * 0.3;
  let currentX = targetX;
  let currentY = targetY;
  let rafId = null;

  const tick = () => {
    currentX += (targetX - currentX) * 0.14;
    currentY += (targetY - currentY) * 0.14;
    pointerGlow.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;
    if (Math.abs(targetX - currentX) > 0.3 || Math.abs(targetY - currentY) > 0.3) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };

  window.addEventListener('pointermove', e => {
    targetX = e.clientX;
    targetY = e.clientY;
    pointerGlow.classList.add('active');
    if (!rafId) rafId = requestAnimationFrame(tick);
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    pointerGlow.classList.remove('active');
  });

  document.querySelectorAll('.glass').forEach(card => {
    card.addEventListener('pointermove', e => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    }, { passive: true });
  });
}

// Scroll progress bar
const scrollProgress = document.getElementById('scrollProgress');
if (scrollProgress) {
  const updateProgress = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    scrollProgress.style.width = `${pct.toFixed(2)}%`;
  };
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
}

// Slide-in on scroll
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) {
      en.target.classList.add('in');
      io.unobserve(en.target);
    }
  });
}, { threshold: 0.16 });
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

// Screenshot Lightbox with Next / Prev
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbCaption = document.getElementById('lbCaption');
const lbClose = document.getElementById('lbClose');
const lbPrev = document.getElementById('lbPrev');
const lbNext = document.getElementById('lbNext');
const galleryImgs = [...document.querySelectorAll('.strip img, .tip-media img')];
let currentIdx = 0;

function showSlide(idx) {
  if (!galleryImgs.length) return;
  currentIdx = (idx + galleryImgs.length) % galleryImgs.length;
  const img = galleryImgs[currentIdx];
  lbImg.src = img.src;
  lbImg.alt = img.alt;
  lbCaption.textContent = `${img.alt} (${currentIdx + 1} / ${galleryImgs.length})`;
  lightbox.classList.add('open');
  lightbox.setAttribute('aria-hidden', 'false');
}

galleryImgs.forEach((img, idx) => {
  img.addEventListener('click', () => showSlide(idx));
});

function closeLightbox() {
  lightbox.classList.remove('open');
  lightbox.setAttribute('aria-hidden', 'true');
  lbImg.src = '';
}
lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', () => showSlide(currentIdx - 1));
lbNext.addEventListener('click', () => showSlide(currentIdx + 1));
lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') showSlide(currentIdx - 1);
  if (e.key === 'ArrowRight') showSlide(currentIdx + 1);
});

// Downloads from GitHub Releases API (with downloads.json & static fallback)
const GITHUB_RELEASES_API = 'https://api.github.com/repos/ben10brevis/NavPlay/releases?per_page=5';
const FALLBACK_DOWNLOADS = [
  {
    name: 'NavPlay Universal APK (Full)',
    group: 'Full',
    version: 'v1.2 (Beta)',
    size: '194.4 MB',
    arch: 'arm64-v8a • armeabi-v7a • x86 • x86_64',
    notes: 'Complete NavPlay build including Media3 + MPVKit, Audio Sync, Usenet, TorrServer, P2P, QuickJS plugins, and all 4 OTT themes.',
    link: 'https://github.com/ben10brevis/NavPlay/releases/download/v1.2/NavPlay-v1.2-beta-universal.apk',
  },
  {
    name: 'NavPlay Lite Universal APK',
    group: 'Lite',
    version: 'v1.2 (Beta)',
    size: '44.0 MB',
    arch: 'arm64-v8a • armeabi-v7a',
    notes: 'Lightweight universal APK (~44 MB) for low-end and storage-conscious devices. Keeps Media3 playback, QuickJS plugins, Stremio/CNCVerse addons, in-app downloads, profiles, and all 4 OTT themes.',
    link: 'https://github.com/ben10brevis/NavPlay/releases/download/v1.2/NavPlay-Lite-v1.2-beta-universal.apk',
  },
];

const list = document.getElementById('dlList');
const chips = document.getElementById('chips');
const syncStatus = document.getElementById('releaseSyncStatus');
let items = [];

function formatBytesMb(bytes) {
  if (!bytes || typeof bytes !== 'number') return '';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function applyReleaseMetadataToPage(versionLabel, releaseUrl, fullItem, liteItem) {
  if (versionLabel) {
    document.querySelectorAll('[data-release-badge]').forEach(el => { el.textContent = versionLabel; });
    document.querySelectorAll('[data-release-tag]').forEach(el => { el.textContent = 'Latest Release • ' + versionLabel; });
    document.querySelectorAll('[data-release-heading]').forEach(el => { el.textContent = 'Release Notes — ' + versionLabel; });
  }
  if (releaseUrl) {
    document.querySelectorAll('[data-release-link]').forEach(el => { el.href = releaseUrl; });
  }
  if (fullItem && fullItem.link) {
    document.querySelectorAll('[data-dl-full]').forEach(el => { el.href = fullItem.link; });
    if (fullItem.size) {
      document.querySelectorAll('[data-dl-full-size]').forEach(el => { el.textContent = '(' + fullItem.size + ')'; });
    }
  }
  if (liteItem && liteItem.link) {
    document.querySelectorAll('[data-dl-lite]').forEach(el => { el.href = liteItem.link; });
    if (liteItem.size) {
      document.querySelectorAll('[data-dl-lite-size]').forEach(el => { el.textContent = '(' + liteItem.size + ')'; });
    }
  }
  const heroPill = document.querySelector('[data-hero-pill]');
  if (heroPill && versionLabel) {
    const fullSz = fullItem?.size || '194.4 MB';
    const liteSz = liteItem?.size || '44.0 MB';
    heroPill.textContent = `NavPlay ${versionLabel} • Full (${fullSz}) & Lite (${liteSz})`;
  }
}

function mapGithubReleaseToDownloads(release) {
  const apkAssets = (release.assets || []).filter(a => /\.apk$/i.test(a.name || '') && a.browser_download_url);
  if (!apkAssets.length) return null;
  const tagLabel = release.name || release.tag_name || 'Latest';
  const mapped = apkAssets.map(asset => {
    const isLite = /lite/i.test(asset.name);
    return {
      name: isLite ? 'NavPlay Lite Universal APK' : 'NavPlay Universal APK (Full)',
      group: isLite ? 'Lite' : 'Full',
      version: tagLabel,
      size: formatBytesMb(asset.size),
      arch: isLite ? 'arm64-v8a • armeabi-v7a' : 'arm64-v8a • armeabi-v7a • x86 • x86_64',
      notes: isLite
        ? 'Lightweight universal APK for low-end & storage-conscious devices. Keeps Media3 playback, QuickJS plugins, addons, downloads, profiles, and all 4 OTT themes.'
        : 'Complete NavPlay build including Media3 + MPVKit, Audio Sync, Usenet, TorrServer, P2P, QuickJS plugins, and all 4 OTT themes.',
      link: asset.browser_download_url,
      _sortOrder: isLite ? 1 : 0,
    };
  }).sort((a, b) => a._sortOrder - b._sortOrder);
  return { versionLabel: tagLabel, releaseUrl: release.html_url, downloads: mapped };
}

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
    a.textContent = i.link ? `Download ${i.group} APK` : 'Coming soon';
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

function applyItems(nextItems, versionLabel, releaseUrl) {
  items = nextItems;
  const fullItem = items.find(i => i.group === 'Full') || items[0];
  const liteItem = items.find(i => i.group === 'Lite');
  applyReleaseMetadataToPage(versionLabel, releaseUrl, fullItem, liteItem);
  buildChips();
  render('All');
}

// 1. Load static/local downloads.json first for instant display
fetch('downloads.json', { cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(data => {
    const next = (data.downloads && data.downloads.length) ? data.downloads : FALLBACK_DOWNLOADS;
    applyItems(next, data.latestVersion || 'v1.2 (Beta)', data.releaseUrl);
  })
  .catch(() => {
    applyItems(FALLBACK_DOWNLOADS, 'v1.2 (Beta)', 'https://github.com/ben10brevis/NavPlay/releases/tag/v1.2');
  });

// 2. Automated GitHub Releases fetcher — auto-updates Full & Lite links to the newest release
fetch(GITHUB_RELEASES_API, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-cache' })
  .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
  .then(releases => {
    if (!Array.isArray(releases)) return;
    const latest = releases.find(r => !r.draft && Array.isArray(r.assets) && r.assets.some(a => /\.apk$/i.test(a.name || '')));
    if (!latest) return;
    const parsed = mapGithubReleaseToDownloads(latest);
    if (!parsed) return;
    applyItems(parsed.downloads, parsed.versionLabel, parsed.releaseUrl);
    if (syncStatus) {
      syncStatus.textContent = `Auto-synced with GitHub Releases (${parsed.versionLabel})`;
    }
  })
  .catch(() => {
    if (syncStatus) {
      syncStatus.textContent = 'Showing cached release links (v1.2 Beta)';
    }
  });
