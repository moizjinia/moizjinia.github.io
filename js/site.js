// The script URL includes the repository directory on GitHub Pages.
const siteRoot = new URL('../', document.currentScript.src);
if (location.protocol !== 'file:' && location.pathname.endsWith('/index.html')) {
  const directory = location.pathname.slice(0, -'index.html'.length);
  history.replaceState(history.state, '', directory + location.search + location.hash);
}

// Read an explicit preference before the first paint. New visitors see the light theme.
const root = document.documentElement;
try {
  if (localStorage.getItem('moiz-theme') === 'dark') root.dataset.theme = 'dark';
} catch {
  // Storage can be unavailable in private browsing.
}

document.addEventListener('DOMContentLoaded', () => {
  const themeButton = document.querySelector('.theme-button');
  const menuButton = document.querySelector('.menu-button');
  const navigation = document.getElementById('navigation');
  const resume = document.querySelector('a[download]');

  // A file browser cannot automatically resolve directory indexes.
  if (location.protocol === 'file:') {
    for (const link of document.querySelectorAll('a[href$="/"]')) {
      if (link.protocol === 'file:') link.href += 'index.html';
    }
  }

  // A direct PDF link is enough unless this is an offline preview or the
  // downloadable copy needs the optional link from the resume header.
  const portfolio = typeof resumePortfolio === 'string' ? resumePortfolio : '';
  if (resume && (location.protocol === 'file:' || portfolio)) {
    const copy = document.createElement('script');
    copy.src = new URL('js/local-resume.js', siteRoot);
    let requested = false;

    function prepareDownload() {
      if (!copy.isConnected) document.head.append(copy);
    }
    function waitForPDF(event) {
      event.preventDefault();
      requested = true;
      prepareDownload();
    }
    copy.onload = copy.onerror = (event) => {
      resume.removeEventListener('click', waitForPDF);
      if (event.type === 'load') {
        resume.download = resume.getAttribute('href').split('/').pop();
        resume.href = resumeDownloadURL(portfolio);
      }
      if (requested) resume.click();
    };
    resume.addEventListener('pointerenter', prepareDownload, { once: true });
    resume.addEventListener('focus', prepareDownload, { once: true });
    resume.addEventListener('click', waitForPDF);
  }

  function updateThemeButton() {
    const dark = root.dataset.theme === 'dark';
    themeButton.setAttribute('aria-pressed', String(dark));
    themeButton.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  }

  themeButton.hidden = false;
  updateThemeButton();
  themeButton.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    updateThemeButton();
    try {
      localStorage.setItem('moiz-theme', root.dataset.theme);
    } catch {
      // The toggle still works on this page.
    }
  });

  function setMenu(open) {
    menuButton.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('is-open', open);
  }

  menuButton.hidden = false;
  navigation.classList.add('collapsible');
  window.matchMedia('(max-width: 720px)').addEventListener('change', () => setMenu(false));
  menuButton.addEventListener('click', () => {
    const open = !navigation.classList.contains('is-open');
    setMenu(open);
    if (open) navigation.querySelector('a').focus();
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
      setMenu(false);
      menuButton.focus();
    }
  });

  function closeOutside(event) {
    if (!navigation.classList.contains('is-open')) return;
    if (!navigation.contains(event.target) && !menuButton.contains(event.target)) {
      setMenu(false);
    }
  }

  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
  navigation.addEventListener('click', () => setMenu(false));
  window.addEventListener('pageshow', () => setMenu(false));
  document.querySelector('[data-year]').textContent = new Date().getFullYear();
});
