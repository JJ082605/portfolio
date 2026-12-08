// Writes data/listening.json with the Last.fm user's top 3 artists of the last
// 7 days (Cider scrobbles to Last.fm). Run by .github/workflows/listening.yml.
// Leaves the old file alone when Last.fm errors or returns nothing.
import { writeFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';

const KEY = process.env.LASTFM_API_KEY;
const USER = process.env.LASTFM_USER;
const OUT = 'data/listening.json';
if (!KEY || !USER) { console.error('LASTFM_API_KEY and LASTFM_USER are required'); process.exit(1); }

const url = 'https://ws.audioscrobbler.com/2.0/?method=user.gettopartists&period=7day&limit=3&format=json' +
  '&user=' + encodeURIComponent(USER) + '&api_key=' + encodeURIComponent(KEY);
const res = await fetch(url, { headers: { 'User-Agent': 'portfolio-listening/1.0' } });
const body = await res.json().catch(() => ({}));
if (!res.ok || body.error) { console.error('Last.fm error:', res.status, body.message || ''); process.exit(1); }

const artists = ((body.topartists && body.topartists.artist) || [])
  .map((a) => String(a.name || '').trim()).filter(Boolean).slice(0, 3);
if (!artists.length) { console.log('No plays in the last 7 days; keeping the old file.'); process.exit(0); }

const prev = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {};
if (JSON.stringify(prev.artists) === JSON.stringify(artists)) { console.log('Unchanged:', artists.join(', ')); process.exit(0); }
mkdirSync('data', { recursive: true });
writeFileSync(OUT, JSON.stringify({ period: '7day', artists, updated: new Date().toISOString() }, null, 2) + '\n');
console.log('Updated:', artists.join(', '));
