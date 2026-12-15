/* Night drive: a road in perspective with lights streaming past. Navy, white and soft blue only. */
(function () {
  var cv = document.getElementById('drive');
  if (!cv) return;
  var ctx = cv.getContext('2d'), W, H, dpr, t = 0, last = 0;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bokeh = [], lights = [], cars = [];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function size() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bokeh = [];
    for (var i = 0; i < 70; i++) bokeh.push({ x: rnd(0, 1), y: rnd(-.09, .012), r: rnd(1.5, 7), a: rnd(.15, .7), p: rnd(0, 6.3), b: Math.random() < .35 });
  }
  for (var i = 0; i < 16; i++) lights.push({ z: 1 + i * 1.6, side: i % 2 ? 1 : -1 });
  for (var j = 0; j < 4; j++) cars.push({ z: rnd(4, 26), v: rnd(9, 15) });
  function draw(now) {
    var dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!still) t += dt;
    var hz = H * .46, vx = W * (W > 860 ? .68 : .5), road = W * (W > 860 ? .62 : .9), gh = H - hz, sp = 7;
    function px(lane, z) { return vx + lane * road / z; }
    function py(z) { return hz + gh / z; }
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0b1626'); g.addColorStop(.46, '#1d3557'); g.addColorStop(.47, '#0f1d31'); g.addColorStop(1, '#0a1422');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // glow on the horizon
    var hg = ctx.createRadialGradient(vx, hz, 0, vx, hz, W * .5);
    hg.addColorStop(0, 'rgba(140,190,255,.42)'); hg.addColorStop(.4, 'rgba(90,140,220,.12)'); hg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hg; ctx.fillRect(0, 0, W, H);
    // city lights
    for (var i = 0; i < bokeh.length; i++) {
      var b = bokeh[i], a = b.a * (.65 + .35 * Math.sin(t * 1.3 + b.p));
      ctx.beginPath(); ctx.arc(b.x * W, hz + b.y * H, b.r, 0, 6.3);
      ctx.fillStyle = b.b ? 'rgba(125,180,255,' + a + ')' : 'rgba(255,255,255,' + a * .8 + ')';
      ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = b.r * 3; ctx.fill();
    }
    ctx.shadowBlur = 0;
    // road surface
    ctx.beginPath(); ctx.moveTo(px(-1, 60), py(60)); ctx.lineTo(px(1, 60), py(60)); ctx.lineTo(px(1, 1), H); ctx.lineTo(px(-1, 1), H); ctx.closePath();
    var rg = ctx.createLinearGradient(0, hz, 0, H); rg.addColorStop(0, 'rgba(60,95,150,.55)'); rg.addColorStop(1, 'rgba(14,26,44,.9)');
    ctx.fillStyle = rg; ctx.fill();
    ctx.lineCap = 'round';
    // edge lines
    [-1, 1].forEach(function (s) {
      var eg = ctx.createLinearGradient(0, hz, 0, H); eg.addColorStop(0, 'rgba(255,255,255,0)'); eg.addColorStop(1, 'rgba(255,255,255,.85)');
      ctx.strokeStyle = eg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px(s, 60), py(60)); ctx.lineTo(px(s, 1), py(1)); ctx.stroke();
    });
    // lane dashes
    [-.33, .33].forEach(function (l) {
      for (var k = 0; k < 22; k++) {
        var z = 1 + ((k * 2.4 - t * sp) % 52.8 + 52.8) % 52.8, z2 = z + 1;
        var a = Math.min(1, 3.2 / z);
        ctx.strokeStyle = 'rgba(255,255,255,' + a + ')'; ctx.lineWidth = Math.max(.6, 7 / z);
        ctx.beginPath(); ctx.moveTo(px(l, z), py(z)); ctx.lineTo(px(l, z2), py(z2)); ctx.stroke();
      }
    });
    // street lights streaking past
    for (var m = 0; m < lights.length; m++) {
      var L = lights[m]; L.z -= dt * sp * (still ? 0 : 1); if (L.z < .7) L.z += 25.6;
      var z = L.z, z2 = z + .9 + 2.2 / z, x1 = px(L.side * 1.55, z), y1 = hz - gh * .95 / z, x2 = px(L.side * 1.55, z2), y2 = hz - gh * .95 / z2;
      var a2 = Math.min(1, 2.6 / z), lg = ctx.createLinearGradient(x2, y2, x1, y1);
      lg.addColorStop(0, 'rgba(160,205,255,0)'); lg.addColorStop(1, 'rgba(215,232,255,' + a2 + ')');
      ctx.strokeStyle = lg; ctx.lineWidth = Math.max(1, 9 / z); ctx.shadowColor = 'rgba(140,190,255,.9)'; ctx.shadowBlur = 18;
      ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x1, y1); ctx.stroke();
    }
    // oncoming headlights in the left lane
    for (var c = 0; c < cars.length; c++) {
      var C = cars[c]; C.z -= dt * C.v * (still ? 0 : 1); if (C.z < .9) { C.z = rnd(24, 44); C.v = rnd(9, 15); }
      var zc = C.z, ac = Math.min(1, 6 / zc) * Math.min(1, (44 - zc) / 14 + .2), r = Math.max(1.2, 13 / zc);
      [-.78, -.56].forEach(function (lane) {
        var x = px(lane, zc), y = hz + gh * .86 / zc;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.3); ctx.fillStyle = 'rgba(255,255,255,' + ac + ')';
        ctx.shadowColor = 'rgba(190,220,255,1)'; ctx.shadowBlur = r * 7; ctx.fill();
      });
    }
    ctx.shadowBlur = 0;
    if (!still) requestAnimationFrame(draw);
  }
  size(); window.addEventListener('resize', function () { size(); if (still) draw(0); });
  requestAnimationFrame(draw);
})();
