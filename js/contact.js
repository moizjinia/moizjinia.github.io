// Set this to your full https:// portfolio address. Leave blank to hide it.
// Only the resume page and its PDF downloads use this link.
const portfolioUrl = 'https://moizjinia.github.io';

// About page only. A bare domain is opened over HTTPS.
const secondPortfolioUrl = 'https://abdulmoizdevs.github.io';

function getPortfolioURL(value) {
  const input = value.trim();
  if (!input) return '';
  const bareDomain = /^(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#]|$)/i.test(input);
  try {
    const url = new URL(bareDomain ? 'https://' + input : input);
    if (['https:', 'http:'].includes(url.protocol) && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    // An unfinished URL must not break the other contacts.
  }
  return '';
}

const resumePortfolio = getPortfolioURL(portfolioUrl);

const secondPortfolioLink = document.querySelector('.second-portfolio');
if (secondPortfolioLink) {
  const url = getPortfolioURL(secondPortfolioUrl);
  if (url) {
    secondPortfolioLink.href = url;
    secondPortfolioLink.querySelector('.portfolio-domain').textContent =
      new URL(url).hostname.replace(/^www\./, '');
    secondPortfolioLink.hidden = false;
  }
}

// Public contact details shared by every page. Use a phone number with country
// code and just the username (or a full profile URL) for each social network.
const contactDetails = {
  email: 'abdulmoizdevs@gmail.com',
  phone: '+92 321 1213577',
  linkedin: 'https://www.linkedin.com/in/abdul-moiz-devs',
  github: 'https://github.com/abdulmoiz051',
  instagram: 'https://www.instagram.com/abdulmoizdevs'
};

const contactIcons = {
  portfolio: '<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.2" ry="9.5"/><path d="M2.5 12h19"/>',
  email: '<rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6 8 6a1.7 1.7 0 0 0 2 0l8-6"/>',
  phone: '<path d="M6 3h2l2 5-2.4 2.3a15.8 15.8 0 0 0 6.1 6.1L16 14l5 2v2a3 3 0 0 1-3.4 3A17.5 17.5 0 0 1 3 6.4 3 3 0 0 1 6 3Z"/>',
  linkedin: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm1.2 7.4v9.7h3V9.4Zm1.5-4.9a1.76 1.76 0 1 0 0 3.52 1.76 1.76 0 1 0 0-3.52Zm3.5 4.9v9.7h3v-4.8c0-1.34.26-2.55 1.93-2.55 1.63 0 1.66 1.52 1.66 2.65v4.7h3v-5.3c0-2.58-.57-4.67-3.64-4.67-1.47 0-2.46.8-2.9 1.56h-.05V9.4Z"/>',
  github: '<path stroke="none" fill="currentColor" d="M12 .95a11.3 11.3 0 0 0-3.57 22c.57.1.77-.25.77-.54l-.01-2.1c-3.14.69-3.8-1.34-3.8-1.34-.51-1.3-1.25-1.65-1.25-1.65-1.03-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1.01 1.73 2.64 1.23 3.28.94.1-.73.4-1.23.72-1.51-2.51-.29-5.15-1.26-5.15-5.59 0-1.23.44-2.24 1.16-3.03-.12-.29-.5-1.44.11-2.99 0 0 .95-.3 3.11 1.16a10.9 10.9 0 0 1 5.66 0c2.16-1.46 3.11-1.16 3.11-1.16.61 1.55.23 2.7.11 2.99.72.79 1.16 1.8 1.16 3.03 0 4.34-2.64 5.3-5.16 5.58.41.35.77 1.04.77 2.1l-.01 3.11c0 .3.2.65.78.54A11.3 11.3 0 0 0 12 .95Z"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4.3"/><circle cx="17.6" cy="6.5" r="1.15" stroke="none" fill="currentColor"/>'
};

function profileURL(base, username) {
  if (!username) return '';
  if (username.startsWith(base)) return username;
  if (username.startsWith(base.replace('www.', ''))) return username;
  return base + encodeURIComponent(username.replace(/^@/, ''));
}

function renderContact(details) {
  const direct = document.querySelector('.contact-direct');
  const profiles = document.querySelector('.contact-profiles');
  const resume = document.querySelector('.resume-contact');
  const { email, phone, linkedin, github, instagram } = details;
  const methods = [
    ['email', 'Email', email, email && 'mailto:' + email],
    ['phone', 'Phone', phone, phone && 'tel:' + phone.replace(/[^+0-9]/g, '')],
    ['linkedin', 'LinkedIn', linkedin, profileURL('https://www.linkedin.com/in/', linkedin)],
    ['github', 'GitHub', github, profileURL('https://github.com/', github)],
    ['instagram', 'Instagram', instagram, profileURL('https://www.instagram.com/', instagram)]
  ];
  const pending = methods.every(([, , , url]) => !url);

  for (const [key, name, value, url] of methods) {
    const social = key !== 'email' && key !== 'phone';
    if (!url && !pending) continue;

    // Blank settings are labels only. Never send visitors to an invented account.
    const row = document.createElement(url ? 'a' : 'span');
    row.className = 'contact-method';
    row.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + contactIcons[key] + '</svg>';
    if (url) row.href = url;
    if (resume && url && key !== 'instagram') {
      const link = row.cloneNode(true);
      link.append(social ? name : value);
      if (social) {
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.setAttribute('aria-label', name + ' profile (opens in a new tab)');
      }
      resume.append(link);
    }
    if (!social) {
      row.append(value || name);
      if (url) row.setAttribute('aria-label', name + ' ' + value);
      direct.append(row);
      continue;
    }

    row.append(name);
    if (url) {
      row.target = '_blank';
      row.rel = 'noopener noreferrer';
      row.setAttribute('aria-label', name + ' profile (opens in a new tab)');
      row.insertAdjacentHTML('beforeend', '<svg class="outbound" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>');
    }
    const item = document.createElement('li');
    item.append(row);
    profiles.append(item);
  }

  if (resume && resumePortfolio) {
    const link = document.createElement('a');
    link.className = 'contact-method portfolio-link';
    link.href = resumePortfolio;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', 'Portfolio (opens in a new tab)');
    link.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + contactIcons.portfolio + '</svg>Portfolio';
    resume.append(link);
  }

  if (pending) {
    const note = document.createElement('p');
    note.className = 'contact-notice';
    note.textContent = 'Contact details coming soon.';
    direct.before(note);
  }
}

renderContact(contactDetails);
