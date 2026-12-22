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
const GITHUB_RELEASES_API = 'https://api.github.com/repos/ben10brevis/NavPlay/releases?per_page=8';
const GITHUB_LATEST_API = 'https://api.github.com/repos/ben10brevis/NavPlay/releases/latest';
const RELEASE_CACHE_KEY = 'navplay_release_cache_v4';
const FALLBACK_DOWNLOADS = [
  {
    name: 'NavPlay Universal APK (Full)',
    group: 'Full',
    version: 'v1.5.3 (Stable)',
    size: '194.6 MB',
    arch: 'arm64-v8a • armeabi-v7a • x86 • x86_64',
    notes: 'Complete NavPlay Stable build with ColorOS 17 blur/drag physics, automatic source fallback, TV QR linking, Media3 + MPVKit, Audio Sync, Usenet, and a complete addon and plugin ecosystem.',
    link: 'https://github.com/ben10brevis/NavPlay/releases/download/v1.5.3/NavPlay-v1.5.3-universal.apk',
  },
  {
    name: 'NavPlay Lite Universal APK',
    group: 'Lite',
    version: 'v1.5.3 (Stable)',
    size: '44.2 MB',
    arch: 'arm64-v8a • armeabi-v7a',
    notes: 'Lightweight universal APK (~44 MB) for low-end and storage-conscious devices. Keeps Media3 playback, QuickJS plugins, Stremio/CNCVerse addons, downloads, profiles, and a complete addon and plugin ecosystem.',
    link: 'https://github.com/ben10brevis/NavPlay/releases/download/v1.5.3/NavPlay-v1.5.3-lite.apk',
  },
  {
    name: 'NavPlay TV Universal APK (Beta)',
    group: 'TV',
    version: 'v1.5.3 (Beta)',
    size: '204.1 MB',
    arch: 'Fire TV Stick • Android TV',
    notes: 'D-pad optimized TV build with QR code sign-in, Unique Account Code linking, and email login.',
    link: 'https://github.com/ben10brevis/NavPlay/releases/download/v1.5.3/NavPlayTV-v1.5.3-universal.apk',
  },
  {
    name: 'NavPlay Windows Installer (Beta)',
    group: 'Windows',
    version: 'v1.5.3 (Beta)',
    size: '135.5 MB',
    arch: 'Windows 10/11 x64 (.exe)',
    notes: 'Native Compose Desktop installer with VLCJ playback, timeline seeking, multi-language tracks, and low-memory tuning.',
    link: 'https://github.com/ben10brevis/NavPlay/releases/download/v1.5.3/NavPlay-v1.5.3-windows-x64.exe',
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

function applyReleaseMetadataToPage(versionLabel, releaseUrl, fullItem, liteItem, navItem, tvItem, winItem) {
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
  if (navItem && navItem.link) {
    document.querySelectorAll('[data-dl-nav]').forEach(el => { el.href = navItem.link; });
    if (navItem.size) {
      document.querySelectorAll('[data-dl-nav-size]').forEach(el => { el.textContent = '(' + navItem.size + ')'; });
    }
  }
  if (tvItem && tvItem.link) {
    document.querySelectorAll('[data-dl-tv]').forEach(el => { el.href = tvItem.link; });
    if (tvItem.size) {
      document.querySelectorAll('[data-dl-tv-size]').forEach(el => { el.textContent = '(' + tvItem.size + ')'; });
    }
  }
  if (winItem && winItem.link) {
    document.querySelectorAll('[data-dl-win]').forEach(el => { el.href = winItem.link; });
    if (winItem.size) {
      document.querySelectorAll('[data-dl-win-size]').forEach(el => { el.textContent = '(' + winItem.size + ')'; });
    }
  }
  const heroPill = document.querySelector('[data-hero-pill]');
  if (heroPill && versionLabel) {
    heroPill.textContent = `NavPlay ${versionLabel} • Mobile, TV (Beta) & Windows (Beta)`;
  }
}

function mapGithubReleasesToDownloads(releases, primaryLatest) {
  const orderedReleases = [];
  if (primaryLatest && !primaryLatest.draft && Array.isArray(primaryLatest.assets)) {
    orderedReleases.push(primaryLatest);
  }
  for (const r of releases || []) {
    if (!r.draft && Array.isArray(r.assets) && !orderedReleases.some(x => x.id === r.id)) {
      orderedReleases.push(r);
    }
  }
  if (!orderedReleases.length) return null;

  const latest = orderedReleases[0];
  const latestLabel = latest.name || latest.tag_name || 'Latest';
  const byGroup = new Map();

  for (const rel of orderedReleases) {
    const relLabel = rel.name || rel.tag_name || latestLabel;
    for (const asset of rel.assets || []) {
      if (!asset.browser_download_url) continue;
      const nameLower = (asset.name || '').toLowerCase();
      if (!/\.(apk|exe|msi)$/i.test(nameLower)) continue;
      const isTv = nameLower.includes('tv') && nameLower.endsWith('.apk');
      const isNav = !isTv && nameLower.includes('navtune') && nameLower.endsWith('.apk');
      const isLite = !isTv && !isNav && nameLower.includes('lite') && nameLower.endsWith('.apk');
      const isWin = nameLower.endsWith('.exe') || nameLower.endsWith('.msi');

      if (isTv && !byGroup.has('TV')) {
        byGroup.set('TV', {
          name: 'NavPlay TV Universal APK',
          group: 'TV',
          version: relLabel,
          size: formatBytesMb(asset.size),
          arch: 'Fire TV Stick • Android TV',
          notes: 'D-pad optimized TV build with QR sign-in, Unique Account Code linking, and email login.',
          link: asset.browser_download_url,
          _sortOrder: 3,
        });
      } else if (isWin && !byGroup.has('Windows')) {
        byGroup.set('Windows', {
          name: 'NavPlay Windows Installer',
          group: 'Windows',
          version: relLabel,
          size: formatBytesMb(asset.size),
          arch: 'Windows 10/11 x64 (.exe)',
          notes: 'Native Compose Desktop installer with VLCJ playback, timeline seeking, and low-memory tuning.',
          link: asset.browser_download_url,
          _sortOrder: 4,
        });
      } else if (isNav && !byGroup.has('Nav')) {
        byGroup.set('Nav', {
          name: 'Nav (NavPlay + NavTune) APK',
          group: 'Nav',
          version: relLabel,
          size: formatBytesMb(asset.size),
          arch: nameLower.includes('arm64') ? 'arm64-v8a' : 'arm64-v8a • armeabi-v7a',
          notes: 'Unified NavPlay + NavTune music experience in one app (com.nav.app — installs alongside NavPlay).',
          link: asset.browser_download_url,
          _sortOrder: 2,
        });
      } else if (isLite && !byGroup.has('Lite')) {
        byGroup.set('Lite', {
          name: 'NavPlay Lite Universal APK',
          group: 'Lite',
          version: relLabel,
          size: formatBytesMb(asset.size),
          arch: 'arm64-v8a • armeabi-v7a',
          notes: 'Lightweight universal APK for low-end & storage-conscious devices. Keeps Media3 playback, QuickJS plugins, addons, downloads, profiles, and a complete addon and plugin ecosystem.',
          link: asset.browser_download_url,
          _sortOrder: 1,
        });
      } else if (!isTv && !isWin && !isNav && !isLite && !byGroup.has('Full')) {
        byGroup.set('Full', {
          name: 'NavPlay Universal APK (Full)',
          group: 'Full',
          version: relLabel,
          size: formatBytesMb(asset.size),
          arch: 'arm64-v8a • armeabi-v7a • x86 • x86_64',
          notes: 'Complete NavPlay build including Media3 + MPVKit, Audio Sync, Usenet, TorrServer, P2P, QuickJS + CloudStream (.cs3) plugins, and a complete addon and plugin ecosystem.',
          link: asset.browser_download_url,
          _sortOrder: 0,
        });
      }
    }
    if (byGroup.has('Full') && byGroup.has('Lite') && byGroup.has('Nav') && byGroup.has('TV') && byGroup.has('Windows')) {
      break;
    }
  }

  const mapped = Array.from(byGroup.values()).sort((a, b) => a._sortOrder - b._sortOrder);
  if (!mapped.length) return null;
  return { versionLabel: latestLabel, releaseUrl: latest.html_url, downloads: mapped };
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
    a.textContent = i.link ? (i.group === 'Windows' ? 'Download .exe' : (i.group === 'TV' ? 'Download TV APK' : `Download ${i.group} APK`)) : 'Coming soon';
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
  const navItem = items.find(i => i.group === 'Nav');
  const tvItem = items.find(i => i.group === 'TV');
  const winItem = items.find(i => i.group === 'Windows');
  applyReleaseMetadataToPage(versionLabel, releaseUrl, fullItem, liteItem, navItem, tvItem, winItem);
  buildChips();
  render('All');
}

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderMarkdownLite(md) {
  const lines = (md || '').split(/\r?\n/);
  let html = '';
  let inList = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      if (inList) { html += '</ul>'; inList = false; }
      continue;
    }
    const fmt = escapeHtml(line)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/`([^`]+)`/g, '<code>$1</code>');
    if (/^#{1,4}\s+/.test(line)) {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<h4>${fmt.replace(/^#{1,4}\s+/, '')}</h4>`;
    } else if (/^[-*]\s+/.test(line)) {
      if (!inList) { html += '<ul>'; inList = true; }
      html += `<li>${fmt.replace(/^[-*]\s+/, '')}</li>`;
    } else {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<p>${fmt}</p>`;
    }
  }
  if (inList) html += '</ul>';
  return html || '<p class="muted">No release notes provided.</p>';
}

function setupChangelogs(releases) {
  const tabsEl = document.getElementById('changelogTabs');
  const bodyEl = document.getElementById('changelogBody');
  if (!tabsEl || !bodyEl || !releases.length) return;
  const showRelease = (rel, activeBtn) => {
    tabsEl.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-selected', c === activeBtn));
    document.querySelectorAll('[data-release-heading]').forEach(el => {
      el.textContent = `Release Notes — ${rel.name || rel.tag_name}`;
    });
    document.querySelectorAll('[data-release-link]').forEach(el => { el.href = rel.html_url; });
    bodyEl.innerHTML = renderMarkdownLite(rel.body);
  };
  tabsEl.innerHTML = '';
  releases.forEach((rel, idx) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.textContent = rel.tag_name;
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', idx === 0);
    b.addEventListener('click', () => showRelease(rel, b));
    tabsEl.append(b);
    if (idx === 0) showRelease(rel, b);
  });
}

// 1. Load cached release or static downloads.json first for instant display
let loadedFromCache = false;
try {
  const cachedRaw = localStorage.getItem(RELEASE_CACHE_KEY);
  if (cachedRaw) {
    const cached = JSON.parse(cachedRaw);
    if (cached?.downloads?.length) {
      applyItems(cached.downloads, cached.versionLabel || 'v1.5.4', cached.releaseUrl);
      loadedFromCache = true;
    }
  }
} catch (_) {}

if (!loadedFromCache) {
  fetch('downloads.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(data => {
      const next = (data.downloads && data.downloads.length) ? data.downloads : FALLBACK_DOWNLOADS;
      applyItems(next, data.latestVersion || 'v1.5.4', data.releaseUrl);
    })
    .catch(() => {
      applyItems(FALLBACK_DOWNLOADS, 'v1.5.4', 'https://github.com/ben10brevis/NavPlay/releases/latest');
    });
}

// 2. Automated GitHub Releases fetcher — auto-updates Mobile, TV, Windows links & changelogs for every future version
Promise.allSettled([
  fetch(GITHUB_LATEST_API, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-cache' }).then(r => r.ok ? r.json() : null),
  fetch(GITHUB_RELEASES_API, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-cache' }).then(r => r.ok ? r.json() : null),
]).then(([latestRes, listRes]) => {
  const releases = Array.isArray(listRes.value)
    ? listRes.value.filter(r => !r.draft && Array.isArray(r.assets) && r.assets.length)
    : [];
  const latest = (latestRes.value && !latestRes.value.draft && Array.isArray(latestRes.value.assets) && latestRes.value.assets.length)
    ? latestRes.value
    : (releases.find(r => r.assets.some(a => /\.(apk|exe|msi)$/i.test(a.name || ''))) || releases[0]);
  if (releases.length) {
    setupChangelogs(releases);
  } else if (latest) {
    setupChangelogs([latest]);
  }
  const parsed = mapGithubReleasesToDownloads(releases, latest);
  if (!parsed) return;
  applyItems(parsed.downloads, parsed.versionLabel, parsed.releaseUrl);
  try {
    localStorage.setItem(RELEASE_CACHE_KEY, JSON.stringify(parsed));
  } catch (_) {}
  if (syncStatus) {
    syncStatus.textContent = `Auto-synced with GitHub Releases (${parsed.versionLabel})`;
  }
}).catch(() => {
  if (syncStatus) {
    syncStatus.textContent = 'Showing cached release links';
  }
});
