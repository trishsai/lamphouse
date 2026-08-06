import { sec, table, steps, defs, more, note, code, ticks, a } from '../html.mjs';
const go = (p, t) => `<a href="${p}">${t}</a>`;
export default [
  sec('order', 'Do it in this order', `<p>Each step works before you begin the next, so when something breaks you know which part did it. Don’t skip the check.</p>` + table('The build, step by step', ['Step', 'What you do', 'It works when'], [
    ['1. The box', `${go('/box/', 'Choose the machine')}, connect it by cable, install Debian or Ubuntu Server`, 'You can sign in to it over SSH from another computer'],
    ['2. The folders', `${go('/software/#system', 'Install Docker and make the folders')}`, '<code>docker run --rm hello-world</code> prints a greeting'],
    ['3. The player', `${go('/software/#compose', 'Write compose.yaml')} with only Jellyfin ticked, and start it`, 'You see the setup page on port 8096'],
    ['4. One film', `${go('/films/#free', 'Get one free film')}, ${go('/films/#names', 'name it properly')}, scan the library`, 'It appears with its poster and plays on your TV'],
    ['5. Smooth playback', `${go('/software/#first', 'Turn on hardware conversion')}`, 'A film set to 480p plays without filling the processor'],
    ['6. The rest of the shelf', `${go('/films/#discs', 'Copy your discs')} and add downloads`, 'New films appear within a few minutes'],
    ['7. A backup', `${go('/away/#keep', 'Set up the weekly backup')} and restore it once`, 'You have opened the backup and seen the files'],
    ['8. Away from home', `${go('/away/#private', 'Install Tailscale')}`, 'A film plays on your phone with Wi‑Fi off'],
    ['9. Live channels', `${go('/channels/#make', 'Add Tunarr')}`, 'Your guide shows tonight’s films'],
    ['10. Your own site', `${go('/website/', 'Deploy the starter')} and make it yours`, 'You start a film from your own address'],
  ])),
  sec('decide', 'Five decisions to make first', defs([
    ['Who is it for?', 'Just you, your home, or family elsewhere. Family elsewhere means you need good upload speed and easy apps.'],
    ['How many films?', `Use the ${go('/box/#space', 'space slider')}. Buy for two years from now, not for today.`],
    ['What are your screens?', 'List them, with the year of each TV. New ones play almost anything untouched. Old ones need the server to convert.'],
    ['Quality or space?', '1080p compressed looks good on most TVs. Keep untouched 4K for the few films you love.'],
    ['Who fixes it?', 'You do. If nobody else at home knows the password, write it down and put it somewhere safe.'],
  ])),
  sec('map', 'What runs where', `<p>Every program answers on a number called a port. Put this next to the router.</p>` + table('Ports on your server', ['Program', 'Address at home', 'Open it to the internet?'], [
    ['Jellyfin', '<code>http://your-server-ip:8096</code>', 'Never directly. Use Tailscale or Caddy'],
    ['Tunarr', '<code>http://your-server-ip:8000</code>', 'No'],
    ['qBittorrent’s page', '<code>http://your-server-ip:8080</code>', 'No'],
    ['qBittorrent’s sharing', 'Port 6881', 'Optional. It speeds up rare torrents'],
    ['Homepage', '<code>http://your-server-ip:3000</code>', 'No'],
    ['Uptime Kuma', '<code>http://your-server-ip:3001</code>', 'No'],
    ['Caddy', 'Ports 80 and 443', 'Yes, if you use your own domain. Only these two'],
  ]) + code('How the folders fit together', `/srv/
├── config/              back this up
│   ├── server/          compose.yaml and Caddyfile
│   ├── jellyfin/        accounts, history, posters
│   ├── tunarr/
│   └── qbittorrent/
├── media/
│   ├── films/           Jellyfin reads this
│   ├── shows/           and this
│   └── downloads/       and never this
└── site/                your website, if you host it yourself`)),
  sec('extras', 'Two helpers worth adding', `<p>Both are now on the list on the ${go('/software/#compose', 'software reel')}. Tick them and the file rewrites itself.</p>` + defs([
    [a('https://gethomepage.dev', 'Homepage'), 'One page with a button for every program on the server, so nobody has to remember port numbers. Change the address in <code>HOMEPAGE_ALLOWED_HOSTS</code> to your server’s, or it refuses to open.'],
    [a('https://github.com/louislam/uptime-kuma', 'Uptime Kuma'), 'Checks each program every minute and messages you when one stops. Add one check for each address in the table above.'],
  ]) + code('services.yaml, in /srv/config/homepage', `- Watch:
    - Jellyfin:
        href: http://192.168.1.20:8096
        icon: jellyfin.png
    - Tunarr:
        href: http://192.168.1.20:8000
        icon: tunarr.png
- Look after:
    - qBittorrent:
        href: http://192.168.1.20:8080
        icon: qbittorrent.png
    - Uptime Kuma:
        href: http://192.168.1.20:3001
        icon: uptime-kuma.png`)),
  sec('people', 'Accounts for everyone', steps([
    ['One account each', 'Dashboard, Users. Everyone gets their own history and their own place in each film.'],
    ['Children’s accounts', 'Under Parental Control, set the highest rating they may watch and block films with no rating.'],
    ['Easy sign-in on a TV', 'Choose Quick Connect on the TV and it shows a six-character code. On a phone that is already signed in, open Settings, Quick Connect, and type the code.'],
    ['Limit what each can do', 'Turn off “Allow media deletion” for everybody but you. If the box is small, turn off video conversion for people who don’t need it.'],
  ])),
  sec('safe', 'Lock the doors', `<p>A home server gets attacked by programs that try every address, not by somebody who picked you. These stop nearly all of them.</p>` + ticks([
    'Only ports 80 and 443 are forwarded on the router, or none at all with Tailscale.',
    'You sign in to the server with an SSH key, and password sign-in is off.',
    'Security updates install themselves.',
    'Every password is long, different and kept in a password manager.',
    'The backup is on another device, and one copy is outside the house.',
  ]) + code('Automatic updates and key-only sign-in', `sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades

# From your own computer first, and test that it works:
ssh-copy-id you@192.168.1.20

# Then on the server:
echo "PasswordAuthentication no" | sudo tee /etc/ssh/sshd_config.d/10-keys-only.conf
sudo systemctl reload ssh`) + note('Keep one window signed in while you change SSH, and open a second to test. If the test fails, you can still undo it from the first.')),
  sec('care', 'Looking after it', table('A small routine', ['When', 'Do this'], [
    ['Each week', 'Nothing. The backup runs by itself'],
    ['Each month', 'Take a backup, update the programs, play one film'],
    ['Every three months', 'Check drive health and free space. Aim to keep 10% of each drive empty'],
    ['Once a year', 'Restore the backup to a spare folder to prove it works. Blow out the dust'],
  ]) + code('A quick health check', `df -h /srv/media                 # space left
docker compose ps                # everything should say "Up"
docker stats --no-stream         # who is using memory
sudo apt install -y smartmontools
sudo smartctl -H /dev/sda        # should say PASSED`)),
  sec('stuck', 'Stuck? Start here', `<p>Work down the list. The first “no” is the problem.</p>` + steps([
    ['Is the box on, and can you reach it?', '<code>ping 192.168.1.20</code>. If not, check the cable and the router’s list of devices.'],
    ['Is the program running?', '<code>docker compose ps</code>. If it keeps restarting, read <code>docker compose logs --tail 50 jellyfin</code>. The reason is usually in the last few lines.'],
    ['Does it open at home by number?', 'Try <code>http://192.168.1.20:8096</code>. If that works, the fault is in Tailscale, Caddy or your site.'],
    ['Can it read the files?', '<code>docker exec jellyfin ls /media/films</code>. An empty list means a wrong path. “Permission denied” means the wrong owner.'],
    ['Did something just change?', 'Undo the last thing you did. It is nearly always that.'],
  ]) + more([
    ['A film is missing from the library', `<p>Check that it sits in its own folder with the year in brackets, then scan again. ${go('/films/#names', 'The naming rules')} fix most of these.</p>`],
    ['“Permission denied” everywhere', '<p>The files belong to another user. This gives them back to yours:</p>' + code('Take ownership', `id                                   # your two numbers, usually 1000
sudo chown -R $USER:$USER /srv/media /srv/config`)],
    ['The drive is full', '<p>See what is using it. Finished downloads you no longer share are the usual answer.</p>' + code('What is big', `du -h --max-depth=2 /srv/media | sort -h | tail -15`)],
    ['It worked yesterday, and an update broke it', '<p>Stop everything, restore the backup from before the update, and set the older version number in <code>compose.yaml</code> in place of <code>latest</code>.</p>'],
  ])),
  sec('words', 'Words you will meet', defs([
    ['Bitrate', 'How much data each second of film uses. Higher looks better and needs a faster connection.'],
    ['Codec', 'The method used to shrink the picture, such as H.264, HEVC or AV1.'],
    ['Container', 'The file that holds picture, sound and subtitles together. MKV and MP4 are containers. In Docker, it means a sealed program.'],
    ['Direct play', 'The film is sent as it is. This is what you want.'],
    ['DNS', 'The phone book that turns a name like <code>example.com</code> into an address.'],
    ['Port', 'A numbered door on a computer. Each program listens at its own.'],
    ['Remux', 'Moving a film to another container without touching the picture. Quick, and nothing is lost.'],
    ['Reverse proxy', 'A program such as Caddy that answers for your domain and passes visitors to the right place inside.'],
    ['Transcode', 'Converting the film while you watch. Hard work, and the usual cause of stutter.'],
  ])),
];
