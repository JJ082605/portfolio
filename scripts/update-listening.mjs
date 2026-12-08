// Writes data/listening.json with the Libre.fm user's top 3 artists of the last
// 7 days (Cider scrobbles to Libre.fm; its API is Last.fm-compatible and needs
// no key). Run daily-ish by a systemd user timer on the owner's PC (tools/listening/).
// Any upstream failure exits 1 without touching the file. Logs carry only
// fixed messages, status codes and counts (never bodies, URLs or names).
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';

const STALE_MS = 6 * 864e5; // rewrite at least this often so `updated` stays fresh

const isObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

// Returns the artist list, or null if the body is not a valid top-artists chart.
export function parseTopArtists(body) {
  if (!body || typeof body !== 'object' || body.error !== undefined) return null;
  const top = body.topartists;
  if (!isObject(top)) return null;
  // Libre.fm omits `artist` for an empty chart and sends one object (not an
  // array) when there is a single artist.
  const raw = top.artist;
  const list = raw === undefined ? [] : Array.isArray(raw) ? raw : isObject(raw) ? [raw] : null;
  if (!list) return null;
  const names = [];
  for (const a of list) {
    const name = a && typeof a.name === 'string' ? a.name.trim() : '';
    if (!name) return null;
    names.push(name);
  }
  return names.slice(0, 3);
}

// Decides whether to write. prevRaw is the existing file's text (null if none).
export function shouldWrite(prevRaw, artists, now) {
  let prev;
  try { prev = JSON.parse(prevRaw); } catch { return true; } // missing or corrupt
  if (!prev || typeof prev !== 'object') return true;
  if (JSON.stringify(prev.artists) !== JSON.stringify(artists)) return true;
  const t = typeof prev.updated === 'string' ? Date.parse(prev.updated) : NaN;
  return !(now - t < STALE_MS); // NaN (missing/unparseable) -> stale
}

// Returns an exit code. fetchImpl and log are injectable for tests.
export async function run({ env, out, fetchImpl = fetch, log = console, now = Date.now() }) {
  const user = env.LISTEN_USER;
  if (!user) { log.log('::warning::LISTEN_USER variable is not set; skipping'); return 0; }

  const url = 'https://libre.fm/2.0/?method=user.gettopartists&user=' + encodeURIComponent(user) +
    '&period=7day&limit=3&format=json';
  let res;
  try {
    res = await fetchImpl(url, { headers: { 'User-Agent': 'portfolio-listening/1.0' }, signal: AbortSignal.timeout(20000) });
  } catch {
    log.error('Libre.fm request failed (network error or timeout)'); return 1;
  }
  if (!res.ok) { log.error('Libre.fm returned HTTP ' + res.status); return 1; }
  let body;
  try { body = await res.json(); } catch { log.error('Libre.fm returned invalid JSON'); return 1; }
  const artists = parseTopArtists(body);
  if (!artists) { log.error('Libre.fm response was an error or had an unexpected shape'); return 1; }

  let prevRaw = null;
  try { prevRaw = readFileSync(out, 'utf8'); } catch { /* none yet */ }
  if (!shouldWrite(prevRaw, artists, now)) { log.log('Unchanged and fresh (' + artists.length + ' artists); not writing'); return 0; }
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify({ period: '7day', artists, updated: new Date(now).toISOString() }, null, 2) + '\n');
  log.log('Wrote ' + artists.length + ' artists');
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  process.exitCode = await run({ env: process.env, out: 'data/listening.json' });
}
