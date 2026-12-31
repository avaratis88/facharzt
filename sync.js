/* Abgleich zwischen Geräten. Der Speicherort ist austauschbar: Ein Adapter braucht nur list(), read(name) und write(name, text, sha, meldung). */
(function (root) {
  'use strict';
  const STAND = 'stand.json', INHALT = 'facharzt-inhalte.txt';
  const b64 = s => { const b = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < b.length; i += 0x8000) o += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(o); };

  function GitHub({ repo, token }) {
    const url = p => `https://api.github.com/repos/${repo}/contents/${p}`;
    const call = async (p, o = {}) => {
      const r = await fetch(url(p), { cache: 'no-store', ...o, headers: { Authorization: 'Bearer ' + token, 'X-GitHub-Api-Version': '2022-11-28', Accept: 'application/vnd.github+json', ...o.headers } });
      if (!r.ok) { const e = new Error('GitHub ' + r.status); e.status = r.status; throw e; }
      return r;
    };
    return {
      async list() { try { const o = {}; for (const f of await (await call('')).json()) o[f.name] = f.sha; return o; } catch (e) { if (e.status === 404) { const r = await fetch(`https://api.github.com/repos/${repo}`, { cache: 'no-store', headers: { Authorization: 'Bearer ' + token } }); if (r.ok) return {}; } throw e; } },
      read: async p => (await call(p, { headers: { Accept: 'application/vnd.github.raw+json' } })).text(),
      write: async (p, text, sha, msg) => (await (await call(p, { method: 'PUT', body: JSON.stringify({ message: msg, content: b64(text), ...(sha ? { sha } : {}) }) })).json()).content.sha
    };
  }

  /* Holt den fernen Stand, führt ihn mit dem lokalen zusammen und schreibt nur bei Unterschieden zurück. */
  async function abgleich(ad, { get, set, inhaltSha, setInhalt }) {
    for (let n = 0; ; n++) {
      const f = await ad.list(); let fern = null, neu = false;
      if (f[INHALT] && f[INHALT] !== inhaltSha()) { await setInhalt(await ad.read(INHALT), f[INHALT]); neu = true; }
      if (f[STAND]) fern = JSON.parse(await ad.read(STAND));
      const z = fern ? Core.merge(get(), fern) : get();
      if (fern) set(z);
      if (fern && Core.stable(z) === Core.stable(Core.merge(fern, Core.leer()))) return { neu };
      try { await ad.write(STAND, JSON.stringify(z), f[STAND], 'Lernstand'); return { neu }; }
      catch (e) { if ((e.status === 409 || e.status === 422) && n < 3) { await new Promise(r => setTimeout(r, 400 * (n + 1))); continue; } throw e; }
    }
  }
  const fehler = e => e.status === 401 ? 'Der Schlüssel ist ungültig oder abgelaufen.' : e.status === 403 ? 'Der Schlüssel darf in dieses Repo nicht schreiben. Er braucht „Contents: Read and write“.' : e.status === 404 ? 'Repo nicht gefunden. Name prüfen, und ob der Schlüssel für dieses Repo gilt.' : e instanceof TypeError ? 'Keine Verbindung. Der Abgleich läuft beim nächsten Öffnen weiter.' : 'Abgleich fehlgeschlagen: ' + e.message;
  root.Sync = { GitHub, abgleich, fehler, STAND, INHALT };
  if (typeof module !== 'undefined') module.exports = root.Sync;
})(typeof window !== 'undefined' ? window : globalThis);
