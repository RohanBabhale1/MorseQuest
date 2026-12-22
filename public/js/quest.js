let storageAvailable = true;
function saveLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    storageAvailable = false;
  }
}
const lessons = [
  ['First contact', 'ET'],
  ['Two signals', 'IANM'],
  ['Three signals', 'SURWDKGO'],
  ['Four signals', 'HVFLPJBXCYZQ'],
  ['Numbers', '1234567890'],
  ['Punctuation', '.,?/@!'],
  ['Words & sentences', 'SOS SEND HELP'],
  ['By ear', 'ETANISOM'],
];
const titles = {
  quest: 'Quest',
  ear: 'Listening',
  time: 'Time Attack',
  survival: 'Survival',
  words: 'Word Challenge',
  daily: 'Daily Challenge',
  review: 'Practice misses',
};
const phrases = [
  'SOS',
  'HELLO WORLD',
  'RADIO CHECK',
  'SIGNAL CLEAR',
  'NORTH STAR',
  'MEET AT DAWN',
  'GOOD NIGHT',
];
const readLocal = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
};
const prefs = readLocal('mq.settings', { unit: 100, pitch: 640, speed: 0, haptic: false });
function savePrefs() {
  saveLocal('mq.settings', prefs);
}
function timing() {
  const [dash, letter, word] = [
    [230, 1000, 2200],
    [180, 700, 1600],
    [140, 450, 1050],
  ][prefs.speed];
  Object.assign(keyTiming, { dash, letter, word });
  $('timing').textContent =
    'Pause ' + letter / 1000 + ' s between letters or ' + word / 1000 + ' s between words.';
}
timing();
if (prefs.muted) $('sound').click();
function vibrate() {
  if (prefs.haptic) navigator.vibrate?.(18);
}
const emptyStats = () => ({
  letters: {},
  best: {},
  xp: 0,
  days: 0,
  combo: 0,
  words: 0,
  lesson: 0,
  checkpoint: null,
});
let stats = readLocal('mq.progress', emptyStats()),
  kind = 'quest',
  order = '',
  phrase = '',
  run = {},
  deadline = 0,
  clock,
  lesson = 0;
