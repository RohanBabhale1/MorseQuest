$('profile').onclick = () => {
  const counts = Object.values(stats.letters);
  const total = counts.reduce((n, [a, b]) => n + a + b, 0);
  const correct = counts.reduce((n, [a]) => n + a, 0);
  const days = stats.day >= today() - 1 ? stats.days : 0;
  const awards = [
    ['First Contact', correct, 'Send one correct signal'],
    ['SOS', stats.sos, 'Send SOS in challenges'],
    ['Signal Master', [...alphabet].every((l) => stats.letters[l]?.[0]), 'Complete every letter'],
    ['Flawless Frequency', stats.combo >= 10, '10 correct in a row'],
    ['Night Owl', stats.week || days >= 7, 'Practice seven days in a row'],
    ['Radio Operator', stats.words >= 100, 'Send 100 perfect words'],
  ];
  panel(
    'Your progress',
    '<div class="metrics"><b>' +
      stats.xp +
      '<small>Total XP</small></b><b>' +
      days +
      '<small>Day streak</small></b><b>' +
      (total ? Math.round((correct * 100) / total) + '%' : '—') +
      '<small>Accuracy</small></b></div><p>Level ' +
      (1 + Math.floor(stats.xp / 200)) +
      ' · ' +
      (200 - (stats.xp % 200)) +
      ' XP to go · Best combo ' +
      stats.combo +
      '</p><small>' + (storageAvailable ? 'Progress saves in this browser on this device.' : 'Storage unavailable. Progress lasts until this page closes.') + '</small><h3>Achievements</h3>' +
      awards
        .map(
          ([name, won, goal]) =>
            '<span title="' +
            goal +
            '" class="badge ' +
            (won ? 'earned' : '') +
            '">' +
            (won ? '★ ' : '☆ ') +
            name +
            '</span>',
        )
        .join('') +
      '<h3>Letter accuracy</h3><div class="accuracy">' +
      [...alphabet]
        .map(
          (l) => '<b>' + l + '<small>' + (stats.letters[l] ? accuracy(l) + '%' : '—') + '</small></b>',
        )
        .join('') +
      '</div>' +
      (misses()
        ? '<button class="primary" id="practiceMiss">Practice misses · ' + misses() + '</button>'
        : ''),
  );
  if ($('practiceMiss')) $('practiceMiss').onclick = () => launch('review');
};
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
