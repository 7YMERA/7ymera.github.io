/* model-kit.js: the small shared 3D stage for the Blender models (assets/models/, made by tools/blender/). Used by /buildings/, the lab reactor and the home street.
 * MK.ready() loads three r128 (if the page has not) plus the glTF loader; MK.load(name) fetches a model once; MK.stage(canvas) makes the renderer, lights and night(). */
(function () {
  'use strict';
  var V = (document.currentScript && (document.currentScript.src.match(/\?v=.*/) || [''])[0]) || '', wait = null, cache = {};
  function js(src, attr) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; for (var k in attr || {}) s.setAttribute(k, attr[k]); s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function three() {
    if (window.THREE) return Promise.resolve();
    var tag = document.querySelector('script[src*="three.min.js"]');   // already on its way: wait for it
    if (tag && document.readyState !== 'complete') return new Promise(function (ok, no) { var n = 0, i = setInterval(function () { if (window.THREE) { clearInterval(i); ok(); } else if (++n > 200) { clearInterval(i); no(); } }, 60); });
    return js('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js', { integrity: 'sha384-CI3ELBVUz9XQO+97x6nwMDPosPR5XvsxW2ua7N1Xeygeh1IxtgqtCkGfQY9WWdHu', crossorigin: 'anonymous' });
  }
  var MK = window.MK = {
    ready: function () { return wait || (wait = three().then(function () { return Promise.all([js('/assets/vendor/GLTFLoader-r128.js' + V), js('/assets/vendor/meshopt_decoder.js' + V)]); })); },
    load: function (name) {
      return cache[name] || (cache[name] = MK.ready().then(function () {
        return new Promise(function (ok, no) {
          var L = new THREE.GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder);
          L.load('/assets/models/' + name + '.glb' + V, function (g) { g.scene.traverse(function (o) { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material.side = THREE.DoubleSide; o.material.shadowSide = THREE.DoubleSide; if (o.material.metalness > .35) o.material.metalness = .35; } }); ok(g); }, undefined, function (e) { delete cache[name]; no(e); });
        });
      }));
    },
    stage: function (cv, o) {
      o = o || {}; var T = THREE, r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }), s = new T.Scene(), c = new T.PerspectiveCamera(o.fov || 30, 1, 1, 6000), span = o.span || 120;
      r.outputEncoding = T.sRGBEncoding; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.shadowMap.autoUpdate = !!o.live;
      var hemi = new T.HemisphereLight(0xffffff, 0xffffff, .7), sun = new T.DirectionalLight(0xffffff, .8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); s.add(hemi, sun, sun.target);
      var A = { bg: new T.Color('#cfe4f8'), sky: new T.Color('#eaf4ff'), gr: new T.Color('#c3b8a4'), sun: new T.Color('#fff0d8') }, B = { bg: new T.Color('#071430'), sky: new T.Color('#5c7dc0'), gr: new T.Color('#14203f'), sun: new T.Color('#9db8f0') };
      s.background = new T.Color();
      var K = { scene: s, cam: c, gl: r, sun: sun, hemi: hemi, n: 0,
        size: function () { var w = cv.clientWidth, h = cv.clientHeight; if (!w) return false; r.setPixelRatio(Math.min(devicePixelRatio || 1, w < 700 ? 1.75 : 1.5)); r.setSize(w, h, false); c.aspect = w / h; c.updateProjectionMatrix(); return true; },
        reach: function (n, at) { at = at || { x: 0, y: 0, z: 0 }; sun.position.set(at.x - n * .9, at.y + n * 1.25, at.z + n * .95); sun.target.position.set(at.x, at.y, at.z); var q = sun.shadow.camera; q.left = q.bottom = -n; q.right = q.top = n; q.near = n * .1; q.far = n * 4; q.updateProjectionMatrix(); sun.shadow.bias = -.0004; sun.shadow.normalBias = n * .0012; r.shadowMap.needsUpdate = true; },
        night: function (n) { K.n = n; s.background.copy(A.bg).lerp(B.bg, n); hemi.color.copy(A.sky).lerp(B.sky, n); hemi.groundColor.copy(A.gr).lerp(B.gr, n); sun.color.copy(A.sun).lerp(B.sun, n); hemi.intensity = .74 - .3 * n; sun.intensity = .86 - .56 * n; if (s.fog) s.fog.color.copy(s.background); },
        glow: function (root, n) { root.traverse(function (m) { if (!m.isMesh) return; var k = m.material.name; if (/^win|^lamp$/.test(k)) { m.material.emissive.set(k === 'lamp' ? '#ffe2a6' : '#ffc66b'); m.material.emissiveIntensity = n * (k === 'lamp' ? 1 : .85); } }); } };
      K.night(0); K.reach(span); return K;
    }
  };
})();
