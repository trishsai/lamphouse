import { sec, ticks, table, steps, defs, more, note, code, a, esc } from '../html.mjs';
import { films as mine } from '../my-sources.mjs';
const sourceCards = `<ul class="source-grid">${mine.filter(r => r.name && /^https:\/\//.test(r.link)).map(r => {
  const url = esc(r.link).replace(/"/g, '&quot;');
  const name = esc(r.name);
  const host = esc(new URL(r.link).hostname.replace(/^www\./, ''));
  return `<li><a class="source-card" href="${url}" target="_blank" rel="noopener" aria-label="Open ${name} in a new tab"><span class="source-host">${host}</span><span class="source-name">${name}</span><span class="source-note">${esc(r.note)}</span><span class="source-open">Open site <span aria-hidden="true">↗</span></span></a></li>`;
}).join('')}</ul>`;
export default [
  sec('sources', 'Four places to start searching', `<p>Open any of these sites in a new tab. Each card is a direct website link, so you can browse right away without installing anything.</p>${sourceCards}<h3>From a link to your library</h3>` + steps([
    ['Open a site', 'Choose one of the links above. Search for a title and year, then inspect the result page and its file list.'],
    ['Check the source', 'Confirm that the film may be downloaded and shared, and check the listing before opening a torrent file or magnet link in qBittorrent. <a href="#choose">Here is what to check.</a>'],
    ['Prefer searching inside qBittorrent?', 'Use the <a href="#search">Internet Archive plugin</a> for a first test, or follow the <a href="#plugins">plugin installation guide</a> for other sources. A website link alone cannot be installed as a plugin.'],
  ]) + `<h3>Want results inside qBittorrent?</h3><p>That is a separate setup: qBittorrent installs a search plugin file, not a website URL. Start with the <a href="#search">Internet Archive plugin walkthrough</a>, then use the <a href="https://github.com/qbittorrent/search-plugins/wiki/Install-search-plugins" target="_blank" rel="noopener">qBittorrent plugin guide</a> to find and install other plugins. A site being listed here does not mean its plugin currently works.</p>` + note('To change these shortcuts in your own copy of Lamphouse, edit <code>src/my-sources.mjs</code> and redeploy. Third-party sites and plugins can change or disappear.')),
  sec('route', 'From a search to your TV', `<p>This is the whole route for one film, using <em>Nosferatu</em> from the Internet Archive. Do it once from top to bottom, and every film after it goes the same way.</p>` + steps([
    ['Get the server ready', 'Tick qBittorrent on the <a href="/software/#compose">software reel</a> and start it. Then <a href="#tune">set it up once</a>: password, folders and upload limit.'],
    ['Decide about privacy', 'Everyone in a torrent can see your internet address. <a href="#vpn">Read what a VPN does</a> before your first download, not after.'],
    ['Search', 'Add the Archive plugin from <a href="#search">the search section</a>, open the Search tab, and type <em>Nosferatu 1922</em>.'],
    ['Check the result', '<a href="#choose">Read its size, seeds and file list</a>, and open its page to see whether it is free to share. Untick everything except the film and its subtitles.'],
    ['Download it', 'Save to <code>/media/downloads</code>, which is <code>/srv/media/downloads</code> on the server. Wait until qBittorrent says “Seeding”. That means it is complete and checked.'],
    ['Put it on the shelf', 'Run the <code>shelf</code> command below with the file and the proper name. It makes the folder and links the film without using more space.'],
    ['Watch it', 'In Jellyfin, choose “Scan All Libraries”. The poster appears, and it plays on your TV, on your phone and on <a href="/website/">your own website</a>.'],
  ]) + code('Make the shelf command, once', `sudo tee /usr/local/bin/shelf >/dev/null <<'EOF'
#!/bin/bash
# shelf "downloaded file" "Title (Year)"
set -e
[ -f "$1" ] && [ -n "$2" ] || { echo 'Use: shelf "file.mkv" "Title (Year)"'; exit 1; }
to="\${MEDIA:-/srv/media}/films/$2"
mkdir -p "$to"
ln "$1" "$to/$2.\${1##*.}" || cp -n "$1" "$to/$2.\${1##*.}"
echo "On the shelf: $to"
EOF
sudo chmod +x /usr/local/bin/shelf`) + code('Then, for every film', `shelf "/srv/media/downloads/nosferatu_1922.mkv" "Nosferatu (1922)"`)),
  sec('discs', 'Start with the shelf you own', `<p>Discs are still the best-looking source you can buy, and second-hand ones cost very little. You need a Blu‑ray drive in a computer and two programs.</p>` + steps([
    ['Copy the disc', `${a('https://www.makemkv.com', 'MakeMKV')} turns a disc into one MKV file with nothing lost. Pick the longest title and the languages you want.`],
    ['Shrink it, if you like', `${a('https://handbrake.fr', 'HandBrake')} makes that file several times smaller. Start from the preset “H.265 MKV 1080p30” and lower the RF number for better quality.`],
    ['Move it to the server', 'Copy the finished file into <code>/srv/media/films</code>, using the naming below.'],
  ]) + code('The same thing without the window', `HandBrakeCLI -i "raw.mkv" -o "Metropolis (1927).mkv" \\
  --preset "H.265 MKV 1080p30" -q 20 \\
  --all-audio --all-subtitles`) + note('Rules on copying your own discs differ by country, and some forbid breaking the copy protection even for private use. Check yours.')),
  sec('free', 'Where the free, legal films are', `<p>There are thousands of features you may download and keep. Several of these offer torrents directly.</p>` + table('Legal film sources', ['Source', 'What’s there', 'Torrent?'], [
    [a('https://archive.org/details/feature_films', 'Internet Archive'), 'Silent classics, noir, B‑movies, newsreels. Check the rights on each page', 'Yes, on most items'],
    [a('https://www.publicdomaintorrents.info', 'Public Domain Torrents'), 'Old features, sized for different devices', 'Yes, all of it'],
    [a('https://studio.blender.org/films/', 'Blender Studio'), 'Modern animated shorts like Sintel and Big Buck Bunny, some in 4K', 'Some'],
    [a('https://www.loc.gov/free-to-use/public-domain-films-from-the-national-film-registry', 'Library of Congress'), 'Landmark American films, carefully scanned', 'No, direct download'],
    [a('https://commons.wikimedia.org/wiki/Category:Feature_films', 'Wikimedia Commons'), 'Features with clearly stated licences', 'No, direct download'],
    [a('https://webtorrent.io/free-torrents', 'WebTorrent’s free list'), 'Four open short films, ready-made for testing your setup', 'Yes, all of it'],
    [a('https://archive.org/details/silent_films', 'Archive: silent films'), 'More than 3,000 silent films in one collection', 'Yes, on most items'],
    [a('https://archive.org/details/prelinger', 'Archive: Prelinger'), 'Adverts, school films and home movies. Good filler between films', 'Yes, on most items'],
    [a('https://images.nasa.gov', 'NASA'), 'Launches, spacewalks and mission films', 'No, direct download'],
    [a('https://academictorrents.com', 'Academic Torrents'), 'Lectures and research footage', 'Yes, all of it'],
  ]) + `<p>In the United States, films enter the public domain 95 years after release. Everything from 1930 and earlier is already free. On 1 January 2027 the films of 1931 join them, including <em>City Lights</em>, <em>Frankenstein</em> and <em>Dracula</em>. Newer restorations and soundtracks can carry their own rights.</p>` + `<h3>Free to watch, without keeping a copy</h3>` + table('Free legal streaming', ['Service', 'What’s there', 'What you need'], [
    [a('https://www.openculture.com/freemoviesonline', 'Open Culture'), 'A list of thousands of free films on other sites, sorted by type', 'Nothing'],
    [a('https://www.nfb.ca/', 'National Film Board of Canada'), 'Documentaries and award-winning animation', 'Nothing'],
    [a('https://www.filmpreservation.org/preserved-films/screening-room', 'National Film Preservation Foundation'), 'Rescued American films, many thought lost', 'Nothing'],
    [a('https://player.bfi.org.uk/free', 'BFI Player, free section'), 'British shorts, documentaries and some features', 'Some titles play only in the UK'],
    [a('https://www.kanopy.com', 'Kanopy'), 'World cinema, classics and documentaries', 'A library card that includes it'],
    [a('https://www.hoopladigital.com', 'Hoopla'), 'Newer films and television', 'A library card that includes it'],
    [a('https://tubitv.com', 'Tubi'), 'A large, changing range of well-known films', 'Adverts, and a supported country'],
    [a('https://pluto.tv', 'Pluto TV'), 'Films on demand and live channels', 'Adverts, and a supported country'],
  ])),
  sec('torrents', 'Torrents, explained and set up', `
<p>A torrent is a way to download a file in pieces from everyone who already has it. The technology is ordinary and legal. What matters is whether the person sharing the film has the right to. Check that before you start.</p>` + steps([
    ['Run qBittorrent beside Jellyfin', 'Tick it on the software reel. Open port 8080 and sign in with the temporary password printed by <code>docker compose logs qbittorrent</code>.'],
    ['Separate the unfinished', 'Save to <code>/media/downloads</code>, and turn on a folder for incomplete files so Jellyfin never shows half a film.'],
    ['Find a film', 'On an Internet Archive page, choose “Torrent” under download options and add that file to qBittorrent.'],
    ['Give some back', 'Leave it sharing until you have uploaded about as much as you downloaded. That is what keeps old films reachable.'],
  ]) + note('Archive torrents often download from the Archive’s own servers when nobody else is sharing. qBittorrent supports this. If one gets stuck, fetch a fresh torrent file, because the item may have changed.')),
  sec('search', 'Search from inside qBittorrent', `<p>qBittorrent has a search tab, so you can look for a film and start it without opening a website. It learns each site from a small plugin. This one searches the Internet Archive’s film collections, and shows only films up to 1977 that are marked free to share.</p><p><a class="btn" href="/plugin/internetarchive.py" download="internetarchive.py">Download the plugin</a></p>` + steps([
    ['Install Python', 'The desktop app needs Python 3 for search, and offers to install it on Windows.'],
    ['Show the search tab', 'Choose View, then Search Engine.'],
    ['Add the plugin', 'In the Search tab press “Search plugins”, then “Install a new one”, then “Local file”, and pick the file you downloaded.'],
    ['Look for something', 'Try <em>Nosferatu</em> or <em>His Girl Friday</em>. Double-click a result to start it. Sizes cover every version on the page, so untick the ones you don’t need.'],
  ]) + note('A plugin is a Python program that runs on your computer. Install only ones you trust or have read. The seeds column stays empty here because the Archive doesn’t report it. An uploader can still label a film wrongly, so check its page.') + `<h3>Other search plugins</h3><p>The qBittorrent community maintains plugins for additional indexes. The <a href="https://github.com/qbittorrent/search-plugins/wiki/Install-search-plugins" target="_blank" rel="noopener">official installation guide</a> explains how to download a plugin file, open qBittorrent’s Search tab, choose <em>Search plugins…</em>, then <em>Install a new one</em> and select the local file. Plugin support can change. The <a href="#sources">four shortcuts above</a> are website links, so check the community plugin list separately if you want to search one inside qBittorrent.</p>` + note('Search plugins are third-party Python code, so they can be unsafe. The qBittorrent guide warns you to install only plugins from sources you trust and review the script first. A VPN changes who can see your network address; it does not make a download legal or make a malicious file safe. A private tracker also does not guarantee either one.')),
  sec('plugins', 'Plugins, step by step', `<p>Every search plugin is one small Python file, and they all install the same way. Practise with the Internet Archive plugin above, because you know what it should find.</p>` + steps([
    ['Read it first', 'Open the <code>.py</code> file in a text editor. It should be short and readable, and the address after <code>url =</code> should be the site it claims to search.'],
    ['Install it', 'In the Search tab press “Search plugins…” at the bottom right, then “Install a new one”, then “Local file”. qBittorrent tells you whether it worked.'],
    ['Check it is switched on', 'It should be marked as enabled in the same window. Turn off the ones you don’t use, because each one slows every search.'],
    ['Search narrowly', 'Type the title and the year, set the category to Movies, and choose one plugin instead of all of them.'],
    ['Do it in the browser too', 'If qBittorrent runs on your server, its web page has the same Search tab under View. There a “local file” means a file on the server, so copy the plugin into <code>/srv/config/qbittorrent</code> and give its path as <code>/config/internetarchive.py</code>.'],
  ]) + `<h3>What a bad plugin looks like</h3>` + ticks([
    'A long block of random letters and numbers, or the words <code>exec</code>, <code>eval</code> or <code>base64</code>. That is code hiding from you.',
    'Anything that starts other programs, such as <code>subprocess</code> or <code>os.system</code>. A search has no reason to.',
    'A web address that isn’t the site it names.',
  ]) + `<h3>When it doesn’t work</h3>` + more([
    ['There is no Search tab', '<p>Choose View, then Search Engine. If qBittorrent says Python is missing, install Python 3 and restart qBittorrent.</p>'],
    ['The plugin won’t install', '<p>You may have saved the web page instead of the file. Open it in a text editor: it should begin with Python code or a line starting <code>#</code>, not <code>&lt;!doctype html&gt;</code>.</p>'],
    ['It installs, but finds nothing', '<p>Try one common word. If that also finds nothing, the site may be down or may have changed its pages, which breaks the plugin until its author updates it.</p>'],
  ])),
  sec('choose', 'Read a result before you start it', `<p>A search result is only a label that somebody typed. A minute of checking saves most of the trouble.</p>` + table('What each column tells you', ['Column', 'What it means', 'What to look for'], [
    ['Name', 'Title, year, picture size and format, as the uploader wrote it', 'The right year. Remakes share titles'],
    ['Size', 'Everything in the torrent together', 'Roughly 2 to 15 GB for a 1080p film. A few megabytes is not a film'],
    ['Seeds', 'People who hold a complete copy', 'One is enough to finish. More is faster'],
    ['Leeches', 'People still downloading', 'Many leeches and no seeds usually means it will stall'],
  ]) + steps([
    ['Open its page', 'Right-click the result and open the description page. Read who shared it, under what licence, and what others said.'],
    ['Look at the file list', 'When you add the torrent, qBittorrent shows its files before it starts. Keep the video and the subtitles, and untick the rest.'],
    ['Check the endings', 'Films end in <code>.mkv</code>, <code>.mp4</code> or <code>.avi</code>, and subtitles in <code>.srt</code>. Delete anything ending in <code>.exe</code>, <code>.msi</code>, <code>.scr</code>, <code>.bat</code> or <code>.lnk</code>.'],
    ['Let it finish checking', 'qBittorrent compares every piece with the torrent’s own fingerprint. That proves the copy is complete. It doesn’t prove the file is honest.'],
  ])),
  sec('tune', 'Set qBittorrent up once', `<p>These live under Tools, then Options. In the browser version, use the same menu.</p>` + defs([
    ['Password', 'Under Web UI, replace the temporary password straight away. Never open port 8080 to the internet.'],
    ['Folders', 'Under Downloads, save to <code>/media/downloads</code> and keep incomplete torrents in <code>/media/downloads/incomplete</code>.'],
    ['Upload limit', 'Under Speed, set upload to about 80% of what your line can do. With no limit, video calls and browsing suffer first.'],
    ['When to stop sharing', 'Under BitTorrent, stop at a ratio of 1 or more. A ratio of 1 means you gave back exactly what you took.'],
    ['Active downloads', 'Three at a time is plenty. More splits the same speed and makes every film finish later.'],
    ['Port', 'Under Connection it should say 6881, to match the compose file. Forwarding that port on your router helps when few people are sharing.'],
  ])),
  sec('vpn', 'What a VPN does here', `<p>A VPN sends your traffic through another company’s computer. Other people in a torrent see that company’s address and not yours, and your internet provider sees only that you use a VPN. The VPN company can see what your provider used to.</p>` + steps([
    ['Pick one you would trust with it', 'Look for a paid service with published independent audits. Free ones have to earn money from something, and that is often you.'],
    ['Connect it, then restart qBittorrent', 'The network adapter only appears in the next menu while the VPN is on.'],
    ['Tie qBittorrent to it', 'Choose Tools, Options, Advanced, then Network Interface, and pick the VPN’s adapter. Press Apply and restart. If the VPN drops, torrents now stop instead of carrying on without it.'],
    ['Prove it', 'Start a free film from the Internet Archive, then turn the VPN off. The speed should fall to zero.'],
  ]) + note('These steps are for the desktop app. In Docker, qBittorrent can’t see a VPN running on another computer. A VPN protects privacy; it doesn’t change what you are allowed to share.')),
  sec('trackers', 'Private trackers, explained', `<p>A tracker is the address book that introduces the people sharing a file. A public one is open to everybody. A private one has accounts and rules.</p>` + defs([
    ['Getting in', 'Usually by invitation from a member, sometimes by an open sign-up day or an application. Never pay for an invitation. Sellers are often scams, and buying one gets accounts closed.'],
    ['Ratio', 'What you uploaded divided by what you downloaded. Fall below the site’s minimum and you lose the right to download.'],
    ['Seeding time', 'Many also ask you to keep sharing each file for a set number of days. A server that is always on makes this easy.'],
    ['Your personal link', 'Each torrent file carries a key tied to your account. Never share the file or post a screenshot of its tracker address.'],
    ['What it doesn’t give you', 'Members-only is not the same as legal, and it isn’t a safety check either. The same questions about rights and files apply.'],
  ])),
  sec('pirate', 'Torrent safety and rights', `<p>Public torrent indexes can list uploads with different rights and reliability. A listing or search result is not proof that a film is free to share. Check the rights and the source before you download.</p>` + defs([
    ['You are sharing, not only taking', 'A torrent uploads pieces while it downloads. In most countries that counts as handing out copies, which is treated more seriously than watching one.'],
    ['Your address is public', 'Everyone in a torrent can see the internet address of everyone else. Companies hired by studios sit in there and write them down.'],
    ['Letters come first', 'In the US your provider passes on a notice, and repeat notices can end your service. In Germany a law firm writes to you directly, often asking for several hundred euros or more.'],
    ['Then the money', `US courts can award ${a('https://www.law.cornell.edu/uscode/text/17/504', '$750 to $30,000 for each film')}, and up to $150,000 if it was deliberate. Many cases settle for less, but you still pay.`],
    ['Prison is rare, and real', `It is aimed at people who run sites, sell access or share on a large scale. In the UK the ${a('https://www.legislation.gov.uk/ukpga/2017/30/section/32', 'maximum is ten years')}.`],
    ['The files can bite', 'Fake films carry malware, usually as a program or a “codec” you are told to install. A film never needs an installer. Your server also holds your passwords and family photos.'],
    ['A VPN doesn’t make it legal', 'It changes who can see your address. The law, and the risk from the files, stay the same.'],
  ]) + `<p>For a newer film, ${a('https://www.justwatch.com', 'JustWatch')} shows where it is cheapest to stream, rent or buy in your country. ${a('https://www.kanopy.com', 'Kanopy')} is free with many library cards. A used disc often costs less than a month of streaming, and you keep it.</p>` + note('This is general information, not legal advice. Laws differ by country, so check yours.')),
  sec('names', 'Name things so they find themselves', `<p>Jellyfin looks up posters, cast and descriptions from the folder name. The title and the year are enough nearly every time.</p>` + code('/srv/media', `films/
├── Metropolis (1927)/
│   ├── Metropolis (1927).mkv
│   ├── Metropolis (1927).en.srt
│   └── poster.jpg
└── Nosferatu (1922) [imdbid-tt0013442]/
    └── Nosferatu (1922) [imdbid-tt0013442].mkv
shows/
└── One Step Beyond (1959)/
    └── Season 01/
        └── One Step Beyond (1959) S01E01.mkv`) + `<p>If two films share a name, add the ID as with <em>Nosferatu</em> above. It settles the matter for good.</p>`),
  sec('shelve', 'From download to the sofa', `<p>Jellyfin only looks in <code>/srv/media/films</code>. A finished download still needs a clean name there. A hard link gives the file a second name without using any more space, so you can keep sharing the original.</p>` + code('Put a finished film on the shelf', `cd /srv/media
mkdir -p "films/Nosferatu (1922)"
ln "downloads/nosferatu_1922.mkv" "films/Nosferatu (1922)/Nosferatu (1922).mkv"`) + steps([
    ['Tell Jellyfin', 'Open the Dashboard and choose “Scan All Libraries”. It also checks by itself on a schedule.'],
    ['Fix a wrong match', 'Open the film’s menu, choose Identify, and search by title and year.'],
    ['Add subtitles', 'Put an <code>.srt</code> file beside the film with the same name and a language code, as in <code>Nosferatu (1922).en.srt</code>.'],
    ['Tidy up later', 'When you have shared enough, delete the torrent and its files in qBittorrent. The copy on the shelf stays.'],
  ]) + note('A hard link works only when both folders are on the same drive. If you see “Invalid cross-device link”, use <code>cp</code> instead of <code>ln</code>.')),
  sec('formats', 'The formats worth knowing', defs([
    ['MKV and MP4', 'These are boxes, not picture formats. MKV holds any mix of audio and subtitles. MP4 plays in more places.'],
    ['H.264', 'Plays on everything. Files are larger. The safe choice when you have many kinds of screen.'],
    ['H.265 or HEVC', 'About half the size for the same picture. TVs like it, browsers are fussier.'],
    ['AV1', 'Smaller again and free to use, but only recent devices play it well.'],
    ['HDR10 and Dolby Vision', 'Brighter highlights and richer colour, on screens that support them.'],
  ])),
];
