// The chapters, in order, each with the film still that stands for it.
export const reels = [
  { n: 0, slug: '', nav: 'Start', title: 'Lamphouse', still: 'joan' },
  { n: 1, slug: 'box', nav: 'Box', title: 'The box', line: 'Pick a small computer that can run all day and never stutter.', still: 'metropolis', from: 'Metropolis, 1927' },
  { n: 2, slug: 'software', nav: 'Software', title: 'The software', line: 'One file, one command, and your server is on.', still: 'sherlock', from: 'Sherlock Jr., 1924' },
  { n: 3, slug: 'films', nav: 'Films', title: 'The films', line: 'Find a film, bring it into qBittorrent, and put it on your shelf.', still: 'moon', from: 'A Trip to the Moon, 1902' },
  { n: 4, slug: 'channels', nav: 'Channels', title: 'Your own channels', line: 'Turn a folder of films into live TV with a real guide.', still: 'safety', from: 'Safety Last!, 1923' },
  { n: 5, slug: 'away', nav: 'Away', title: 'Watching away', line: 'Reach it from a hotel or a train without opening a door to strangers.', still: 'general', from: 'The General, 1926' },
  { n: 6, slug: 'interface', nav: 'Interface', title: 'The interface', line: 'Make it look like a cinema, not a spreadsheet of channels.', still: 'caligari', from: 'The Cabinet of Dr. Caligari, 1920' },
  { n: 7, slug: 'website', nav: 'Website', title: 'Your own website', line: 'One file, one command, and your cinema has its own address.', still: 'nosferatu', from: 'Nosferatu, 1922' },
  { n: 8, slug: 'plan', nav: 'Plan', title: 'Start to finish', line: 'The whole build in order, with a check at the end of every step.', still: 'joan', from: 'The Passion of Joan of Arc, 1928' },
];
export const href = r => (r.slug ? `/${r.slug}/` : '/');
