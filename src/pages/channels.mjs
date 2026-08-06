import { sec, table, steps, defs, more, note, code, a, own } from '../html.mjs';
import { channels as mine } from '../my-sources.mjs';
export default [
  sec('what', 'What IPTV really is', `<p>Strip away the mystery and IPTV is two text files. One lists the channels and where each stream lives. The other says what is on and when. Any app that reads both can show live television.</p>
<div class="pair">${code('channels.m3u, the list', `#EXTM3U
#EXTINF:-1 tvg-id="late" tvg-chno="1" group-title="House",Late Show
http://server/live/late.m3u8
#EXTINF:-1 tvg-id="silent" tvg-chno="2" group-title="House",Silent Sundays
http://server/live/silent.m3u8`)}${code('guide.xml, the schedule', `<tv>
  <channel id="late">
    <display-name>Late Show</display-name>
  </channel>
  <programme channel="late"
    start="20261225210000 +0000"
    stop="20261225230000 +0000">
    <title>Nosferatu</title>
  </programme>
</tv>`)}</div>`),
  sec('make', 'Build a station from your own films', `<p>${a('https://tunarr.com', 'Tunarr')} takes the library you already have and plays it as live channels, with a schedule, filler between films and a proper guide. Nobody has to choose what to watch. You just turn it on.</p>` + steps([
    ['Start Tunarr', 'Tick it on the software reel, then open <code>http://your-server-ip:8000</code>.'],
    ['Connect your library', 'Add Jellyfin as a media source and let it read your films.'],
    ['Make a channel', 'Give it a number, a name and a logo. Drag in films, or use time slots: a noir at nine every night, cartoons on Saturday morning.'],
    ['Fill the gaps', 'Add short trailers or title cards as filler, so each film starts on the hour.'],
    ['Plug it into Jellyfin', 'Dashboard, Live TV. Add an HDHomeRun tuner at <code>http://tunarr:8000</code>, then an XMLTV guide at <code>http://tunarr:8000/api/xmltv.xml</code>.'],
  ]) + `
<figure class="guide" aria-label="An example evening on three home-made channels">
<div class="g-row g-time" aria-hidden="true"><span></span><span>20:00</span><span>21:00</span><span>22:00</span><span>23:00</span></div>
<div class="g-row"><b>1 Late Show</b><span style="--s:1;--w:2">The Cabinet of Dr. Caligari</span><span style="--s:3;--w:2">Nosferatu</span></div>
<div class="g-row"><b>2 Slapstick</b><span style="--s:1;--w:1">Sherlock Jr.</span><span style="--s:2;--w:2">The General</span><span style="--s:4;--w:1">Shorts</span></div>
<div class="g-row"><b>3 Big Screen</b><span style="--s:1;--w:3">Metropolis</span><span style="--s:4;--w:1">Sintel</span></div>
<figcaption>Three channels, all from films that are free to use.</figcaption></figure>` + note(`Jellyfin and Tunarr find each other by name because they share one compose file. If you prefer another tool, ${a('https://ersatztv.org', 'ErsatzTV')} does the same job. Its familiar version is now called ErsatzTV Legacy.`)),
  sec('aerial', 'Add real broadcast TV', `<p>Many free channels still arrive through the air, often in better quality than the cable version. A network tuner puts them on your server.</p>` + steps([
    ['See what reaches you', `In the US, check ${a('https://www.rabbitears.info', 'RabbitEars')} or ${a('https://www.antennaweb.org', 'AntennaWeb')} for your address and aim the aerial accordingly.`],
    ['Connect a tuner', `An ${a('https://www.silicondust.com', 'HDHomeRun')} takes the aerial cable on one side and your network on the other. Jellyfin usually finds it by itself.`],
    ['Add a guide', `${a('https://www.schedulesdirect.org', 'Schedules Direct')} sells listings for a small yearly fee, and Jellyfin supports it directly.`],
  ]) + note('In the US, some newer ATSC 3.0 channels are encrypted and won’t play through home tuners. Buy for the standard ATSC 1.0 channels and treat 3.0 as a bonus.')),
  sec('public', 'Free streams that are meant to be free', `<p>Public broadcasters, parliaments, space agencies and local stations publish open streams. ${a('https://github.com/Free-TV/IPTV', 'Free-TV')} and ${a('https://github.com/iptv-org/iptv', 'iptv-org')} collect links to them. Both are run by volunteers, so check a channel is an official stream before you keep it.</p>` + more([
    ['What a cheap “10,000 channels” subscription can cost you', defs([
      ['The streams are stolen', 'Paying for them can break the law where you live, and sellers do go to prison. When one is raided, its customer list can end up with the police.'],
      ['It will vanish', 'These services get blocked or shut down without notice, often during the match you paid for. Don’t expect a refund.'],
      ['They have your card', 'You have given payment details, an address and a password to someone who already breaks the law for a living.'],
      ['Their app is on your network', 'An unofficial player or a “fully loaded” TV box can carry malware, and it sits beside your phones, laptops and server.'],
    ])],
    ['Tidy a messy list', `<p>${a('https://github.com/Dispatcharr/Dispatcharr', 'Dispatcharr')} sits between a playlist and your player. Use it to remove channels, renumber them, match the guide and share one stream between several screens.</p>`],
    ['Make a channel by hand', '<p>To see how it works underneath, this loops one film as a live stream. Any web server can then hand out the folder.</p>' + code('One film, forever', `mkdir -p /srv/live && ffmpeg -re -stream_loop -1 -i "Nosferatu (1922).mkv" \\
  -map 0:v:0 -map 0:a:0? \\
  -c:v libx264 -preset veryfast -b:v 4M -maxrate 4M -bufsize 8M \\
  -g 96 -c:a aac -ac 2 -b:a 160k \\
  -f hls -hls_time 4 -hls_list_size 8 -hls_flags delete_segments \\
  /srv/live/late.m3u8`)],
  ])),
  sec('mine', 'Your own list', `<p>This table is yours. Open <code>src/my-sources.mjs</code>, fill in a name and a link, and save.</p>` + own('Your own list', mine)),
];
