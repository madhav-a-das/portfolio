/* ============ THREE.JS 3D VIEWPORT MANAGER ============ */
(function () {
  "use strict";
  var T = window.THREE;
  if (!T) {
    document.querySelectorAll(".pviz, #heroCore").forEach(function (el) {
      el.classList.add("no3d");
    });
    return;
  }

  var scenes = [];
  function accent() {
    return window.themeName === "light"
      ? { a: 0x0e9c87, v: 0x6453e0 }
      : { a: 0x57e0c9, v: 0x8b7bff };
  }

  function mkLines(geo, role, op) {
    var seg =
      geo.type === "WireframeGeometry" ? geo : new T.WireframeGeometry(geo);
    var col = role === "v" ? accent().v : accent().a;
    var m = new T.LineBasicMaterial({
      color: col,
      transparent: true,
      opacity: op == null ? 0.85 : op,
    });
    var ls = new T.LineSegments(seg, m);
    ls.userData.role = role;
    return ls;
  }

  function mkEdges(geo, role, op) {
    var m = new T.LineBasicMaterial({
      color: role === "v" ? accent().v : accent().a,
      transparent: true,
      opacity: op == null ? 0.9 : op,
    });
    var ls = new T.LineSegments(new T.EdgesGeometry(geo), m);
    ls.userData.role = role;
    return ls;
  }

  function buildEmblem(scene) {
    var g = new T.Group();
    var shellGeo = new T.IcosahedronGeometry(1.18, 1);
    var shell = mkEdges(shellGeo, "a", 0.9);
    var coreMesh = new T.Mesh(
      new T.IcosahedronGeometry(0.62, 0),
      new T.MeshBasicMaterial({
        color: accent().v,
        transparent: true,
        opacity: 0.16,
      }),
    );
    coreMesh.userData.role = "vfill";
    var coreEdges = mkEdges(new T.IcosahedronGeometry(0.62, 0), "v", 0.8);
    g.add(shell);
    g.add(coreMesh);
    g.add(coreEdges);
    var ring = new T.Group();
    for (var i = 0; i < 20; i++) {
      var s = new T.Mesh(
        new T.SphereGeometry(0.035, 8, 8),
        new T.MeshBasicMaterial({ color: accent().a }),
      );
      s.userData.role = "a";
      var ang = (i / 20) * Math.PI * 2,
        rad = 1.6;
      s.position.set(
        Math.cos(ang) * rad,
        (Math.random() - 0.5) * 0.5,
        Math.sin(ang) * rad,
      );
      ring.add(s);
    }
    g.add(ring);
    scene.add(g);
    return {
      group: g,
      dist: 3.6,
      update: function () {
        g.rotation.y += 0.004;
        g.rotation.x += (window.MOUSE.y * 0.35 - g.rotation.x) * 0.05;
        ring.rotation.y -= 0.011;
        ring.rotation.x = 0.4;
        var sc = 1 + Math.sin(performance.now() * 0.0016) * 0.06;
        coreMesh.scale.setScalar(sc);
        coreEdges.scale.setScalar(sc);
      },
    };
  }

  function buildBox(scene) {
    var g = new T.Group();
    var box = mkEdges(new T.BoxGeometry(1.5, 1.5, 1.5), "a", 0.95);
    var node = new T.Mesh(
      new T.SphereGeometry(0.16, 16, 16),
      new T.MeshBasicMaterial({ color: accent().v }),
    );
    node.userData.role = "v";
    g.add(box);
    g.add(node);
    scene.add(g);
    return {
      group: g,
      dist: 3.3,
      update: function () {
        g.rotation.y += 0.009;
        g.rotation.x = 0.5 + Math.sin(performance.now() * 0.0007) * 0.15;
        var t = performance.now() * 0.0011;
        node.position.set(
          Math.sin(t) * 0.45,
          Math.cos(t * 1.3) * 0.45,
          Math.sin(t * 0.7) * 0.45,
        );
      },
    };
  }

  function buildSphere(scene) {
    var g = new T.Group();
    var sph = mkLines(new T.IcosahedronGeometry(1.15, 2), "a", 0.6);
    var inner = mkLines(new T.IcosahedronGeometry(0.72, 1), "v", 0.55);
    g.add(sph);
    g.add(inner);
    scene.add(g);
    return {
      group: g,
      dist: 3.3,
      update: function () {
        g.rotation.y += 0.005;
        g.rotation.x += (window.MOUSE.y * 0.25 - g.rotation.x) * 0.05;
        var sc = 1 + Math.sin(performance.now() * 0.0013) * 0.08;
        sph.scale.setScalar(sc);
        inner.rotation.y -= 0.012;
      },
    };
  }

  function buildKnot(scene) {
    var g = new T.Group();
    var knot = mkLines(new T.TorusKnotGeometry(0.8, 0.26, 90, 10), "v", 0.7);
    var halo = mkLines(new T.TorusKnotGeometry(0.8, 0.26, 90, 10), "a", 0.18);
    halo.scale.setScalar(1.12);
    g.add(knot);
    g.add(halo);
    scene.add(g);
    return {
      group: g,
      dist: 3.1,
      update: function () {
        g.rotation.x += 0.006;
        g.rotation.y += 0.009;
        g.rotation.y += window.MOUSE.x * 0.25 * 0.03;
      },
    };
  }

  var BUILDERS = {
    emblem: buildEmblem,
    box: buildBox,
    sphere: buildSphere,
    knot: buildKnot,
  };

  function addScene(el, kind) {
    if (!T || !el || el.offsetParent === null) {
      if (el) el.classList.add("no3d");
      return;
    }
    var w = el.clientWidth,
      h = el.clientHeight;
    if (w < 4 || h < 4) return;
    var renderer;
    try {
      renderer = new T.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch (e) {
      el.classList.add("no3d");
      return;
    }
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    el.appendChild(renderer.domElement);
    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(50, w / h, 0.1, 100);
    var api = BUILDERS[kind](scene);
    camera.position.z = api.dist || 4;
    var rec = {
      renderer: renderer,
      scene: scene,
      camera: camera,
      api: api,
      el: el,
      visible: true,
    };
    if (window.reduceMotion) {
      api.update();
      renderer.render(scene, camera);
    }
    scenes.push(rec);
    return rec;
  }

  window.recolor3D = function () {
    var ac = accent();
    scenes.forEach(function (rec) {
      rec.scene.traverse(function (obj) {
        if (obj.material && obj.userData && obj.userData.role) {
          var r = obj.userData.role;
          if (r === "a") obj.material.color.setHex(ac.a);
          else if (r === "v" || r === "vfill") obj.material.color.setHex(ac.v);
          obj.material.needsUpdate = true;
        }
      });
      if (window.reduceMotion) rec.renderer.render(rec.scene, rec.camera);
    });
  };

  function initScenes() {
    addScene(document.getElementById("heroCore"), "emblem");
    document.querySelectorAll(".pviz").forEach(function (el) {
      addScene(el, el.getAttribute("data-viz"));
    });
    if (!window.reduceMotion && scenes.length) {
      var io2 = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (e) {
            var rec = scenes.find(function (s) {
              return s.el === e.target;
            });
            if (rec) rec.visible = e.isIntersecting;
          });
        },
        { threshold: 0.05 },
      );
      scenes.forEach(function (rec) {
        io2.observe(rec.el);
      });
      requestAnimationFrame(loop3D);
    }
  }

  function loop3D() {
    for (var i = 0; i < scenes.length; i++) {
      var rec = scenes[i];
      if (rec.visible) {
        rec.api.update();
        rec.renderer.render(rec.scene, rec.camera);
      }
    }
    requestAnimationFrame(loop3D);
  }

  function resize3D() {
    scenes.forEach(function (rec) {
      var w = rec.el.clientWidth,
        h = rec.el.clientHeight;
      if (w > 4 && h > 4) {
        rec.renderer.setSize(w, h, false);
        rec.camera.aspect = w / h;
        rec.camera.updateProjectionMatrix();
      }
    });
  }

  var rt2;
  window.addEventListener("resize", function () {
    clearTimeout(rt2);
    rt2 = setTimeout(resize3D, 200);
  });
  if (document.readyState !== "loading") initScenes();
  else window.addEventListener("DOMContentLoaded", initScenes);
})();
