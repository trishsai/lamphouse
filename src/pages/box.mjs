import { sec, table, defs, more, note, a } from '../html.mjs';
export default [
  sec('job', 'What the computer actually does', `
<p>A movie server has two jobs. The easy one is handing a file to your TV exactly as it is, which is called <strong>direct play</strong>. Almost anything can do that.</p>
<p>The hard one is <strong>transcoding</strong>: converting the film live because the screen can’t play that format, the connection is too slow, or a picture made for HDR has to be flattened for a normal screen. That is where servers stutter.</p>
<p>So you are not shopping for a fast processor. You are shopping for a small video chip that converts film in hardware. On most machines that is the graphics part built into a recent Intel processor.</p>`),
  sec('pick', 'Three good ways in', table('Three hardware routes', ['Route', 'Get this', 'Good for', 'Watch out for'], [
    ['Use what you own', 'A laptop or desktop with an Intel chip from 2017 or later, or an Apple silicon Mac', 'Trying it tonight for nothing', 'Older laptops draw more power and like to sleep. Turn sleep off.'],
    ['Small and silent', 'A mini PC with an Intel N100 or N150, 8–16 GB of memory and a 256–500 GB SSD', 'Most homes. Low power, handles a few conversions at once', 'Little room for drives, so films live on a USB or network drive'],
    ['Room to grow', 'A case with 4+ drive bays and an Intel Core i3 or i5, 12th gen or newer, whose name doesn’t end in F', 'Big libraries, several people watching, live channels', 'Costs more, takes an afternoon to put together'],
  ]) + `<p>If you are unsure, take the middle one. Jellyfin’s own hardware guide lists the N100 among its recommended chips, suggests 8 GB of memory, and asks for a wired network connection instead of Wi‑Fi.</p>`),
  sec('avoid', 'What to leave on the shelf', defs([
    ['Raspberry Pi 5', 'It has no useful video encoder. Lovely computer, wrong job.'],
    ['Cheap ready-made NAS units', 'Many ship with chips too slow to convert video. Fine as a drive on the network, poor as the server.'],
    ['Intel chips ending in F', 'The F means the graphics part is missing, and that was the part you wanted.'],
    ['AMD built-in graphics', 'It works, but the Jellyfin team advises against it for picture quality and drivers.'],
    ['Bargain graphics cards', 'The GT 1030 and RX 6400 can’t encode video at all.'],
  ])),
  sec('space', 'How much space you need', `
<p>Films are big and drives fill faster than you expect. Slide to your number and add a little for the year ahead.</p>
<form class="space" data-space>
  <label for="sp-n">Films <output id="sp-o" for="sp-n">200</output></label>
  <input id="sp-n" type="range" min="10" max="2000" step="10" value="200">
  <fieldset><legend>Typical size of each</legend>
    <label><input type="radio" name="q" value="8" checked><span>1080p, compressed<small>about 8 GB</small></span></label>
    <label><input type="radio" name="q" value="30"><span>Blu‑ray, untouched<small>about 30 GB</small></span></label>
    <label><input type="radio" name="q" value="60"><span>4K disc, untouched<small>about 60 GB</small></span></label>
  </fieldset>
  <div class="reelbar" aria-hidden="true"><i data-fill></i></div>
  <p class="space-out" aria-live="polite"><strong data-tb>1.6 TB</strong> <span data-adv>A 4 TB drive leaves room to grow.</span></p>
</form>
${note('Sizes are averages. A quiet drama compresses far smaller than a grainy action film.')}`),
  sec('drives', 'Drives, without the regret', `
<p>Keep the system and Jellyfin’s own files on an SSD, about 100 GB or more, and the films on ordinary hard drives. Films are read slowly and in order, so a hard drive is plenty.</p>` + more([
    ['Do I need RAID?', '<p>Not to start. RAID keeps you running when a drive dies. It does not save you from deleting a folder, a power surge or theft. A second copy does.</p><p>With discs you own, the disc is already the backup. Spend on more space first.</p>'],
    ['Which drives should I buy?', '<p>Look for drives sold for NAS use, which are built to spin all day. Avoid ones labelled SMR if you plan to pool them, because rebuilding after a failure is painfully slow. The maker’s datasheet says CMR or SMR.</p>'],
    ['Can I combine drives of different sizes?', `<p>Yes. ${a('https://github.com/trapexit/mergerfs', 'mergerfs')} makes several drives look like one folder, and each drive stays readable by itself. ${a('https://www.snapraid.it', 'SnapRAID')} adds protection on top, and suits files that rarely change, like films.</p>`],
    ['What will it cost to run?', '<p>Multiply watts by 8.76 to get kilowatt-hours a year. A mini PC averaging 10 W uses about 88 kWh. An old desktop at 70 W uses about 613 kWh. Multiply by the rate on your bill, and the cheap old desktop may stop looking cheap.</p>'],
  ])),
];
