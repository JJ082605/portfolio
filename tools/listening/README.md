# Listening note updater

Libre.fm blocks GitHub-hosted runners (HTTP 403 via Cloudflare), so the Home
"on repeat" note is refreshed from the owner's PC instead of GitHub Actions.

`portfolio-listening.sh` keeps its own clone in
`~/.local/share/portfolio-listening/repo` (never your working copies), resets it
to `origin/main`, runs `LISTEN_USER=JJ1209 node scripts/update-listening.mjs`,
and if `data/listening.json` changed, commits "Update listening note" and pushes
to `main`. A `flock` lock stops two runs overlapping. It refuses to run (exit 1)
if the data dir or clone is a symlink, or the clone's path, toplevel or `origin`
remote isn't exactly the expected one; a clone git can't read is deleted and
recloned.

The systemd user timer runs it 3 minutes after boot and at 00:00, 06:00, 12:00
and 18:00 (each with up to 5 minutes random delay). `Persistent=true` makes it
run once at the next boot or login if a slot was missed while the PC was off.
A failed run (no network yet, Libre.fm down) is retried every 10 minutes, at
most 4 starts per 50 minutes, then waits for the next slot.

## Install (fish, from the repo root)

```fish
install -Dm755 tools/listening/portfolio-listening.sh ~/.local/bin/portfolio-listening
install -Dm644 -t ~/.config/systemd/user tools/listening/portfolio-listening.service tools/listening/portfolio-listening.timer
systemctl --user daemon-reload
systemctl --user enable --now portfolio-listening.timer
```

Run once by hand: `systemctl --user start portfolio-listening.service`

## Logs and status

```fish
journalctl --user -u portfolio-listening
systemctl --user list-timers portfolio-listening.timer
```

## Uninstall

```fish
systemctl --user disable --now portfolio-listening.timer
rm ~/.local/bin/portfolio-listening ~/.config/systemd/user/portfolio-listening.service ~/.config/systemd/user/portfolio-listening.timer
systemctl --user daemon-reload
rm -r ~/.local/share/portfolio-listening
```
