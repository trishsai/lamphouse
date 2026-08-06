import { sec, table, steps, defs, more, note, code, a } from '../html.mjs';
export default [
  sec('private', 'The private way, and the best first choice', `<p>Do not open a port on your router and point it at Jellyfin. Automated scanners will find it the same day.</p><p>${a('https://tailscale.com', 'Tailscale')} joins your devices into a private network that works from anywhere. To your phone, the server looks like it is in the next room. To everyone else it doesn’t exist.</p>` + steps([
    ['Install it on the server', 'Run the two commands below and open the link it prints.'],
    ['Install it on your phone, laptop and TV box', 'Sign in with the same account. There are apps for iPhone, Android, Apple TV and Android TV.'],
    ['Connect', 'In the Jellyfin app, enter the address Tailscale gives you.'],
  ]) + code('On the server', `curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up

# optional: a proper https address, visible only to your devices
sudo tailscale serve --bg 8096`) + note('If Jellyfin refuses the connection, add <code>100.64.0.0/10</code> to the local networks on its Networking page. That is the range Tailscale uses.')),
  sec('domain', 'The public way, with your own address', `<p>Use this when family can’t install another app. You need a domain name and ports 80 and 443 forwarded to the server. Caddy fetches the security certificate and renews it for you.</p>` + code('Caddyfile, beside compose.yaml', `films.example.com {
    encode zstd gzip
    reverse_proxy jellyfin:8096
}`) + `<ul class="ticks"><li>Give every account a long, unique password.</li><li>In Jellyfin, block remote access for the admin account.</li><li>Add Caddy as a known proxy, so Jellyfin sees real addresses and can lock out guessers.</li><li>Update monthly. A public server that is never updated is only a matter of time.</li></ul>`),
  sec('speed', 'Will your connection cope?', `<p>Away from home, the limit is your <strong>upload</strong> speed, which is usually far lower than the download speed you pay for. Jellyfin’s guide suggests at least 20 megabits a second.</p>` + table('Upload speed needed per person', ['Picture', 'Allow per viewer', 'With 20 Mbps up'], [
    ['720p', '4 Mbps', 'About 3 people'], ['1080p', '8 Mbps', '1 person, comfortably'], ['4K, compressed', '25 Mbps', 'Not enough'],
  ]) + `<p>Set a limit under Dashboard, Playback, Streaming. Use about 70% of your upload speed, so watching abroad doesn’t ruin somebody’s video call at home. The last column already allows for that.</p>`),
  sec('screens', 'What to install on each screen', table('Client apps by device', ['Screen', 'Use', 'Worth knowing'], [
    ['Android TV, Google TV, Fire TV', 'Jellyfin for Android TV', 'A good place to start. Plays most formats directly'],
    ['Apple TV, iPhone, iPad', 'Swiftfin or Infuse', 'Swiftfin is free. Infuse costs money and plays nearly anything'],
    ['LG and Samsung TVs', 'Jellyfin app, or a small streaming stick', 'Built-in TV apps age quickly. A stick is often the better experience'],
    ['Computer', 'Jellyfin desktop app', 'Handles more formats than the browser does'],
    ['Kodi box', 'Jellyfin for Kodi', 'Syncs what you have watched both ways'],
  ])),
  sec('keep', 'Keep it alive', `<p>Films can be copied again. Your settings, accounts and watch history can’t. Those live in <code>/srv/config</code>, which is small.</p>` + code('/etc/cron.weekly/backup-server', `#!/bin/sh
cd /srv/config/server || exit 1        # the folder holding compose.yaml
docker compose stop
tar czf "/mnt/backup/config-$(date +%F).tar.gz" /srv/config
docker compose start
find /mnt/backup -name 'config-*.tar.gz' -mtime +60 -delete`) + code('Update everything', `docker compose pull && docker compose up -d
docker image prune -f`) + note('Take a backup before every big update. Moving Jellyfin to version 12 rewrites its database, and a backup is the only way back.')),
];