const today = () => Math.floor(Date.now() / 86400000);
const isListening = () => kind === 'ear' || (kind === 'quest' && lesson === 7);
const pick = (s) => s[Math.floor(Math.random() * s.length)];
function misses() {
  return [...alphabet]
    .filter((l) => stats.letters[l]?.[1])
    .sort((a, b) => accuracy(a) - accuracy(b))
    .join('');
}
function accuracy(l) {
  const [a, b] = stats.letters[l] || [0, 0];
  return Math.round((100 * a) / (a + b || 1));
}
function daily() {
  let seed = today();
  return Array.from({ length: 12 }, () => alphabet[(seed = (seed * 16807) % 2147483647) % 26]).join('');
}
function switchGame(mode) {
  clearInterval(clock);
  deadline = 0;
  practice = mode === 'free';
  if (mode === 'quest') begin('quest', stats.lesson, true);
  else if (practice) render();
}
function begin(type, level = 0, resume = false) {
  clearInterval(clock);
  deadline = 0;
  reset();
  kind = type;
  lesson = level;
  idx = points = 0;
  finished = false;
  run = { right: 0, wrong: 0, chain: 0, lives: 3, errors: [], clean: true };
  phrase = type === 'quest' ? lessons[level][1] : type === 'words' ? pick(phrases) : '';
  order =
    phrase.replaceAll(' ', '') ||
    (type === 'daily'
      ? daily()
      : type === 'review'
        ? misses()
        : Array.from({ length: type === 'ear' ? 10 : 200 }, () => pick(alphabet)).join(''));
  if (type === 'quest') {
    stats.lesson = level;
    if (resume && stats.checkpoint) {
      ({ idx, points, run } = structuredClone(stats.checkpoint));
    } else if (!resume) checkpoint();
  }
  render();
  if (isListening() && navigator.userActivation?.isActive) replay();
}
function checkpoint() {
  if (kind === 'quest') stats.checkpoint = finished ? null : structuredClone({ idx, points, run });
  saveStats();
}
function roundText() {
  if (kind === 'time' && finished) return 'Time Attack';
  if (kind === 'time') return '<span id="seconds">' + remaining() + '</span> s left';
  if (kind === 'survival') return '♥ '.repeat(run.lives) + ' · ' + run.right;
  return (
    (kind === 'quest' ? 'Level ' + (lesson + 1) : titles[kind]) +
    ' <span> · ' +
    (idx + 1) +
    '/' +
    order.length +
    '</span>'
  );
}
function remaining() {
  return deadline ? Math.max(0, Math.ceil((deadline - performance.now()) / 1000)) : 60;
}
function startClock() {
  if (practice || kind !== 'time' || deadline) return;
  deadline = performance.now() + 60000;
  clock = setInterval(() => {
    if (!remaining()) return complete();
    if ($('seconds')) $('seconds').textContent = remaining();
  }, 150);
}
function updateHUD(blind) {
  $('profile').firstElementChild.nextElementSibling.textContent =
    'Lv ' + (1 + Math.floor(stats.xp / 200));
  $('mission').hidden = practice;
  const words = kind === 'words' || (kind === 'quest' && lesson === 6);
  $('mission').textContent =
    (words ? phrase : kind === 'quest' ? lessons[lesson][0] : titles[kind]) +
    (run.chain > 1 ? '  ·  ×' + run.chain : '') +
    '  ›';
  if (words && !practice && !finished) {
    let position = 0;
    const tokens = Array.from(phrase, (char) => {
      const el = document.createElement('span');
      el.textContent = char;
      if (char !== ' ') el.className = position++ < idx ? 'sent' : position === idx + 1 ? 'current' : '';
      return el;
    });
    $('mission').replaceChildren(...tokens);
  }
  $('mission').classList.toggle('phrase', words && !practice && !finished);
  $('answers').hidden = !blind;
  $('key').hidden = document.querySelector('.input').hidden = !!blind;
  if (blind && $('answers').dataset.step !== kind + idx + order) {
    $('answers').dataset.step = kind + idx + order;
    const choices = new Set([order[idx]]);
    while (choices.size < 4) choices.add(pick(alphabet));
    $('answers').replaceChildren(
      ...[...choices]
        .sort(() => Math.random() - 0.5)
        .map((l) => {
          const b = document.createElement('button');
          b.textContent = l;
          b.onclick = () => answer(l);
          return b;
        }),
    );
  }
  if (
    !practice &&
    !hint &&
    !down &&
    !seq &&
    !finished &&
    $('status').textContent.startsWith('Start at')
  ) {
    if (kind === 'time') $('status').textContent = 'Your first tap starts the clock';
    else if (kind === 'survival') $('status').textContent = 'Send from memory · Three lives';
    else if (!alphabet.includes(order[idx]))
      $('status').textContent = 'Follow the dots and dashes above';
    else $('status').textContent = 'Tap for a dot · Hold for a dash';
  }
}
function replay() {
  reset();
  if (muted) $('sound').click();
  let t = 0;
  render('Listen and choose a letter');
  for (const bit of code(order[idx])) {
    if (t) playTimers.push(setTimeout(tone, t));
    else tone();
    t += prefs.unit * (bit === '.' ? 1 : 3);
    playTimers.push(setTimeout(stop, t));
    t += prefs.unit;
  }
}
function commit() {
  clearTimeout(timer);
  const sent = seq;
  seq = '';
  const l = decode(sent);
  if (!practice) return answer(toText.get(sent) || 'unknown', false, sent);
  if (l === '?') render('Unknown signal. Try again.');
  else {
    msg += (msg && wordGap ? ' ' : '') + l;
    render();
  }
}
function answer(l, skip = false, sent = '') {
  if (finished || practice) return;
  if (deadline && !remaining()) return complete();
  reset();
  const target = order[idx],
    ok = l === target && !skip;
  const record = (stats.letters[target] ??= [0, 0]);
  record[ok ? 0 : 1]++;
  let note = '';
  if (ok) {
    run.right++;
    run.chain++;
    const gain = 10 + Math.min(10, run.chain - 1);
    stats.xp += gain;
    points += gain;
    stats.combo = Math.max(stats.combo, run.chain);
    if (stats.day !== today()) {
      stats.days = stats.day === today() - 1 ? stats.days + 1 : 1;
      stats.day = today();
      if (stats.days >= 7) stats.week = true;
    }
    if (stats.recent === 'SO' && l === 'S') stats.sos = true;
    stats.recent = ((stats.recent || '') + l).slice(-2);
    note = 'Correct! ' + l + '  ·  +' + gain + ' XP';
    if (run.chain % 5 === 0) celebrate();
    if (kind === 'survival' && run.right % 5 === 0)
      order =
        order.slice(0, idx + 1) +
        Array.from({ length: 199 - idx }, () =>
          pick(run.right >= 10 ? 'HVFLPJBXCYZQ' : 'SURWDKGOHVFLPJBXCYZQ'),
        ).join('');
  } else {
    run.chain = 0;
    run.wrong++;
    run.clean = false;
    if (!run.errors.includes(target)) run.errors.push(target);
    if (kind === 'survival' && !--run.lives) return complete();
    const expected = morseTable.get(target);
    let i = 0;
    while (i < sent.length && sent[i] === expected[i]) i++;
    note = isListening()
      ? 'Heard ' + target + ' (' + expected + ') · You chose ' + l
      : 'Signal ' +
        (i + 1) +
        ' · ' +
        (expected[i] ? 'Expected a ' + (expected[i] === '.' ? 'dot' : 'dash') : 'Extra input') +
        ' · Try ' +
        target +
        ' again';
    if (!skip && !isListening() && kind !== 'time') {
      checkpoint();
      render(note);
      return;
    }
    if (skip) note = 'Skipped ' + target + ' · ' + expected;
  }
  if (kind === 'words' || (kind === 'quest' && lesson === 6)) {
    const boundary = phrase
      .split(' ')
      .map((_, n, a) => a.slice(0, n + 1).join('').length)
      .includes(idx + 1);
    if (boundary) {
      if (run.clean) stats.words++;
      run.clean = true;
    }
  }
  idx++;
  if (idx === order.length) {
    idx--;
    return complete();
  }
  checkpoint();
  if (isListening()) {
    replay();
    note += ' · Listen for the next letter';
  }
  render(note);
}
function complete() {
  clearInterval(clock);
  deadline = 0;
  reset();
  finished = true;
  const keyName = kind === 'quest' ? 'level' + lesson : kind;
  stats.best[keyName] = Math.max(stats.best[keyName] || 0, points);
  if (kind === 'daily' && run.right === order.length) stats.daily = today();
  const passed = run.right === order.length;
  if (kind === 'quest' && passed) {
    stats.lesson = Math.min(7, lesson + 1);
    stats.completed = (stats.completed || 0) | (1 << lesson);
  }
  checkpoint();
  render('Round finished · ' + points + ' points');
  celebrate();
  panel(
    'Round results',
    '<div class="metrics"><b>' +
      points +
      '<small>Points</small></b><b>' +
      Math.round((100 * run.right) / (run.right + run.wrong || 1)) +
      '%<small>Accuracy</small></b><b>' +
      stats.best[keyName] +
      '<small>Best</small></b></div><p>' +
      run.right +
      ' correct · ' +
      run.wrong +
      ' missed or skipped</p><p>' +
      (run.errors.length
        ? 'Review ' + run.errors.map((l) => l + ' ' + morseTable.get(l)).join('  ·  ')
        : run.right
          ? 'Perfect transmission!'
          : 'Try another round') +
      '</p>' +
      (kind === 'quest' && passed && lesson < 7
        ? '<button class="primary" id="nextLevel">Next · ' + lessons[lesson + 1][0] + '</button>'
        : '') +
      '<button class="tile" id="retry">Play again</button>',
  );
  $('retry').onclick = () => launch(kind, lesson);
  if ($('nextLevel')) $('nextLevel').onclick = () => launch('quest', lesson + 1);
}
function celebrate() {
  const star = document.createElement('div');
  star.className = 'meteor';
  document.body.append(star);
  setTimeout(() => star.remove(), 1400);
}
function saveStats() {
  saveLocal('mq.progress', stats);
}
function panel(title, html) {
  if ($('guide').open) $('guide').close();
  reset();
  cancelPlayback();
  document.dispatchEvent(new Event('translator-switch'));
  $('panelTitle').textContent = title;
  $('content').innerHTML = html;
  if (!$('panel').open) $('panel').showModal();
  $('panel').scrollTop = 0;
}
function launch(type, level = 0) {
  $('panel').close();
  if (readMode() !== 'quest') navigate('quest');
  begin(type, level);
}
$('dismiss').onclick = () => $('panel').close();
$('panel').onclose = () => {
  if (!$('game').hidden) render();
};
$('challenges').onclick = () => menu(false);
$('mission').onclick = () => menu(kind === 'quest');
const modeIcons = [
  'M3 18l5-12 5 12 4-9 4 9ZM16 4h1',
  'M3 13v-2a9 9 0 0 1 18 0v6h-5v-6h5M3 11h5v6H3z',
  'M12 6a8 8 0 1 1 0 16 8 8 0 1 1 0-16ZM9 2h6m-3 0v4m0 8 4-4',
  'M12 21C8 17 2 14 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-6 9-10 13Z',
  'M3 4h18v13H9l-6 4ZM7 9h10M7 13h6',
  'M3 6h18v15H3ZM7 3v5m10-5v5M3 11h18M9 16l2 2 4-4',
  'M4 10a8 8 0 1 1 2 8M4 4v6h6',
];
function menu(levels) {
  const desc = [
    'Eight guided lessons',
    'Identify ten letters by sound',
    'Send as many as you can in 60 seconds',
    'Three lives · No visual hints',
    'Transmit a short message',
    '12 signals · ' + (stats.daily === today() ? 'Completed' : 'Refreshes at midnight UTC'),
    'Focus on ' + misses(),
  ];
  panel(
    levels ? 'Quest levels' : 'Choose a mode',
    '<div class="tiles">' +
      (levels ? lessons : Object.entries(titles))
        .map(([id, label], i) => {
          if (id === 'review' && !misses()) return '';
          const symbol = levels
            ? stats.completed & (1 << i)
              ? '✓'
              : ('0' + (i + 1)).slice(-2)
            : '<svg viewBox="0 0 24 24"><path d="' + modeIcons[i] + '"/></svg>';
          return (
            '<button class="tile" data-index="' +
            i +
            '"><em>' +
            symbol +
            '</em><strong>' +
            (levels ? id : label) +
            '<small>' +
            (levels ? (i === 7 ? 'Audio only' : label) : desc[i]) +
            '</small></strong><span>' +
            (stats.best[levels ? 'level' + i : id] || '') +
            ' ›</span></button>'
          );
        })
        .join('') +
      '</div>',
  );
  for (const b of $('content').querySelectorAll('button'))
    b.onclick = () => {
      const n = +b.dataset.index;
      if (!levels && !n) return menu(true);
      launch(levels ? 'quest' : Object.keys(titles)[n], levels ? n : 0);
    };
}
$('settings').onclick = () => {
  panel(
    'Settings',
    '<label>Key timing<select id="speed"><option>Beginner</option><option>Intermediate</option><option>Expert</option></select></label><label>Playback speed<select id="unit"><option value="150">8 WPM</option><option value="100">12 WPM</option><option value="75">16 WPM</option><option value="60">20 WPM</option></select></label><label>Tone<select id="pitch">' +
      [440, 540, 640, 740, 840].map((n) => '<option value="' + n + '">' + n + ' Hz</option>').join('') +
      '</select></label><label>Vibration where supported<input type="checkbox" id="haptic"></label><button class="primary" id="sample">Test signal · A</button>',
  );
  for (const k of ['speed', 'unit', 'pitch', 'haptic']) {
    const field = $(k);
    const prop = k === 'speed' ? 'selectedIndex' : k === 'haptic' ? 'checked' : 'value';
    field[prop] = prefs[k];
    field.onchange = () => {
      prefs[k] = k === 'haptic' ? field.checked : +field[prop];
      savePrefs();
      timing();
    };
  }
  $('sample').onclick = () => {
    clearPlay();
    if (muted) $('sound').click();
    tone();
    playTimers.push(
      setTimeout(stop, prefs.unit),
      setTimeout(tone, 2 * prefs.unit),
      setTimeout(stop, 5 * prefs.unit),
    );
  };
};
