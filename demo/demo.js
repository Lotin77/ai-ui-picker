/* Runs the picker without its server, for the online demo: rounds come from data.json, picks stay in this browser. */
(() => {
  'use strict';
  const KEY = 'ai-ui-picker:demo:' + location.pathname;
  const realFetch = window.fetch.bind(window);
  const data = realFetch('data.json').then((r) => r.json());
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || { picks: {} };
    } catch {
      return { picks: {} };
    }
  };
  const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

  function summary({ project, rounds, brand }) {
    const { picks } = read();
    const lines = [`# Design picks — ${project.name}`, ''];
    for (const r of rounds) {
      const pick = picks[r.id];
      const refs = pick && (r.options.find((o) => o.id === pick.option)?.inspiredBy || []).map((x) => x.ref || x.url);
      lines.push(!pick
        ? `- **${r.title}** (\`${r.id}\`): _not picked yet_`
        : `- **${r.title}** (\`${r.id}\`): **${pick.option} — ${pick.name}**${refs.length ? ` · from ${refs.join(', ')}` : ''}${pick.note ? `\n  - note: ${pick.note}` : ''}`);
    }
    return [...lines, '', `_Designed with [AI UI Picker](${brand.repo}), made by [${brand.team}](${brand.url})._`].join('\n');
  }

  window.fetch = async (url, init) => {
    if (typeof url !== 'string' || !url.startsWith('/api/')) return realFetch(url, init);
    const d = await data;
    if (url === '/api/brand') return json(d.brand);
    if (url === '/api/state') return json({ project: d.project, rounds: d.rounds, choices: read(), problems: [] });
    if (url === '/api/summary') return new Response(summary(d));
    if (url === '/api/choice') {
      const { round, option, note } = JSON.parse(init.body);
      const choices = read();
      const opt = d.rounds.find((r) => r.id === round)?.options.find((o) => o.id === option);
      if (opt) choices.picks[round] = { option, name: opt.name, note: note || '', at: new Date().toISOString() };
      else delete choices.picks[round];
      localStorage.setItem(KEY, JSON.stringify(choices));
      return json(choices);
    }
    return json({ error: 'not found' }, 404);
  };
  // The start page and the other examples open in the language you are reading now.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('.demo-strip nav a, .demo-strip .home');
    if (a) a.search = '?lang=' + document.documentElement.lang;
  });
  // Nothing changes on disk here, so there is nothing to live-reload.
  window.EventSource = class {};
})();
