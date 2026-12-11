'use strict';

const { escapeHtml, isSafeUrl } = require('../lib/html');
const { formatUptime, formatBuildDate } = require('../lib/format');

// Server-side rendered view. The service builds the full HTML page on each request:
// profile data from profile.json and deployment data from the running build.

const STYLES = `
  :root {
    --bg: #0f1a2b;
    --surface: #152a44;
    --border: #2a3e57;
    --text: #e6edf5;
    --muted: #9aa8b8;
    --accent: #e8692c;
    --ok: #3ccf6e;
    --mono: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
    --sans: system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--text);
    font-family: var(--sans);
    line-height: 1.6;
  }
  main { max-width: 760px; margin: 0 auto; padding: 48px 20px 64px; }
  .eyebrow {
    font-family: var(--mono);
    color: var(--accent);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    font-size: 0.8rem;
    margin: 0 0 8px;
  }
  h1 { font-family: var(--mono); font-size: 2.2rem; line-height: 1.2; margin: 0; }
  .role { color: var(--muted); font-size: 1.15rem; margin: 6px 0 0; }
  .about { margin: 24px 0 0; font-size: 1.05rem; }
  h2 {
    font-family: var(--mono);
    font-size: 0.85rem;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--muted);
    margin: 40px 0 12px;
  }
  .stack { display: flex; flex-wrap: wrap; gap: 8px; padding: 0; margin: 0; list-style: none; }
  .stack li {
    font-family: var(--mono);
    font-size: 0.9rem;
    border: 1px solid var(--border);
    border-radius: 4px;
    padding: 4px 10px;
  }
  .project { border-left: 3px solid var(--accent); padding: 4px 0 4px 16px; margin: 0 0 16px; }
  .project h3 { margin: 0; font-size: 1.05rem; }
  .project p { margin: 4px 0 0; color: var(--muted); }
  a { color: var(--text); text-decoration-color: var(--accent); text-underline-offset: 3px; }
  .links { display: flex; gap: 20px; flex-wrap: wrap; font-family: var(--mono); font-size: 0.9rem; }
  .deploy {
    margin-top: 48px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 24px;
    font-family: var(--mono);
  }
  .deploy-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px 16px;
    border-bottom: 1px solid var(--border);
    padding-bottom: 16px;
    margin-bottom: 8px;
  }
  .deploy-title { font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; }
  .status { color: var(--ok); }
  .status::before { content: "\\25CF"; margin-right: 8px; }
  .deploy dl { margin: 0; }
  .deploy .row { display: flex; justify-content: space-between; gap: 16px; padding: 10px 0; }
  .deploy dt { color: var(--muted); }
  .deploy dd { margin: 0; text-align: right; word-break: break-all; }
  @media (max-width: 520px) {
    h1 { font-size: 1.7rem; }
    .deploy { padding: 16px; }
    .deploy .row { flex-direction: column; gap: 2px; }
    .deploy dd { text-align: left; }
  }
`;

function renderLink(label, url) {
  if (!isSafeUrl(url)) return '';
  return `<a href="${escapeHtml(url)}" rel="noopener">${escapeHtml(label)}</a>`;
}

function renderProject(project) {
  const title = isSafeUrl(project.url)
    ? `<a href="${escapeHtml(project.url)}" rel="noopener">${escapeHtml(project.title)}</a>`
    : escapeHtml(project.title);

  return `
      <article class="project">
        <h3>${title}</h3>
        <p>${escapeHtml(project.description)}</p>
      </article>`;
}

function renderDeployment(deployment) {
  const rows = [
    ['versión', deployment.version],
    ['commit', deployment.commit],
    ['construido', formatBuildDate(deployment.builtAt)],
    ['servidor', `${deployment.hostname} · ${formatUptime(deployment.uptimeSeconds)}`],
  ];

  return `
    <section class="deploy" aria-label="Desplegado por mí">
      <div class="deploy-header">
        <span class="deploy-title">Desplegado por mí</span>
        <span class="status">en línea</span>
      </div>
      <dl>
        ${rows
          .map(
            ([label, value]) =>
              `<div class="row"><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`,
          )
          .join('\n        ')}
      </dl>
    </section>`;
}

function renderPortfolio({ profile, deployment }) {
  const links = [renderLink('GitHub', profile.github), renderLink('LinkedIn', profile.linkedin)]
    .filter(Boolean)
    .join('\n        ');

  const location = profile.location ? ` · ${escapeHtml(profile.location)}` : '';

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(profile.name)} · ${escapeHtml(profile.role)}</title>
  <style>${STYLES}</style>
</head>
<body>
  <main>
    <header>
      <p class="eyebrow">Portafolio</p>
      <h1>${escapeHtml(profile.name)}</h1>
      <p class="role">${escapeHtml(profile.role)}${location}</p>
      <p class="about">${escapeHtml(profile.about)}</p>
    </header>

    <h2>Stack</h2>
    <ul class="stack">
      ${profile.stack.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n      ')}
    </ul>

    ${profile.projects.length > 0 ? `<h2>Proyectos</h2>${profile.projects.map(renderProject).join('')}` : ''}

    ${links ? `<h2>Enlaces</h2>\n      <div class="links">\n        ${links}\n      </div>` : ''}
${renderDeployment(deployment)}
  </main>
</body>
</html>
`;
}

module.exports = { renderPortfolio };
