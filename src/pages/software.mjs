import { sec, table, steps, more, note, code, copyBtn, a } from '../html.mjs';
export default [
  sec('choose', 'Pick the player at the centre', table('Media servers compared', ['Server', 'Cost', 'In a sentence'], [
    [a('https://jellyfin.org', 'Jellyfin'), 'Free, open source', 'Everything is included, nothing phones home, and you can rebuild the interface. This guide uses it.'],
    [a('https://www.plex.tv', 'Plex'), 'Free at home, paid for watching remotely', 'The most polished apps. Needs an account with the company.'],
    [a('https://emby.media', 'Emby'), 'Hardware conversion needs a paid licence', 'Between the two. Jellyfin began as a copy of it.'],
    [a('https://www.stremio.com', 'Stremio'), 'Free', 'A player with add-ons, not a server. You can write an add-on that serves your own library to it.'],
  ])),
  sec('system', 'Prepare the machine', steps([
    ['Install Debian or Ubuntu Server', 'Write the installer to a USB stick, start the box from it, and tick “SSH server” when asked. After that it needs no screen or keyboard.'],
    ['Give it a fixed address', 'In your router, reserve an IP address for the box. Otherwise your TV loses the server whenever the router restarts.'],
    ['Install Docker', 'Docker runs each program in its own sealed can, so removing one never breaks another.'],
    ['Make the folders', 'One place for films, one for settings. Back up the settings folder and you can rebuild everything else.'],
  ]) + code('On the server', `curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER      # log out and back in after this

sudo mkdir -p /srv/media/{films,shows,downloads} /srv/config
sudo chown -R $USER:$USER /srv/media /srv/config`) + note('On Windows or a Mac, install Jellyfin’s normal app. Its team doesn’t support Docker there, and hardware conversion won’t work through it.')),
  sec('compose', 'Write one file', `
<p>This file describes the whole server. Tick what you want and it rewrites itself.</p>
<div class="compose" data-compose>
  <fieldset class="cans"><legend class="vh">Programs to include</legend>
    <label><input type="checkbox" checked disabled><span>Jellyfin<small>Plays your library</small></span></label>
    <label><input type="checkbox" value="gpu" checked><span>Intel graphics<small>Smooth conversion</small></span></label>
    <label><input type="checkbox" value="tunarr" checked><span>Tunarr<small>Your own TV channels</small></span></label>
    <label><input type="checkbox" value="qbit"><span>qBittorrent<small>For legal torrents</small></span></label>
    <label><input type="checkbox" value="caddy"><span>Caddy<small>Your own web address</small></span></label>
    <label><input type="checkbox" value="homepage"><span>Homepage<small>One page of buttons</small></span></label>
    <label><input type="checkbox" value="kuma"><span>Uptime Kuma<small>Tells you if one stops</small></span></label>
  </fieldset>
  <figure class="code"><figcaption><span>compose.yaml</span><button class="copy" type="button" data-save>Download</button>${copyBtn()}</figcaption><pre tabindex="0" aria-label="compose.yaml"><code data-out></code></pre></figure>
</div>` + code('Start it, from the folder holding compose.yaml', `docker compose up -d
docker compose logs -f jellyfin    # Ctrl+C stops watching, not the server`)),
  sec('first', 'First ten minutes in Jellyfin', steps([
    ['Open it', 'On any device at home, go to <code>http://your-server-ip:8096</code> and create the admin account with a long password.'],
    ['Add your library', 'Choose “Movies” and point it at <code>/media/films</code>. Add “Shows” separately, because mixed folders confuse the matcher.'],
    ['Turn on hardware conversion', 'Dashboard, Playback, Transcoding. Choose Intel QuickSync (QSV), tick the formats your chip decodes, and enable tone mapping.'],
    ['Make an everyday account', 'Create a normal user for watching. Keep the admin account for changes.'],
  ])),
  sec('trouble', 'When it stutters', `<p>Play the film and open Dashboard on another device. Jellyfin shows whether it is playing directly or converting, and why.</p>` + more([
    ['It says “Transcoding” and the processor is maxed out', '<p>Hardware conversion isn’t working. Check that the box can see the chip:</p>' + code('Check the graphics chip', `ls -l /dev/dri                         # should list renderD128
getent group render | cut -d: -f3      # use this number under group_add
docker exec -it jellyfin /usr/lib/jellyfin-ffmpeg/vainfo`)],
    ['It converts only when subtitles are on', '<p>Picture-based subtitles (PGS from Blu‑ray, VOBSUB from DVD) often have to be drawn into the film. Use a text subtitle file (<code>.srt</code>) with the same name as the film.</p>'],
    ['Colours look grey and washed out', '<p>That is HDR shown on a normal screen. Turn on tone mapping in the same Transcoding page.</p>'],
    ['It plays in the app but not in the browser', '<p>Browsers support fewer formats than TV apps, HEVC and surround sound especially. Use the Jellyfin app for the screen you care about.</p>'],
    ['It’s fine by cable and poor on Wi‑Fi', '<p>An untouched 4K disc can peak past 100 megabits a second. Cable the server first, then the TV.</p>'],
  ])),
];
