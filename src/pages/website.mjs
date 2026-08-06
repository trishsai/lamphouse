import fs from 'node:fs';
import { sec, table, steps, defs, more, note, code, copyBtn, ticks, esc, a } from '../html.mjs';
const starter = fs.readFileSync(new URL('../../static/starter/index.html', import.meta.url), 'utf8');
export default [
  sec('parts', 'Two halves, kept apart', `<p>Your website is only the front of the cinema: the posters, the buttons and the player. The films stay at home on your server. When you press play, the film travels from your house to your screen and never passes through the website’s host.</p>` + table('Which half lives where', ['Part', 'Where it lives', 'What it holds'], [
    ['The website', 'Vercel, or your own server', 'A few small files. No films and no passwords'],
    ['The library', 'Jellyfin, at home', 'Films, posters, accounts and what everyone has watched'],
    ['The road between', 'Tailscale or your own domain', 'A secure address the browser is allowed to talk to'],
  ]) + `<p>Never upload the films to the website’s host. Vercel’s free plan includes 100 GB of transfer a month, which one untouched 4K disc could use up in two viewings, and its rules don’t allow it to serve as media storage for other places.</p>`),

  sec('starter', 'Start from a site that works', `<p>This is a whole home cinema in one file. It signs in to Jellyfin, shows your posters, works with a TV remote, plays films and remembers where you stopped. There is nothing to install or build.</p><p><a class="btn" href="/starter/index.html" download="index.html">Download index.html</a></p>` + steps([
    ['Look before you build', `${a("/starter/index.html", "Open the starter")} and sign in to Jellyfin’s public demo. The server is <code>https://demo.jellyfin.org/stable</code>, the name is <code>demo</code>, and the password is empty.`],
    ['Make a folder', 'Call it <code>my-cinema</code> and put <code>index.html</code> inside. That folder is the entire website.'],
    ['Fill in your server', 'Open the file in a text editor, find <code>const SERVER = \'\'</code>, and put your server’s address between the quotes. The next section explains which address.'],
    ['Try it on your computer', 'Run the command below in the folder and open the address it prints.'],
  ]) + code('Try it at home first', `cd my-cinema
npx serve`) + `<figure class="code tall"><figcaption><span>index.html, the whole thing</span><a class="copy" href="/starter/index.html" download="index.html">Download</a>${copyBtn()}</figcaption><pre tabindex="0" aria-label="index.html"><code>${esc(starter)}</code></pre></figure>`),

  sec('address', 'Give the server an address the site can use', `<p>A website on <code>https</code> isn’t allowed to talk to a plain <code>http</code> address. That is why <code>http://192.168.1.20:8096</code> works when you type it, and fails from your website. You need an <code>https</code> address for Jellyfin, and there are two good ones.</p>` + defs([
    ['Only your own devices', 'Use Tailscale. Run the command below once and it prints an address ending in <code>.ts.net</code>. The site then works on any device signed in to your Tailscale, and nowhere else. Choose this one if you are unsure.'],
    ['Family, on any device', 'Use your own domain with Caddy, from the “Watching away” reel. The address is then something like <code>https://films.example.com</code>, and anyone who finds it sees a sign-in page.'],
  ]) + code('On the server, for the Tailscale way', `sudo tailscale serve --bg 8096
tailscale serve status      # shows the address to put in SERVER`) + note('Chrome may ask whether the site can reach devices on your local network. Allow it, or the page can’t see your server.')),

  sec('vercel', 'Put it on Vercel', `<p>Vercel takes a folder and gives you back a website. The free Hobby plan is enough for this.</p>` + steps([
    ['Make an account', `Sign up at ${a('https://vercel.com/signup', 'vercel.com')}. You don’t need to add a card for the free plan.`],
    ['Install Node.js', `Get the current LTS version from ${a('https://nodejs.org', 'nodejs.org')}. Vercel’s command needs it.`],
    ['Sign in', 'The login command opens your browser so you can approve it.'],
    ['Send the folder', 'Answer the questions by pressing Enter. The first upload of a new project always becomes the live site. It prints the address when it finishes.'],
    ['Open it on your phone', 'Sign in with your everyday Jellyfin account, not the admin one.'],
  ]) + code('From inside my-cinema', `npm i -g vercel
vercel login
vercel --prod`) + `<h3>Changing it later</h3>` + defs([
    ['<code>vercel</code>', 'Uploads a preview with its own private address, so you can look before anyone else does.'],
    ['<code>vercel --prod</code>', 'Replaces the live site.'],
    ['<code>vercel rollback</code>', 'Puts the previous live version back when a change goes wrong.'],
  ]) + `<h3>Your own name</h3><p>Buy a domain from any registrar. In your Vercel project, open Settings, then Domains, and add it. Vercel shows the exact record to copy to your registrar: an A record for <code>example.com</code>, or a CNAME for <code>cinema.example.com</code>. The certificate is automatic.</p>`),

  sec('github', 'Update it by saving', `<p>Connect the project to GitHub and every change you push goes live without a command. You also get a full history, so nothing is ever lost.</p>` + steps([
    ['Make a private repository', `Create one at ${a('https://github.com/new', 'github.com/new')} and choose Private.`],
    ['Push the folder', 'Use the commands below, with your own repository address.'],
    ['Connect it', 'In Vercel, open the project, then Settings, then Git, and pick the repository.'],
    ['Work in branches', 'A push to <code>main</code> updates the live site. A push to any other branch makes a preview.'],
  ]) + code('First push', `git init -b main
echo ".vercel" > .gitignore
git add . && git commit -m "My cinema"
git remote add origin git@github.com:you/my-cinema.git
git push -u origin main`)),

  sec('lock', 'Decide who can open it', `<p>The website holds no films, and nobody gets past its sign-in without a Jellyfin account. You can still lock the page itself.</p>` + table('Ways to lock the site', ['Method', 'Who gets in', 'Where to set it'], [
    ['Nothing extra', 'Anyone can see the sign-in page', 'This is how it starts'],
    ['Vercel Authentication, all deployments', 'Only people signed in to your Vercel team', 'Settings, Deployment Protection'],
    ['Tailscale address for the server', 'Anyone sees the page, only your devices reach the library', 'The section above'],
  ]) + `<h3>Before you share it</h3>` + ticks([
    'No password, token or API key anywhere in the files. Everything on a website can be read by whoever opens it.',
    'Every person has their own Jellyfin account, and none of them is the admin.',
    'The admin account can’t sign in from outside your home.',
    'You have tried a wrong password, and a phone with Wi‑Fi turned off.',
  ])),

  sec('own', 'Or host it on your own server', `<p>You can skip Vercel. If you already run Caddy, it can serve the site and the library from the same address, so the browser never has to cross from one to the other.</p>` + code('Caddyfile', `cinema.example.com {
    encode zstd gzip
    handle /jellyfin/* {
        reverse_proxy jellyfin:8096
    }
    handle {
        root * /srv/site
        file_server
    }
}`) + steps([
    ['Copy the site over', 'Put <code>index.html</code> in <code>/srv/site</code>, and add <code>- /srv/site:/srv/site:ro</code> under Caddy’s volumes in <code>compose.yaml</code>.'],
    ['Tell Jellyfin its new path', 'In Dashboard, Networking, set the Base URL to <code>/jellyfin</code> and restart it. Your other Jellyfin apps need the new address too.'],
    ['Point the site at it', 'Set <code>SERVER</code> to <code>https://cinema.example.com/jellyfin</code>.'],
  ])),

  sec('mineown', 'Make it yours', `<p>Change one thing, look, and change the next. These are the places to begin.</p>` + defs([
    ['The colours', 'The first line of the styles holds all four: ground, text, quiet text and accent. Change them there and the whole site follows.'],
    ['The name', 'Search for “My Cinema”. It appears in the page title and on the sign-in form.'],
    ['The rows', 'Each row in <code>home()</code> is one question to Jellyfin. Copy one, change the question, and add it to the list.'],
    ['The feel', 'The interface reel covers sizes, focus and motion for a sofa, and has a skill file for your coding assistant.'],
  ]) + code('Three more rows to try, inside home()', `// Westerns
api('/Items', { query: { ...base, genres: 'Western', sortBy: 'Random' } }),

// Films you haven't seen
api('/Items', { query: { ...base, filters: 'IsUnplayed', sortBy: 'Random' } }),

// The best-rated ones
api('/Items', { query: { ...base, sortBy: 'CommunityRating', sortOrder: 'Descending' } }),`) + note('Put each one inside Promise.all, give it a name on the line above, and add a matching row to the list below it.')),

  sec('broken', 'When the site won’t behave', `<p>Open the browser’s developer tools with F12 and read the Console tab first. It usually names the problem.</p>` + more([
    ['“Can’t reach the server”', '<p>Open the server address in a new tab. If that fails, the server or Tailscale is off on this device. If it works, check that <code>SERVER</code> starts with <code>https</code> and has no extra path at the end.</p>'],
    ['The Console says “mixed content”', '<p>The site is on https and the server address is http. Use the Tailscale or Caddy address.</p>'],
    ['The Console says “CORS”', '<p>Jellyfin or something in front of it refused another website. A wrong password can look the same, so check that first. Then make sure your proxy passes Jellyfin’s headers through untouched.</p>'],
    ['The film spins and never starts', '<p>Look at the Jellyfin dashboard while it tries. If it says it is converting, read “When it stutters” on the software reel.</p>'],
    ['There is sound but no picture', '<p>The browser can’t decode that film’s format. Try another browser, or lower the bitrate in the player settings so Jellyfin converts it.</p>'],
    ['Vercel shows “404: NOT_FOUND”', '<p>The upload has no <code>index.html</code> at the top level. Run the command from inside the folder, not from the one above it.</p>'],
    ['You see the old version', '<p>You probably uploaded a preview. Run <code>vercel --prod</code>, then reload the page.</p>'],
  ])),
];
