/* Illustrated backgrounds inspired by Cali and the Valle del Cauca.
   Everything is drawn as SVG, so it needs no downloaded images.
   Scene(name, period, weather) -> SVG string (1920x1080). */
var Scene = (function () {
  var W = 1920, H = 1080;

  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  // Jagged / rolling ridge line as a closed path
  function ridge(seed, base, amp, step, smooth) {
    var r = rng(seed), d = 'M0,' + H + ' L0,' + base, x = 0, y = base, py = base;
    while (x < W) {
      var nx = Math.min(W, x + step * (0.6 + r() * 0.8));
      y = base - r() * amp;
      if (smooth) { d += ' Q' + ((x + nx) / 2).toFixed(0) + ',' + (y - amp * 0.25).toFixed(0) + ' ' + nx.toFixed(0) + ',' + ((y + py) / 2).toFixed(0); }
      else d += ' L' + nx.toFixed(0) + ',' + y.toFixed(0);
      py = y; x = nx;
    }
    return d + ' L' + W + ',' + H + ' Z';
  }

  // period palettes: sky top/bottom, far, mid, near, foreground, light (window/sun glow)
  var P = {
    madrugada: { sky: ['#2b2d5c', '#f3a27c'], far: '#6a6b9a', mid: '#4a4877', near: '#2f2c52', fg: '#1a1733', glow: '#ffd8a8' },
    dia:       { sky: ['#2f86d6', '#c4e6f7'], far: '#7fa8c9', mid: '#4f8a6b', near: '#2f6b4c', fg: '#1d4a33', glow: '#fff6d5' },
    atardecer: { sky: ['#3a2a6e', '#f47c55'], far: '#8a5a7e', mid: '#5c3d63', near: '#3b2747', fg: '#211630', glow: '#ffc46b' },
    noche:     { sky: ['#050918', '#1b2a52'], far: '#1f2b4d', mid: '#16203b', near: '#0f172c', fg: '#080d1b', glow: '#ffd27a' }
  };

  function sky(p, period, weather, hour) {
    var top = p.sky[0], bot = p.sky[1];
    if (weather === 'nublado') { top = mix(top, '#7a8494', .45); bot = mix(bot, '#b8c0cc', .45); }
    if (weather === 'lluvia') { top = mix(top, '#3d4652', .65); bot = mix(bot, '#7b8591', .6); }
    var s = '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + top + '"/><stop offset="1" stop-color="' + bot + '"/></linearGradient>' +
            '<radialGradient id="sun"><stop offset="0" stop-color="' + p.glow + '" stop-opacity=".95"/><stop offset=".25" stop-color="' + p.glow + '" stop-opacity=".5"/><stop offset="1" stop-color="' + p.glow + '" stop-opacity="0"/></radialGradient>' +
            '<linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient></defs>' +
            '<rect width="' + W + '" height="' + H + '" fill="url(#sky)"/>';
    if (period === 'noche') {
      var r = rng(7);
      for (var i = 0; i < 140; i++) s += '<circle class="star" style="animation-delay:' + (r() * 4).toFixed(1) + 's" cx="' + (r() * W).toFixed(0) + '" cy="' + (r() * 520).toFixed(0) + '" r="' + (r() * 1.8 + .4).toFixed(1) + '" fill="#fff"/>';
      if (weather !== 'lluvia') s += '<circle cx="1500" cy="170" r="46" fill="#f4f1e4"/><circle cx="1522" cy="158" r="44" fill="' + top + '" opacity=".9"/>';
    } else if (weather !== 'lluvia') {
      // sun travels east -> west through the day (Cali: ~6am to ~6pm)
      var t = Math.max(0, Math.min(1, (hour - 5.5) / 13));
      var sx = 200 + t * 1520, sy = 520 - Math.sin(t * Math.PI) * 400;
      s += '<circle cx="' + sx.toFixed(0) + '" cy="' + sy.toFixed(0) + '" r="260" fill="url(#sun)"/><circle cx="' + sx.toFixed(0) + '" cy="' + sy.toFixed(0) + '" r="52" fill="' + p.glow + '"/>';
    }
    return s;
  }

  function clouds(weather, period) {
    var n = weather === 'despejado' ? 3 : weather === 'nublado' ? 9 : 12;
    var col = period === 'noche' ? '#3a4566' : weather === 'lluvia' ? '#8a929c' : period === 'atardecer' ? '#f7b59b' : '#ffffff';
    var op = weather === 'despejado' ? .55 : .85, r = rng(31), s = '';
    for (var i = 0; i < n; i++) {
      var x = r() * W, y = 60 + r() * 300, k = .6 + r() * .9, dur = (90 + r() * 120).toFixed(0);
      s += '<g class="cloud" style="animation-duration:' + dur + 's;animation-delay:-' + (r() * 100).toFixed(0) + 's" opacity="' + op + '"><g transform="translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ') scale(' + k.toFixed(2) + ')" fill="' + col + '">' +
           '<ellipse cx="0" cy="0" rx="120" ry="38"/><ellipse cx="-60" cy="-18" rx="70" ry="44"/><ellipse cx="40" cy="-34" rx="80" ry="54"/><ellipse cx="110" cy="-6" rx="60" ry="34"/></g></g>';
    }
    return s;
  }

  function rain() {
    var r = rng(99), s = '<g class="rain" stroke="#cfe0f2" stroke-opacity=".45" stroke-width="2">';
    for (var i = 0; i < 220; i++) { var x = r() * (W + 200) - 100, y = r() * H; s += '<line x1="' + x.toFixed(0) + '" y1="' + y.toFixed(0) + '" x2="' + (x - 14).toFixed(0) + '" y2="' + (y + 46).toFixed(0) + '"/>'; }
    return s + '</g>';
  }

  function palm(x, base, h, flip, col) {
    var f = flip ? -1 : 1, tx = x + f * 60, ty = base - h;
    var s = '<g fill="none" stroke="' + col + '" stroke-linecap="round">' +
            '<path d="M' + x + ',' + base + ' Q' + (x + f * 10) + ',' + (base - h / 2) + ' ' + tx + ',' + ty + '" stroke-width="16"/>';
    var fr = [[-170, 40], [-120, -20], [-40, -70], [60, -60], [150, 0], [180, 60], [-190, 90], [110, 90]];
    fr.forEach(function (v) { s += '<path d="M' + tx + ',' + ty + ' q' + (v[0] / 2) + ',' + (v[1] / 2 - 50) + ' ' + v[0] + ',' + v[1] + '" stroke-width="10"/>'; });
    return s + '</g>';
  }

  function cristoRey(x, y, col) { // statue with open arms on its pedestal, seen from far away
    return '<g fill="' + col + '"><rect x="' + (x - 9) + '" y="' + (y - 18) + '" width="18" height="18"/>' +
           '<path d="M' + (x - 7) + ',' + (y - 18) + ' L' + (x - 4) + ',' + (y - 62) + ' L' + (x + 4) + ',' + (y - 62) + ' L' + (x + 7) + ',' + (y - 18) + ' Z"/>' +
           '<rect x="' + (x - 30) + '" y="' + (y - 60) + '" width="60" height="6" rx="3"/><circle cx="' + x + '" cy="' + (y - 70) + '" r="6"/></g>';
  }

  function tresCruces(x, y, col) {
    var s = '<g fill="' + col + '">';
    [-34, 0, 34].forEach(function (dx, i) { var hh = i === 1 ? 46 : 36, cx = x + dx;
      s += '<rect x="' + (cx - 2.5) + '" y="' + (y - hh) + '" width="5" height="' + hh + '"/><rect x="' + (cx - 11) + '" y="' + (y - hh + 9) + '" width="22" height="5"/>'; });
    return s + '</g>';
  }

  function skyline(base, col, lit, period) {
    var r = rng(17), s = '<g>', x = 0;
    while (x < W) {
      var w = 34 + r() * 70, h = 40 + r() * 140;
      if (x > 1080 && x < 1160) { w = 56; h = 300; } // Torre de Cali
      s += '<rect x="' + x.toFixed(0) + '" y="' + (base - h).toFixed(0) + '" width="' + w.toFixed(0) + '" height="' + (h + 4).toFixed(0) + '" fill="' + col + '"/>';
      if (h === 300) s += '<rect x="' + (x + 26).toFixed(0) + '" y="' + (base - h - 50) + '" width="4" height="50" fill="' + col + '"/>';
      if (period === 'noche' || period === 'madrugada') {
        for (var wy = base - h + 12; wy < base - 10; wy += 18) for (var wx = x + 6; wx < x + w - 8; wx += 14)
          if (r() < .32) s += '<rect x="' + wx.toFixed(0) + '" y="' + wy.toFixed(0) + '" width="6" height="8" fill="' + lit + '" opacity=".8"/>';
      }
      x += w + 2 + r() * 10;
    }
    return s + '</g>';
  }

  function scene(name, period, weather, hour) {
    var p = P[period], s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice">';
    s += sky(p, period, weather, hour) + clouds(weather, period);
    // landscape is lifted so landmarks stay visible above the app tiles; the gap below is filled with ground
    var SHIFT = 170, palms = '';
    s += '<rect y="740" width="' + W + '" height="' + (H - 740) + '" fill="' + p.fg + '"/><g transform="translate(0,-' + SHIFT + ')">';
    if (name === 'cali') {
      s += '<path d="' + ridge(3, 560, 220, 70) + '" fill="' + p.far + '"/>';             // Farallones de Cali
      s += '<path d="' + ridge(11, 700, 150, 160, true) + '" fill="' + p.mid + '"/>';     // cerros occidentales
      s += tresCruces(470, 600, p.mid) + '<path d="M380,700 Q470,560 560,700 Z" fill="' + p.mid + '"/>';
      s += '<path d="M710,720 Q860,330 1010,720 Z" fill="' + p.mid + '"/>' + cristoRey(860, 527, p.mid);
      s += skyline(860, p.near, p.glow, period);
      s += '<rect x="0" y="856" width="' + W + '" height="' + (H - 856) + '" fill="' + p.fg + '"/>';
      palms = palm(120, 1080, 520, false, p.fg) + palm(260, 1080, 420, true, p.fg) + palm(1800, 1080, 540, true, p.fg) + palm(1660, 1080, 400, false, p.fg);
    } else if (name === 'pance') {
      s += '<path d="' + ridge(5, 520, 200, 120, true) + '" fill="' + p.far + '"/>';
      s += '<path d="' + ridge(23, 680, 180, 90, true) + '" fill="' + p.mid + '"/>';
      s += '<path d="' + ridge(41, 820, 120, 50, true) + '" fill="' + p.near + '"/>';
      var water = period === 'noche' ? '#1d2d50' : period === 'atardecer' ? '#c77a6a' : '#7cc0d8';
      s += '<path d="M760,1080 C820,960 900,900 960,860 C1010,900 1100,960 1240,1080 Z" fill="' + water + '"/>';
      var r = rng(57);
      for (var i = 0; i < 14; i++) { var yy = 880 + i * 14, ww = 30 + i * 18; s += '<rect class="ripple" style="animation-delay:' + (r() * 3).toFixed(1) + 's" x="' + (960 - ww / 2 + (r() - .5) * 60).toFixed(0) + '" y="' + yy + '" width="' + ww.toFixed(0) + '" height="3" rx="2" fill="#fff" opacity=".35"/>'; }
      s += '<ellipse cx="720" cy="1040" rx="90" ry="34" fill="' + p.fg + '"/><ellipse cx="1290" cy="1050" rx="120" ry="40" fill="' + p.fg + '"/>';
      for (var g = 0; g < 7; g++) { var gx = 60 + g * 26; s += '<path d="M' + gx + ',1080 Q' + (gx + 20) + ',700 ' + (gx + 70) + ',' + (520 + g * 20) + '" stroke="' + p.fg + '" stroke-width="10" fill="none"/>'; } // guadua
      for (var g2 = 0; g2 < 6; g2++) { var hx = 1760 + g2 * 26; s += '<path d="M' + hx + ',1080 Q' + (hx - 20) + ',720 ' + (hx - 80) + ',' + (540 + g2 * 22) + '" stroke="' + p.fg + '" stroke-width="10" fill="none"/>'; }
    } else { // valle: cane fields, ceiba and the cordillera
      s += '<path d="' + ridge(9, 600, 160, 140, true) + '" fill="' + p.far + '"/>';
      s += '<path d="' + ridge(29, 760, 70, 220, true) + '" fill="' + p.mid + '"/>';
      var cane = period === 'dia' ? '#6f9a3c' : p.near;
      s += '<rect x="0" y="800" width="' + W + '" height="' + (H - 800) + '" fill="' + cane + '"/>';
      for (var row = 0; row < 12; row++) { var yy2 = 812 + row * 24; s += '<path d="M0,' + yy2 + ' Q960,' + (yy2 - 18) + ' ' + W + ',' + yy2 + '" stroke="' + p.fg + '" stroke-opacity=".35" stroke-width="5" fill="none"/>'; }
      s += '<g fill="' + p.fg + '"><path d="M1380,830 L1394,640 L1406,640 L1420,830 Z"/><ellipse cx="1400" cy="610" rx="230" ry="60"/><ellipse cx="1330" cy="580" rx="120" ry="40"/><ellipse cx="1480" cy="585" rx="130" ry="42"/></g>';
    }
    s += '</g>' + palms;
    if (weather === 'lluvia') s += rain();
    return s + '<rect width="' + W + '" height="' + H + '" fill="url(#fade)"/></svg>';
  }

  function mix(a, b, t) {
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), o = '#';
    [16, 8, 0].forEach(function (sh) { var v = Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t); o += ('0' + v.toString(16)).slice(-2); });
    return o;
  }

  function periodFor(h) { return h >= 5 && h < 7 ? 'madrugada' : h >= 7 && h < 17 ? 'dia' : h >= 17 && h < 19 ? 'atardecer' : 'noche'; }

  return { render: scene, periodFor: periodFor };
})();
