;(function () {
  const clock = document.getElementById('mayHour')
  const minute = document.getElementById('mayMinute')
  const pad = n => String(n).padStart(2, '0')
  function convert() {
    const h = Number(clock.value), m = pad(minute.value)
    const utc = h + 5
    document.getElementById('mayUTC').textContent =
      pad(h) + ':' + m + ' CDT on May 18 = ' + pad(utc % 24) + ':' + m +
      ' UTC on May ' + (utc >= 24 ? '19 (next day).' : '18 (same day).')
  }
  const drift = document.getElementById('mayDrift')
  const space = document.getElementById('maySpace')
  function velocity() {
    const v = Number(drift.value), d = Number(space.value)
    document.getElementById('mayShear').textContent =
      'Background ' + v + ' knots. Samples ' + (v - 40) + ' and ' + (v + 40) +
      ' knots. Difference 80 knots over ' + d + ' km gives ' +
      Number((80 / d).toFixed(1)) + ' knots per km.'
  }
  for (const input of [clock, minute]) input.addEventListener('input', convert)
  for (const input of [drift, space]) input.addEventListener('input', velocity)
  convert()
  velocity()
})();
