/* ============ 2D PARTICLE CANVAS TYPOGRAPHY ENGINE ============ */
(function () {
  "use strict";
  var canvas = document.getElementById("heroCanvas");
  if (!canvas) return;

  var ctx = canvas.getContext("2d");
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0,
    H = 0,
    raf = null,
    particles = [],
    nodes = [],
    startTime = 0;

  var PALETTE = {
    dark: {
      a: [87, 224, 201],
      v: [139, 123, 255],
      node: [120, 150, 200],
      nl: 0.1,
      nd: 0.18,
    },
    light: {
      a: [14, 156, 135],
      v: [100, 83, 224],
      node: [70, 90, 135],
      nl: 0.16,
      nd: 0.28,
    },
  };

  function lerpC(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t),
    ];
  }
  function pal() {
    return PALETTE[window.themeName];
  }

  function sampleText() {
    var off = document.createElement("canvas"),
      o = off.getContext("2d");
    off.width = W;
    off.height = H;
    var text = "MADHAV A DAS";
    var fs = Math.min(W * 0.118, 132);
    o.textAlign = "center";
    o.textBaseline = "middle";
    function fits(s) {
      o.font = "700 " + s + 'px "Space Grotesk", sans-serif';
      return o.measureText(text).width <= W * 0.92;
    }
    while (fs > 26 && !fits(fs)) fs -= 2;
    o.font = "700 " + fs + 'px "Space Grotesk", sans-serif';
    o.fillStyle = "#fff";
    o.fillText(text, W / 2, H * 0.46);
    var gap = W < 560 ? 4 : W < 900 ? 5 : 6;
    var data = o.getImageData(0, 0, W, H).data,
      pts = [];
    for (var y = 0; y < H; y += gap) {
      for (var x = 0; x < W; x += gap) {
        if (data[(y * W + x) * 4 + 3] > 130) pts.push({ x: x, y: y });
      }
    }
    return pts;
  }

  function buildParticles(scatter) {
    var pts = sampleText();
    particles.length = 0;
    var p = pal();
    for (var i = 0; i < pts.length; i++) {
      var pt = pts[i];
      var t = Math.max(0, Math.min(1, (pt.x / W - 0.18) / 0.64));
      var col = lerpC(p.a, p.v, t);
      particles.push({
        x: scatter ? Math.random() * W : pt.x,
        y: scatter ? Math.random() * H : pt.y,
        tx: pt.x,
        ty: pt.y,
        ph: Math.random() * Math.PI * 2,
        amp: 0.5 + Math.random() * 1.1,
        spd: 0.6 + Math.random() * 0.8,
        r: 0.9 + Math.random() * 0.9,
        c: "rgba(" + col[0] + "," + col[1] + "," + col[2] + ",",
      });
    }
    if (window.reduceMotion) {
      for (var j = 0; j < particles.length; j++) {
        particles[j].x = particles[j].tx;
        particles[j].y = particles[j].ty;
      }
    }
  }

  window.recolorParticles = function () {
    var p = pal();
    for (var i = 0; i < particles.length; i++) {
      var t = Math.max(0, Math.min(1, (particles[i].tx / W - 0.18) / 0.64));
      var col = lerpC(p.a, p.v, t);
      particles[i].c = "rgba(" + col[0] + "," + col[1] + "," + col[2] + ",";
    }
  };

  function buildNodes() {
    nodes.length = 0;
    var n = W < 700 ? 22 : 38;
    for (var i = 0; i < n; i++) {
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
      });
    }
  }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    W = Math.max(1, Math.floor(rect.width));
    H = Math.max(1, Math.floor(rect.height));
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildParticles(true);
    buildNodes();
    startTime = performance.now();
  }

  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    var t = (now - startTime) / 1000,
      p = pal(),
      nrgb = p.node[0] + "," + p.node[1] + "," + p.node[2];
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!window.reduceMotion) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
      }
    }
    ctx.lineWidth = 1;
    for (var a = 0; a < nodes.length; a++) {
      for (var b = a + 1; b < nodes.length; b++) {
        var dx = nodes[a].x - nodes[b].x,
          dy = nodes[a].y - nodes[b].y,
          d2 = dx * dx + dy * dy;
        if (d2 < 26000) {
          var al = (1 - d2 / 26000) * p.nl;
          ctx.strokeStyle = "rgba(" + nrgb + "," + al.toFixed(3) + ")";
          ctx.beginPath();
          ctx.moveTo(nodes[a].x, nodes[a].y);
          ctx.lineTo(nodes[b].x, nodes[b].y);
          ctx.stroke();
        }
      }
    }
    for (var k = 0; k < nodes.length; k++) {
      ctx.fillStyle = "rgba(" + nrgb + "," + p.nd + ")";
      ctx.beginPath();
      ctx.arc(nodes[k].x, nodes[k].y, 1.1, 0, 6.283);
      ctx.fill();
    }
    var settle = Math.min(1, t / 1.6),
      ease = 1 - Math.pow(1 - settle, 3);
    for (var q = 0; q < particles.length; q++) {
      var pt = particles[q];
      if (!window.reduceMotion) {
        pt.x += (pt.tx - pt.x) * (0.04 + 0.1 * ease);
        pt.y += (pt.ty - pt.y) * (0.04 + 0.1 * ease);
        var jx = Math.cos(t * pt.spd + pt.ph) * pt.amp * ease,
          jy = Math.sin(t * pt.spd * 0.9 + pt.ph) * pt.amp * ease;
        var ddx = pt.x - pt.tx,
          ddy = pt.y - pt.ty,
          near = ddx * ddx + ddy * ddy < 9;
        ctx.fillStyle = pt.c + (0.55 + 0.4 * ease) + ")";
        ctx.beginPath();
        ctx.arc(pt.x + (near ? jx : 0), pt.y + (near ? jy : 0), pt.r, 0, 6.283);
        ctx.fill();
      } else {
        ctx.fillStyle = pt.c + "0.9)";
        ctx.beginPath();
        ctx.arc(pt.tx, pt.ty, pt.r, 0, 6.283);
        ctx.fill();
      }
    }
    raf = requestAnimationFrame(draw);
  }

  function startHero() {
    resize();
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(draw);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startHero).catch(startHero);
    setTimeout(function () {
      if (!raf) startHero();
    }, 400);
  } else {
    startHero();
  }

  window.addEventListener("load", function () {
    resize();
  });
  var rt;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      resize();
    }, 180);
  });
  document.getElementById("regenBtn").addEventListener("click", function () {
    buildParticles(true);
    startTime = performance.now();
  });
})();
