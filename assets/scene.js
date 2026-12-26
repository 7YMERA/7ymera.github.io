/* KLCC in WebGL. The camera orbits the towers as the page scrolls. three.js comes from cdnjs. */
(function(){
  // ===== SceneTime: the time of day, shared by every page =====
  // SceneTime.set(t): t is 0 (plain day) to 2 (night), 1 is golden hour; continuous. SceneTime.mode('day'|'golden'|'night') tweens there in about 1.2 s. SceneTime.get() reads it.
  // Each change dispatches `scenetime` on document with detail.t. This part needs no WebGL: it also drives the page colours of pages that have no scene.
  var ST=window.SceneTime;
  if(!ST){(function(){
    var t=0,tw=0,subs=[],rm=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function set(v){v=+v;if(v!==v)return t;v=v<0?0:v>2?2:v;if(Math.abs(v-t)<1e-4)return t;t=v;
      for(var i=0;i<subs.length;i++)try{subs[i](t)}catch(e){}
      try{document.dispatchEvent(new CustomEvent('scenetime',{detail:{t:t}}))}catch(e){}return t}
    function mode(n,ms){var to=n==='day'?0:n==='golden'?1:n==='night'?2:+n;if(to!==to)return;to=Math.max(0,Math.min(2,to));
      if(tw){cancelAnimationFrame(tw);tw=0}
      ms=ms==null?1200:ms;var from=t,d=Math.abs(to-from);if(!d)return;ms*=Math.min(1,d/1+.3);
      if(rm||ms<=0){set(to);return}
      var t0=0;(function step(now){if(!t0)t0=now;var k=Math.min(1,(now-t0)/ms);k=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;set(from+(to-from)*k);tw=k<1?requestAnimationFrame(step):0})(performance.now())}
    ST=window.SceneTime={get:function(){return t},set:function(v){if(tw){cancelAnimationFrame(tw);tw=0}return set(v)},mode:mode,_on:function(f){subs.push(f)},nearest:function(){return t<.5?'day':t<1.5?'golden':'night'}};
  })()}
  var CS=document.currentScript; // read now: it is null once the start is deferred
  if(!window.THREE){document.documentElement.classList.remove('gl');return}
  var DEFER=!document.documentElement.hasAttribute('data-flight-only');
  // The page layout for the scene (panels, plate round the name) must not change after the first paint, so `gl` goes on now; start() removes it again if WebGL turns out to be unavailable.
  if(DEFER)document.documentElement.classList.add('gl');
  function start(){
  var T=THREE,root=document.documentElement,cv=document.getElementById('gl');
  // Where this script lives (assets/), so the models load from any page, whatever its folder.
  var BASE=(((CS||document.querySelector('script[src*="scene.js"]')||{}).src)||'').replace(/scene\.js.*$/,'');
  // data-flight-only on <html> (the /flight/ page): no orbit phase and no page around it, just the flight, driven by scroll.
  var ONLY=root.hasAttribute('data-flight-only'),HOMEDS=!!document.getElementById('descent'); // HOMEDS: the front page, where the flight follows the descent
  // ?bg=district: the compact one-mesh KLCC district (assets/city/klcc_district.json, tools/convert-klcc-dae.js) replaces the OSM city and the four landmark models.
  var DIST=!/[?&]bg=osm/.test(location.search); // the district is the map; ?bg=osm swaps in the OpenStreetMap city. In the district, the landmarks are the hand-made models, not the district's own blocky ones.
  // ===== LAYOUT: the one table every position in this file derives from =====
  // LAY.<landmark> = [x, z, rotation.y] in world units (1 unit = 3.42 m); each model stands on y = 0 at that point. Petronas Twin Towers are the origin.
  // The district (default) is a COMPOSED skyline, not the map: Menara KL, Merdeka 118 and The Exchange 106 are brought in to 110-180 units of the towers,
  // all on the far side of the skybridge gap (the side the flight leaves by), at different bearings and depths so their tops do not line up from the opening view.
  // Each landmark's plot is cleared in the district at load time (CLEAR, below). ?bg=osm keeps the real map positions.
  // Everything else is derived from LAY: model calls, LCUT, glow zones, BEAC, beacons, crease lines, sign, gyros, rail, labels, director shots and flight waypoints
  // (their (u,w) coordinates come from UW(), the gap frame defined by the flight code).
  // CROWN = where each model's crown/spire axis stands, in model-local x,z (before rotation), so the lights and glow follow the model when LAY changes.
  var LAY=/[?&]bg=osm/.test(location.search)?{klcc:[0,0,0],kl:[-95,-70,0],mer:[-10,-95,-.5],ex:[60,-125,.4]}:{klcc:[0,0,0],kl:[-134,9,0],mer:[-124,-83,-.5],ex:[38,-129,.4]};
  var CROWN={klcc:[0,0],kl:[0,0],mer:[8.4,-8.5],ex:[3.9,-7.8]};
  function lp(k,lx,lz){var L=LAY[k],c=Math.cos(L[2]),s=Math.sin(L[2]);return [L[0]+lx*c+lz*s,L[1]-lx*s+lz*c]} // a model-local point in world x,z
  function crown(k){return lp(k,CROWN[k][0],CROWN[k][1])}
  var renderer;
  try{renderer=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'low-power'})}catch(e){root.classList.remove('gl');return}
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Film grain and edge vignette: two fixed, pointer-less layers just above the canvas (see the end of scene.css). The grain tile is drawn once here.
  (function(){
    var dpr=Math.min(2,Math.max(1,Math.round(devicePixelRatio||1))),TS=180*dpr; // one noise pixel per device pixel
    function tile(rgb,amax){var c=document.createElement('canvas');c.width=c.height=TS;var x=c.getContext('2d'),d=x.createImageData(TS,TS),i,r=7;
      for(i=0;i<d.data.length;i+=4){r=(r*16807)%2147483647;var n=r/2147483647;d.data[i]=rgb[0];d.data[i+1]=rgb[1];d.data[i+2]=rgb[2];d.data[i+3]=Math.round(n*n*amax)}
      x.putImageData(d,0,0);return 'url('+c.toDataURL('image/png')+')'}
    try{root.style.setProperty('--grain-l',tile([20,60,140],38));root.style.setProperty('--grain-d',tile([150,200,255],26))}catch(e){}
    ['fx-grain','fx-vig'].forEach(function(id){if(document.getElementById(id))return;var e=document.createElement('div');e.id=id;e.setAttribute('aria-hidden','true');cv.parentNode.insertBefore(e,cv.nextSibling)})
  })();
  var scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.3,1600);
  var M={},C={},mats=[];
  function css(n){return getComputedStyle(root).getPropertyValue(n).trim()}
  function col(k){return new T.Color(C[k])}
  function readColors(){C.line=css('--fx');['far','mid','near','glass','orb','ring','sky1','sky2'].forEach(function(k){C[k]=css('--'+k)});
    var dk=root.getAttribute('data-theme')==='dark'; // night: darker silhouettes and a warm haze (--n-*, --sky3, --sky-mid in scene.css); day: the same colours as always
    C.ground=dk?css('--n-ground'):C.mid;C.glass2=dk?css('--n-glass'):C.near;C.skyM=dk?css('--sky-mid'):C.sky2;C.sky3=dk?css('--sky3'):C.sky2;
    if(dk){C.far=css('--n-far');C.mid=css('--n-mid');C.near=css('--n-near')}}
  readColors();
  function mat(role,opts){var m=new T.MeshLambertMaterial(Object.assign({flatShading:true},opts||{}));m.userData.role=role;m.onBeforeCompile=function(sh){toon(sh)};mats.push(m);return m}
  function bands(){var w=8,h=64,d=new Uint8Array(w*h*4),y,x,p;
    for(y=0;y<h;y++){var v=(y>=8&&y<14)?255:0;for(x=0;x<w;x++){p=(y*w+x)*4;d[p]=d[p+1]=d[p+2]=v;d[p+3]=255}}
    var t=new T.DataTexture(d,w,h,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}
  var tex=bands();
  var tower=mat('near',{emissiveMap:tex,emissive:0xffffff}),towerB=mat('near'),podium=mat('mid'),city=mat('mid'),cityF=mat('far'),ground=mat('ground'),glassM=mat('ring',{emissive:0xffffff,emissiveIntensity:.5});
  var orbM=mat('orb'),ringM=new T.MeshBasicMaterial({color:C.ring});
  var amb=new T.AmbientLight(0xffffff,.75),sun=new T.DirectionalLight(0xffffff,.8);sun.position.set(80,140,60);scene.add(amb,sun);
  // Three flat tones per face (lit / mid / shade, picked by the face normal against one fixed light) and height-aware haze, both in the existing materials' shaders.
  // The tones are derived from each material's role colour, so the themes and the golden hour keep working. The haze fades towards the CSS sky gradient itself (uSky1/uSky2 at this pixel's screen height), so geometry melts into the sky with no seam.
  var TU={uLight:{value:new T.Vector3(-.42,.74,.52).normalize()},uSunC:{value:sun.color},uLitMul:{value:new T.Vector3(1,1,1)},uLitMix:{value:.7},uShadeMul:{value:new T.Vector3(.4,.6,.95)},uMidMul:{value:new T.Vector3(1,1,1)},
    uSky1:{value:new T.Color()},uSky2:{value:new T.Color()},uSky3:{value:new T.Color()},uStop:{value:1},uRes:{value:new T.Vector2(1,1)},uHazeK:{value:.7},uSunAmt:{value:.5},uEdge:{value:new T.Vector2(620,1250)},uLitC:{value:new T.Color(.97,.99,1)},uWrap:{value:0},uGold:{value:0},uGlint:{value:0}};
  var GLSL=window.SCENE_GLSL; // the shader text lives in assets/scene-glsl.js (loaded just before this file), so it can be read and edited as GLSL
  function toon(sh){
    for(var k in TU)sh.uniforms[k]=TU[k];
    sh.vertexShader=sh.vertexShader.replace('void main() {','varying vec3 vWP;\nvoid main() {').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n \n#ifdef USE_INSTANCING\n vWP=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;\n#else\n vWP=(modelMatrix*vec4(transformed,1.0)).xyz;\n#endif');
    sh.fragmentShader=sh.fragmentShader.replace('void main() {','varying vec3 vWP;uniform vec3 uLight,uSunC,uLitMul,uShadeMul,uMidMul,uSky1,uSky2,uSky3,uLitC;uniform float uStop,uWrap,uGold,uGlint;uniform float uLitMix,uHazeK,uSunAmt;uniform vec2 uRes,uEdge;float gFlat=0.0;\nvoid main() {')
      .replace('#include <aomap_fragment>',GLSL.toonShade)
      .replace('#include <fog_fragment>',GLSL.toonHaze);
    return sh}
  var g=new T.Group();scene.add(g);
  var H=132;
  // Fallback tower, used only if klcc.json can't load: stepped octagons turned 22.5deg so the plan reads as a star
  function procedural(){
  // KLCC: stepped octagons, each step turned 22.5deg so the plan reads as a star
  function klcc(x){
    var h=0,steps=[[11,12,16],[10.4,11,14],[9.8,10.4,14],[9,9.8,12],[8.2,9,12],[7.2,8.2,11],[6,7.2,10],[4.6,6,9],[3.2,4.6,8]];
    steps.forEach(function(s,i){var m=new T.Mesh(new T.CylinderGeometry(s[0],s[1],s[2],8,1),i%3===1?towerB:tower);
      m.rotation.y=(i%2)*Math.PI/8;m.position.set(x,h+s[2]/2,0);g.add(m);h+=s[2]});
    var sp=new T.Mesh(new T.ConeGeometry(1.8,22,6),glassM);sp.position.set(x,h+11,0);g.add(sp);
    var tip=new T.Mesh(new T.CylinderGeometry(.25,.25,16,5),glassM);tip.position.set(x,h+30,0);g.add(tip);
    return h}
  klcc(-16);klcc(16);
  // skybridge, two angled legs
  var br=new T.Mesh(new T.BoxGeometry(24,3,4),glassM);br.position.set(0,H*.45,0);g.add(br);
  [-1,1].forEach(function(s){var l=new T.Mesh(new T.BoxGeometry(1.2,22,1.2),towerB);l.position.set(s*6,H*.45-11,0);l.rotation.z=s*.55;g.add(l)});
  // podium and mall
  var pd=new T.Mesh(new T.BoxGeometry(110,7,54),podium);pd.position.set(0,3.5,0);g.add(pd);
  var pd2=new T.Mesh(new T.BoxGeometry(70,5,34),podium);pd2.position.set(0,9.5,30);g.add(pd2);
  }
  // The real model: a SketchUp export of the Petronas Towers, converted by tools/convert-obj.py into assets/city/klcc.json
  function b64(str,Type){var bin=atob(str),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Type(u.buffer)}
  var SC=H/444.138; // one scale for every landmark, so their real heights compare truthfully
  var bodyM=mat('near',{side:T.DoubleSide}),glassModelM=mat('glass2',{side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:.3});
  // Front page: the city is not on screen until the end of the descent, so the heavy loads (the district 1.6 MB, the landmark models) wait for the first drawn frame and then
  // go one per idle slot, instead of ~3.5 MB of JSON being parsed and meshed in the first seconds. Other pages show the skyline from the first view, so they load at once.
  var LATER=[],laterOn=false;
  function later(f){if(!HOMEDS||laterOn)f();else LATER.push(f)}
  function startLater(){if(laterOn)return;var ric=window.requestIdleCallback||function(f){return setTimeout(f,60)};
    function step(){var f=LATER.shift();if(!f){laterOn=true;return}f();ric(step,{timeout:1500})}
    ric(step,{timeout:1500})}
  function loadModel(url,x,z,ry,bm,fallback,done,y0){
    fetch(url).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
      var pos=b64(d.positions,Float32Array),out=new T.Group();
      [['body',bm],['glass',glassModelM]].forEach(function(p){
        var geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setIndex(new T.BufferAttribute(b64(d[p[0]],Uint16Array),1));
        geo.computeVertexNormals();out.add(new T.Mesh(geo,p[1]))});
      out.scale.setScalar(SC);out.position.set(x,y0||0,z);out.rotation.y=ry;g.add(out);if(done)done(out);recolor();need=true;if(HOMEDS&&shown&&!raf)warmFrame();
    }).catch(function(){if(fallback)fallback();recolor();need=true});
  }
  if(!DIST){
  loadModel(BASE+'city/klcc.json',LAY.klcc[0],LAY.klcc[1],LAY.klcc[2],bodyM,procedural,klccEdges);          // Petronas Twin Towers (SketchUp export, see tools/convert-obj.py)
  loadModel(BASE+'city/menara_kl.json',LAY.kl[0],LAY.kl[1],LAY.kl[2],bodyM,null,function(){g.remove(kl)}); // Menara KL; replaces the stand-in cylinder tower below once loaded
  loadModel(BASE+'city/merdeka118.json',LAY.mer[0],LAY.mer[1],LAY.mer[2],bodyM,null,merEdges);
  loadModel(BASE+'city/exchange106.json',LAY.ex[0],LAY.ex[1],LAY.ex[2],bodyM,null,exEdges);   // The Exchange 106, cropped and simplified (tools/convert-dae-crop.py)  // Merdeka Maybank Tower (formerly Merdeka PNB 118; SketchUp Collada, see tools/convert-dae.py)
  }
  // In the district, the two landmarks baked into its mesh were welded coarsely and have holes: draw the full-detail models over them (1 % larger, so they sit just outside).
  var nightLines=[],lineMats=[],curLines=0; // curLines: how much of the night creases show (0 to 1, from SceneTime)
  // The long creases are only drawn at night, and finding them (EdgesGeometry over every landmark mesh) took about 1.1 s of main thread at load. So the work is queued
  // per mesh and run one mesh per task, and only once it is needed: at once when the page is (or turns) dark, otherwise as idle warm-up long after load (see sciStyle and warmEdges).
  var edgeJobs=[],edgeTimer=0,edgesWanted=false;
  function pumpEdges(){
    if(edgeTimer||!edgeJobs.length)return;
    edgeTimer=setTimeout(function(){edgeTimer=0;var j=edgeJobs.shift();j[0](j[1],j[2]);need=true;pumpEdges()},0)}
  function edgesFor(color,minLen,op){ // night-only lines along a landmark's long creases (Merdeka ice white, Petronas warm white, The Exchange pale cyan)
    var lm=new T.LineBasicMaterial({color:color,transparent:true,opacity:op,blending:T.AdditiveBlending,depthWrite:false});lineMats.push({m:lm,op:op});lm.opacity=op*curLines;
    function build(m,out){var eg=new T.EdgesGeometry(m.geometry,42),pa=eg.attributes.position.array,keep=[],SCm=out.scale.x||1;
      for(var e=0;e<pa.length;e+=6){var ex=pa[e+3]-pa[e],ey=pa[e+4]-pa[e+1],ez=pa[e+5]-pa[e+2];if(Math.sqrt(ex*ex+ey*ey+ez*ez)*SCm>minLen)keep.push(pa[e],pa[e+1],pa[e+2],pa[e+3],pa[e+4],pa[e+5])}
      var kg=new T.BufferGeometry();kg.setAttribute('position',new T.Float32BufferAttribute(keep,3));var ln=new T.LineSegments(kg,lm);ln.scale.set(1.006,1,1.006);ln.visible=curLines>.01;ln.renderOrder=3;m.parent.add(ln);nightLines.push(ln)}
    return function(out){var ms=[];out.traverse(function(m){if(m.isMesh)ms.push(m)});ms.forEach(function(m){edgeJobs.push([build,m,out])});if(edgesWanted)pumpEdges()}}
  function warmEdges(){edgesWanted=true;pumpEdges()}
  var merEdges=edgesFor(0xd4e9ff,24,.4),klccEdges=edgesFor(0xffe7b0,14,.55),exEdges=edgesFor(0xa8ecff,16,.7);
  // Bukit Nanas Forest Eco Park real 3D hill elevation beneath Menara KL (DIST mode)
  var KL_Y=DIST?22:0;
  // In the district all four landmarks are the hand-made models (the district's own baked Menara KL is cleared out below, see CLEAR/BAKED).
  if(DIST){later(function(){loadModel(BASE+'city/klcc.json',LAY.klcc[0],LAY.klcc[1],LAY.klcc[2],bodyM,null,klccEdges)});later(function(){loadModel(BASE+'city/menara_kl.json',LAY.kl[0],LAY.kl[1],LAY.kl[2],bodyM,null,null,KL_Y)});
    later(function(){loadModel(BASE+'city/merdeka118.json',LAY.mer[0],LAY.mer[1],LAY.mer[2],bodyM,null,merEdges)});later(function(){loadModel(BASE+'city/exchange106.json',LAY.ex[0],LAY.ex[1],LAY.ex[2],bodyM,null,exEdges)})}
  // Natural Klang Valley terrain grid (96x96 non-uniform world mesh):
  // - Flat urban core so every building & pier sits flush
  // - Real 3D Bukit Nanas hill rising organically to y = 22.8 under Menara KL
  // - Surrounding Titiwangsa mountain rim sculpted from real Sahne.obj heightfield (assets/city/terrain_h.json)
  function bukitH(x,z,ridgeN){
    if(!DIST)return 0;
    var dx=(x-LAY.kl[0])/44,dz=(z-LAY.kl[1])/38,d=Math.hypot(dx,dz);
    if(d>=1.08)return 0;
    if(d<=.22)return KL_Y+.8;
    var t=(d-.22)/.86;t=t*t*(3-2*t);
    var crag=1+.14*Math.sin(Math.atan2(dz,dx)*4+.8)+.1*Math.cos(x*.09-z*.08)+(ridgeN||0)*.22;
    return Math.max(0,(KL_Y+.8)*(1-t)*Math.min(1.12,crag));
  }
  function hillFrom(x,z){var a=(Math.atan2(z,x)-Math.atan2(-330,-610)+3*Math.PI)%(2*Math.PI)-Math.PI;return 640+330*Math.exp(-a*a/.5184)} // where the range begins: further out round the airport (tools/plan-city.py: hillStart)
  // THE COAST: past KLIA the land runs out into the Selat Melaka. coastD = distance out to sea (negative on land); the ground shader has the same line (scene-glsl.js: cd). coastK flattens the hills on the way there.
  function coastD(x,z){var q=x*.5-z*.866;return -.866*x-.5*z-905+14*Math.sin(q*.011+1)+6*Math.sin(q*.031)}
  function coastK(x,z){if(Math.hypot(x+538,z+807)<64)return 0;var t=clamp((coastD(x,z)+170)/150,0,1);return 1-t*t*(3-2*t)}
  var grN=96,grR=1350,grGeo=null,gr=(function(){
    var pos=[],idx=[],ix,iz;
    function mapC(u){var s=u<0?-1:1;return s*grR*Math.pow(Math.abs(u),1.22)}
    for(iz=0;iz<=grN;iz++){
      var vz=mapC((iz/grN)*2-1);
      for(ix=0;ix<=grN;ix++){
        var vx=mapC((ix/grN)*2-1),rad=Math.hypot(vx,vz),y=bukitH(vx,vz,0);
        var h0=hillFrom(vx,vz);if(rad>h0){
          var hK=Math.min(1,(rad-h0)/420);hK=hK*hK*(3-2*hK);
          var ang=Math.atan2(vz,vx),ridge=Math.sin(ang*3+.6)*16+Math.cos(ang*5-1.1)*11+Math.sin(vx*.008+vz*.006)*14;
          y=Math.max(y,(26+ridge)*hK*coastK(vx,vz));
        }
        pos.push(vx,y,vz);
      }
    }
    for(iz=0;iz<grN;iz++)for(ix=0;ix<grN;ix++){
      var a=iz*(grN+1)+ix,b=a+1,c=a+(grN+1),d0=c+1;
      idx.push(a,c,b,b,c,d0);
    }
    grGeo=new T.BufferGeometry();grGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));grGeo.setIndex(idx);grGeo.computeVertexNormals();
    var m=new T.Mesh(grGeo,ground);m.position.y=-.2;return m;
  })();
  g.add(gr);
  if(DIST){var seaFar=new T.Mesh(new T.PlaneGeometry(2600,5200),ground);seaFar.rotation.set(-Math.PI/2,0,Math.PI/6);seaFar.position.set(-.866*2210,-.6,-.5*2210);g.add(seaFar)} // open water beyond the edge of the terrain grid
  // Stylized tropical forest canopy trees across Bukit Nanas hill slopes & open KLCC Park perimeter
  // They come from the master plan (assets/city/plan-3.json, made by tools/plan-city.py, with Putrajaya by tools/plan-landmarks.py) with the infill blocks and the traffic: see cityPlan() below.
  var treeM=mat('tree'),treeInst=null;
  var hillRidge=function(){return 0}; // the hill's crags once terrain_h.json is in: the trees stand on the same surface
  // Upgrade outer Titiwangsa Range & Bukit Nanas micro-ridges from baked Sahne.obj heightfield (6.7 KB)
  later(function(){
    fetch(BASE+'city/terrain_h.json').then(function(r){return r.ok?r.json():null}).then(function(hd){
      if(!hd||!hd.data||!grGeo)return;
      var raw=b64(hd.data,Uint8Array),w=hd.w,h=hd.h;
      function sampleH(x,z){
        var u=clamp((x+grR)/(grR*2),0,.999)*(w-1),v=clamp((z+grR)/(grR*2),0,.999)*(h-1);
        var x0=u|0,y0=v|0,x1=Math.min(w-1,x0+1),y1=Math.min(h-1,y0+1),fx=u-x0,fy=v-y0;
        var a=raw[y0*w+x0],b=raw[y0*w+x1],c=raw[y1*w+x0],d0=raw[y1*w+x1];
        return ((a+(b-a)*fx)*(1-fy)+(c+(d0-c)*fx)*fy)/255;
      }
      var pa=grGeo.attributes.position.array;
      for(var i=0;i<pa.length;i+=3){
        var vx=pa[i],vz=pa[i+2],rad=Math.hypot(vx,vz),hs=sampleH(vx,vz);
        var y=bukitH(vx,vz,(hs-.45));
        var h0=hillFrom(vx,vz);if(rad>h0){
          var hK=Math.min(1,(rad-h0)/420);hK=hK*hK*(3-2*hK);
          y=Math.max(y,(12+hs*86)*hK*coastK(vx,vz));
        }
        pa[i+1]=y;
      }
      grGeo.attributes.position.needsUpdate=true;grGeo.computeVertexNormals();
      hillRidge=function(x,z){return sampleH(x,z)-.45};if(treeInst)treeInst.place();
      need=true;if(HOMEDS&&shown&&!raf)warmFrame();
    }).catch(function(){});
  });
  // city ring
  var s=11;function rnd(){s=(s*9301+49297)%233280;return s/233280}
  var i;
  // The city: real OpenStreetMap buildings of central Kuala Lumpur (tools/convert-city.py), centred on KLCC, standing on the Klang Valley basin floor.
  // Windows come from two facade textures laid on the walls in the shader: a glass grid by day, lit offices at night.
  var loader=new T.TextureLoader();
  function wrapTex(t){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
  function planTex(t){t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.flipY=false;t.anisotropy=8;return t} // the streets, water and green as distance fields, so their edges stay sharp at any height
  // Where a building has a spire or a bare shaft, no rooms light up above (or below) these heights: [x, z, radius, light up to y] and the lowest lit y. Landmarks: Petronas, Merdeka 118, The Exchange 106, Menara KL.
  var LCUT=(function(){var P=crown('klcc'),Mr=crown('mer'),Ex=crown('ex'),Kl=crown('kl');return [[P[0],P[1],34,106],[Mr[0],Mr[1],24,154],[Ex[0],Ex[1],28,122],[Kl[0],Kl[1],9,99+KL_Y]]})(); // derived from LAY: [crown x, z, radius, light up to y]
  var cityU={uCut:{value:LCUT.map(function(c){return new T.Vector4(c[0],c[1],c[2],c[3])})},uLo:{value:[-1,-1,-1,78+KL_Y]},uNight:{value:0},uTime:{value:0},uRain:{value:0},uGoldF:{value:0},uDay:{value:wrapTex(loader.load(BASE+'city/facade_glass.jpg'))},uNightTex:{value:wrapTex(loader.load(BASE+'city/facade_night.jpg'))},uPlan:{value:planTex(loader.load(BASE+'city/plan-3.png'))},uRegion:{value:planTex(loader.load(BASE+'city/plan-3-region.png'))}};
  // Facade shader: windows on the walls, in world space, so every building (the OSM city and the landmark models alike) shows its floors.
  function facade(m,glass,land){
    m.onBeforeCompile=function(sh){
      sh.uniforms.uNight=cityU.uNight;sh.uniforms.uCut=cityU.uCut;sh.uniforms.uLo=cityU.uLo;sh.uniforms.uDay=cityU.uDay;sh.uniforms.uNightTex=cityU.uNightTex;sh.uniforms.uPlan=cityU.uPlan;sh.uniforms.uRegion=cityU.uRegion;sh.uniforms.uLand={value:land?1:0};sh.uniforms.uGlass={value:glass?1:0};sh.uniforms.uTime=cityU.uTime;sh.uniforms.uRain=cityU.uRain;sh.uniforms.uGoldF=cityU.uGoldF;
      toon(sh);
      sh.fragmentShader=sh.fragmentShader.replace('void main() {',GLSL.facadeHead)
        .replace('#include <emissivemap_fragment>',GLSL.facadeBody)};
    return m}
  var cityM=facade(mat('mid',DIST?{side:T.DoubleSide}:{}));
  facade(bodyM); // all four landmarks share one material and the facade shader, so none is bluer than the rest
  facade(glassModelM,1); // their glass parts too (they were a flat cyan at night); the ground takes the shader for its real PBR terrain & street glow
  facade(ground,0,1);
  // THE LANDMARKS FROM /buildings/ (assets/city/landmarks-2.json, made by tools/blender/landmarks.py), true to the same scale: [x, z, turn, height, plot radius to clear].
  var SEAW=-2.0944; // facing the sea
  var MARKS={sas:[-91,210,Math.PI/2,.12,26],medan:[-32,216,-Math.PI/2,.12,17],bnm:[-100,163,Math.PI/2,.12,19],putra:[332,508,Math.PI/2,.75,20],pjaya:[384,505,0,.1,0],rumpun:[232,452,.35,.12,24],rumah:[-742,-451,SEAW,.1,20],reactor:[-698,-553,SEAW,.3,62],ipoh:[-528,-686,-2.97,.12,42],penang:[-538,-807,SEAW,.12,36]},STACKS=[[-663.3,-605.9],[-644.5,-633.7]]; // STACKS: the two cooling towers (landmarks.py: reactor), for their steam
  var PLOTS=Object.keys(MARKS).map(function(k){return [MARKS[k][0],MARKS[k][1],MARKS[k][4]]}).concat([[-126,190,20]],STACKS.map(function(s){return [s[0],s[1],20]}));
  function onPlot(x,z,m){for(var i=0;i<PLOTS.length;i++)if(Math.hypot(x-PLOTS[i][0],z-PLOTS[i][1])<PLOTS[i][2]+(m||0))return true;return false}
  // ---- CLEARING THE PLOTS (district only) ----
  var CLEAR=[['klcc',12.5,12.7,45],['kl',0,0,44],['mer',-2.3,1.9,59],['ex',-.1,-1.7,33]],BAKED=[[-217.4,303.3,59],[157.4,304.7,37],[-221.3,181.6,12],[-20,-115,9]].concat(DIST?PLOTS:[]);
  function clearPlots(pos,ix){ // pos in metres (the mesh is scaled by SC afterwards)
    var circ=CLEAR.map(function(c){var p=lp(c[0],c[1],c[2]);return [p[0]/SC,p[1]/SC,c[3]/SC]}).concat(BAKED.map(function(c){return [c[0]/SC,c[1]/SC,c[2]/SC]})),
      nV=pos.length/3,nT=ix.length/3,par=new Int32Array(nV),t,k,c;
    for(k=0;k<nV;k++)par[k]=k;
    function f(a){while(par[a]!==a){par[a]=par[par[a]];a=par[a]}return a}
    for(t=0;t<nT;t++){var a=f(ix[t*3]);k=f(ix[t*3+1]);if(k!==a)par[k]=a;c=f(ix[t*3+2]);a=f(ix[t*3]);if(c!==a)par[c]=a}
    var x0=new Float32Array(nV).fill(1e9),x1=new Float32Array(nV).fill(-1e9),z0=new Float32Array(nV).fill(1e9),z1=new Float32Array(nV).fill(-1e9),rootHit=new Uint8Array(nV),hit=new Uint8Array(nT),i3;
    for(t=0;t<nT;t++){var r=f(ix[t*3]),inside=false,mx=0,mz=0;
      for(k=0;k<3;k++){i3=ix[t*3+k]*3;var px=pos[i3],pz=pos[i3+2];mx+=px/3;mz+=pz/3;if(px<x0[r])x0[r]=px;if(px>x1[r])x1[r]=px;if(pz<z0[r])z0[r]=pz;if(pz>z1[r])z1[r]=pz;
        for(c=0;c<circ.length;c++){var dx=px-circ[c][0],dz=pz-circ[c][1];if(dx*dx+dz*dz<circ[c][2]*circ[c][2])inside=true}}
      for(c=0;c<circ.length;c++){var ex=mx-circ[c][0],ez=mz-circ[c][1];if(ex*ex+ez*ez<circ[c][2]*circ[c][2])inside=true}
      if(!inside){var wx=mx*SC,wz=mz*SC;if(Math.abs(wx+78-26*Math.sin(wz*.0085)-11*Math.cos(wz*.021)-52*Math.exp(-Math.pow((wz+108)/48,2)))<9)inside=true} // nothing stands in the Klang River
      if(inside){hit[t]=1;rootHit[r]=1}}
    // Roofs are often separate pieces that only rest on their walls. When a block is dropped, any piece that does not reach the ground and sits over that block goes with it,
    // so no roof is left floating over a cleared plot.
    var y0=new Float32Array(nV).fill(1e9),gone=[],v;
    for(v=0;v<nV;v++){var rv=f(v);if(pos[v*3+1]<y0[rv])y0[rv]=pos[v*3+1]}
    function small(q){return Math.max(x1[q]-x0[q],z1[q]-z0[q])<300}
    for(v=0;v<nV;v++)if(par[v]===v&&rootHit[v]&&small(v)&&x1[v]>=x0[v])gone.push(v);
    for(v=0;v<nV;v++)if(par[v]===v&&!rootHit[v]&&x1[v]>=x0[v]&&y0[v]>4&&small(v)){var cx=(x0[v]+x1[v])/2,cz=(z0[v]+z1[v])/2;
      for(k=0;k<gone.length;k++){var gq=gone[k];if(cx>x0[gq]-3&&cx<x1[gq]+3&&cz>z0[gq]-3&&cz<z1[gq]+3){rootHit[v]=1;break}}}
    var keep=[];
    for(t=0;t<nT;t++){var q=f(ix[t*3]);if(hit[t]||(rootHit[q]&&small(q)))continue;keep.push(ix[t*3],ix[t*3+1],ix[t*3+2])}
    return new Uint16Array(keep)}
  var cityMesh=null;
  later(function(){fetch(BASE+(DIST?'city/klcc_district.json':'city/kl_city.json')).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
    var q=new Int16Array(b64(d.positions,Uint8Array).buffer),pos=new Float32Array(q.length);for(var k=0;k<q.length;k++)pos[k]=q[k]*d.scale;
    var geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));var ix=b64(d.indices,Uint16Array);
    if(DIST)ix=clearPlots(pos,ix); // make room: the landmarks' plots, and the district's own coarse landmarks, are cut out of the mesh
    geo.setIndex(new T.BufferAttribute(ix,1));
    geo.computeVertexNormals(); // keep indexed: toon/facade compute flat face normals per fragment via dFdx/dFdy(vWP), cutting vertex RAM ~3x
    cityMesh=new T.Mesh(geo,cityM);cityMesh.scale.setScalar(SC);g.add(cityMesh);need=true;if(HOMEDS&&shown&&!raf)warmFrame();
  }).catch(function(){})});
  // KL Tower stand-in (?bg=osm only; the district always loads the hand-made model)
  var kl=new T.Group();kl.position.set(LAY.kl[0],0,LAY.kl[1]);
  if(!DIST){
    var shaft=new T.Mesh(new T.CylinderGeometry(2,3.4,120,8),towerB);shaft.position.y=60;
    var pod=new T.Mesh(new T.CylinderGeometry(9,6,9,10),glassM);pod.position.y=118;
    var ant=new T.Mesh(new T.CylinderGeometry(.3,1,50,6),towerB);ant.position.y=148;
    kl.add(shaft,pod,ant);g.add(kl);
  }
  // orb and ring
  var orb=new T.Group();orb.position.set(-57,230,131);
  orb.add(new T.Mesh(new T.SphereGeometry(12,18,14),orbM));
  var ring=new T.Mesh(new T.TorusGeometry(21,1.1,6,40),ringM);ring.rotation.x=1.25;ring.rotation.y=.3;orb.add(ring);g.add(orb);
  // drifting specks
  var sp=new T.BufferGeometry(),pts=[];for(i=0;i<90;i++)pts.push((rnd()-.5)*500,20+rnd()*220,(rnd()-.5)*500);
  sp.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  var specks=new T.Points(sp,new T.PointsMaterial({size:2.2,color:C.ring,transparent:true,opacity:.7}));scene.add(specks);
  // Sci-fi layer: a light beam and halo on each landmark, glowing links between the crowns with a pulse running along each,
  // and a radar ring that sweeps out from the Petronas Towers. Light mode uses normal blending, dark mode adds the light on.
  var KU=3.42; // metres per world unit (Petronas Towers 132 units = about 452 m)
  var LM=[
    {name:'Petronas Twin Towers',real:452,top:new T.Vector3(crown('klcc')[0],134,crown('klcc')[1]),cta:'Check out my Portfolio ↗',href:'/portfolio/'},
    {name:'Merdeka 118',real:679,top:new T.Vector3(crown('mer')[0],194,crown('mer')[1]),cta:'Projects & Specs ↗',href:'/#projects'},
    {name:'Menara Kuala Lumpur',real:421,top:new T.Vector3(crown('kl')[0],(DIST?127:130)+KL_Y,crown('kl')[1]),cta:'Notes & Write-ups ↗',href:'/notes/'},
    {name:'The Exchange 106',real:445,top:new T.Vector3(crown('ex')[0],DIST?132:136,crown('ex')[1]),cta:'Open the Lab ↗',href:'/lab/'}]; // tops derived from LAY (crown axis, height as before)
  // Labels only (no beam or halo): the places the longer flight passes. near = how close the drone must be before the label shows.
  function mk(k,n,real,y,cta,href){var m=MARKS[k];return {name:n,real:real,top:new T.Vector3(m[0],y,m[1]),cta:cta,href:href,near:210}}
  var LMX=!DIST?[]:[mk('sas','Bangunan Sultan Abdul Samad',41,14,'Buildings I love ↗','/buildings/#sas'),mk('medan','Medan Pasar & Pasar Seni',14,8,'Buildings I love ↗','/buildings/#medan'),mk('bnm','Bank Negara',58,20,'Buildings I love ↗','/buildings/#bnm'),
    mk('putra','Masjid Putra',116,36,'Buildings I love ↗','/buildings/#putra'),mk('rumpun','Rumah Rumpun (my idea)',45,20,'Cycle to the roof ↗','/buildings/#rumpun'),{name:'KLIA',real:130,top:new T.Vector3(-642,46,-193),cta:'Departures: my sites ↗',href:'/sites/',near:330},
    mk('rumah','Kampung houses',8,6,'Buildings I love ↗','/buildings/#rumah'),mk('reactor','The reactor by the sea',92,30,'Run one in the Lab ↗','/lab/#reactor'),mk('ipoh','Ipoh Town Hall',20,9,'Buildings I love ↗','/buildings/#ipoh'),mk('penang','Penang City Hall',18,9,'Buildings I love ↗','/buildings/#penang')];
  LMX.forEach(function(l){if(l.name!=='KLIA')return;l.top.set(-610-112*.5+80*.866,46,-330+112*.866+80*.5)});
  var HT=LM.concat(LMX);
  var fx=[],fxGroup=new T.Group();scene.add(fxGroup);
  function fade(){var w=4,h=64,d=new Uint8Array(w*h*4),y,x,p;
    for(y=0;y<h;y++){var f=y/(h-1),v=Math.round(255*(f<.35?1-(1-.604)*(f/.35):.604*(1-(f-.35)/.65)));
      for(x=0;x<w;x++){p=(y*w+x)*4;d[p]=d[p+1]=d[p+2]=v;d[p+3]=255}}
    var t=new T.DataTexture(d,w,h,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}
  var fadeTex=fade();
  function fxMat(opts){var m=new T.MeshBasicMaterial(Object.assign({transparent:true,depthWrite:false,side:T.DoubleSide},opts));fx.push(m);return m}
  var beamM=fxMat({alphaMap:fadeTex}),haloM=fxMat({}),radarM=fxMat({});
  var halos=[];
  LM.forEach(function(l){
    var beam=new T.Mesh(new T.CylinderGeometry(.45,.45,90,10,1,true),beamM);beam.position.set(l.top.x,l.top.y+45,l.top.z);fxGroup.add(beam);
    var halo=new T.Mesh(new T.RingGeometry(9,10,48),haloM);halo.rotation.x=-Math.PI/2;halo.position.set(l.top.x,l.top.y-6,l.top.z);fxGroup.add(halo);halos.push(halo);
  });
  var radar=new T.Mesh(new T.RingGeometry(.975,1,128),radarM);radar.rotation.x=-Math.PI/2;radar.position.y=.4;fxGroup.add(radar);
  var linkPairs=[[0,1],[1,3],[1,2],[0,3]],linkPos=[];
  linkPairs.forEach(function(p){linkPos.push(LM[p[0]].top.x,LM[p[0]].top.y-4,LM[p[0]].top.z,LM[p[1]].top.x,LM[p[1]].top.y-4,LM[p[1]].top.z)});
  var linkGeo=new T.BufferGeometry();linkGeo.setAttribute('position',new T.Float32BufferAttribute(linkPos,3));
  var linkM=new T.LineBasicMaterial({transparent:true,opacity:.55,depthWrite:false});
  fxGroup.add(new T.LineSegments(linkGeo,linkM));
  var pulseGeo=new T.BufferGeometry(),pulsePos=new Float32Array(linkPairs.length*3);pulseGeo.setAttribute('position',new T.BufferAttribute(pulsePos,3));
  var pulseM=new T.PointsMaterial({size:4.5,transparent:true,depthWrite:false,sizeAttenuation:true});
  fxGroup.add(new T.Points(pulseGeo,pulseM));
  // Floating wireframe shapes and one big halo, drifting well away from the flight path (a nod to the reference site's drifting cages).
  var polyM=new T.LineBasicMaterial({transparent:true,opacity:.7,depthWrite:false}),polys=[];
  [[new T.IcosahedronGeometry(1,0),14,-20,70,175],[new T.OctahedronGeometry(1,0),10,45,-70,200],[new T.BoxGeometry(1.5,1.5,1.5),12,-110,25,235],
   [new T.IcosahedronGeometry(1,1),9,110,60,150],[new T.OctahedronGeometry(1,0),8,-150,-40,170],[new T.TorusGeometry(1,.012,6,90),46,-70,110,215]].forEach(function(d,i){
    var geo=i===5?d[0]:new T.EdgesGeometry(d[0]),m=i===5?new T.Mesh(geo,haloM):new T.LineSegments(geo,polyM);
    m.scale.setScalar(d[1]);m.position.copy(A0(d[2],d[3],d[4]));if(i===5)m.rotation.x=1.2;fxGroup.add(m);polys.push(m)});
  function A0(u,w,y){return new T.Vector3(.665*u-.747*w,y,.747*u+.665*w)}
  var fxTmp=new T.Vector3();
  function fxUpdate(time,still){
    var t=still?0:time*.001;
    for(var q=0;q<polys.length;q++){if(q<5){polys[q].rotation.x=t*.15*(q+1)*.4;polys[q].rotation.y=t*.2*(q%2?-1:1);polys[q].position.y+=Math.sin(t*.6+q)*.03}else polys[q].rotation.z=t*.05}
    for(var k=0;k<halos.length;k++){var s=1+.12*Math.sin(t*1.4+k*1.7);halos[k].scale.set(s,s,1);halos[k].rotation.z=t*.25*(k%2?-1:1)}
    var ph=still?.35:(t/7)%1;radar.scale.setScalar(6+ph*330);radarM.opacity=(1-ph)*(1-ph)*.7;
    for(var j=0;j<linkPairs.length;j++){var f=still?.5:((t*.12+j*.27)%1),a=LM[linkPairs[j][0]].top,b=LM[linkPairs[j][1]].top;
      fxTmp.copy(a).lerp(b,f);pulsePos[j*3]=fxTmp.x;pulsePos[j*3+1]=fxTmp.y-4;pulsePos[j*3+2]=fxTmp.z}
    pulseGeo.attributes.position.needsUpdate=true}
  // ===== THE MASTER PLAN: infill blocks, trees and traffic (assets/city/plan-3.json, made by tools/plan-city.py, with Putrajaya by tools/plan-landmarks.py; the streets, parks and water of the same plan are drawn by the ground shader) =====
  var traffic=null;
  if(DIST)later(function(){fetch(BASE+'city/plan-3.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
    var pos=[],low=PERF.tier==='low';
    function box(x,z,w,dp,y0,y1,c,s){var q=[[-w/2,-dp/2],[w/2,-dp/2],[w/2,dp/2],[-w/2,dp/2]].map(function(k){return [x+k[0]*c-k[1]*s,z+k[0]*s+k[1]*c]});
      for(var i=0;i<4;i++){var a=q[i],b=q[(i+1)%4];pos.push(a[0],y0,a[1],a[0],y1,a[1],b[0],y1,b[1],a[0],y0,a[1],b[0],y1,b[1],b[0],y0,b[1])}
      pos.push(q[0][0],y1,q[0][1],q[3][0],y1,q[3][1],q[2][0],y1,q[2][1],q[0][0],y1,q[0][1],q[2][0],y1,q[2][1],q[1][0],y1,q[1][1])}
    d.blocks=d.blocks.filter(function(b){return !onPlot(b[0],b[1],4)});d.trees=d.trees.filter(function(b){return !onPlot(b[0],b[1],-3)});
    d.blocks.forEach(function(b,i){var x=b[0],z=b[1],w=b[2],dp=b[3],h=b[4],c=Math.cos(b[5]),s=Math.sin(b[5]),k=(i*37%10)/10;
      if(h>16){var p=Math.min(5,h*.2),m=h*(.62+.2*k);box(x,z,w,dp,-.3,p,c,s);box(x,z,w*.8,dp*.8,p,m,c,s);box(x,z,w*.6,dp*.62,m,h,c,s)} // a tower: podium, shaft, crown
      else{box(x,z,w,dp,-.3,h,c,s);if(h>6&&k>.3){var o=(k-.6)*w*.5;box(x+o*c,z+o*s,w*.42,dp*.46,h,h+1.5,c,s)}}});
    var geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();g.add(new T.Mesh(geo,cityM));
    // trees: a trunk, a round crown and a smaller one leaning on it (rain-tree shapes; fewer facets on phones)
    var pa=[],tg=new T.BufferGeometry();
    function part(geo,x,y,z,sx,sy){var q=geo.index?geo.toNonIndexed():geo,v=q.attributes.position;for(var i=0;i<v.count;i++)pa.push(v.getX(i)*sx+x,v.getY(i)*sy+y,v.getZ(i)*sx+z)}
    part(new T.CylinderGeometry(.09,.15,1.1,4,1,true),0,.5,0,1,1);part(new T.IcosahedronGeometry(1,low?0:1),0,1.55,0,.95,.72);part(new T.IcosahedronGeometry(1,0),.58,1.22,.26,.55,.46);
    tg.setAttribute('position',new T.Float32BufferAttribute(pa,3));tg.computeVertexNormals();
    var pts=low?d.trees.filter(function(p,i){return i%2===0}):d.trees,inst=new T.InstancedMesh(tg,treeM,pts.length),dm=new T.Object3D();inst.frustumCulled=false;
    treeInst={inst:inst,pts:pts,place:function(){for(var i=0;i<pts.length;i++){var p=pts[i],k=(i*53%17)/17;dm.position.set(p[0],bukitH(p[0],p[1],hillRidge(p[0],p[1]))-.3,p[1]);dm.rotation.set(0,k*6.28,0);dm.scale.set(p[2],p[2]*(.95+.45*k),p[2]);dm.updateMatrix();inst.setMatrixAt(i,dm.matrix)}inst.instanceMatrix.needsUpdate=true}};
    treeInst.place();g.add(inst);
    // traffic: two streams on every boulevard
    var per=low?12:26,cars=[],nR=d.roads.length,nM=nR+d.motor.length,lines=d.roads.concat(d.motor,d.streets||[]).map(function(q,qi){var L=[0],i;for(i=1;i<q.length;i++)L.push(L[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));return {q:q,L:L,len:L[L.length-1],m:qi>=nR&&qi<nM,st:qi>=nM}});
    lines.forEach(function(l,li){for(var i=0,n=l.m?Math.round(l.len/(low?90:44))*2:l.st?Math.max(1,Math.round(l.len/(low?70:36)))*2:per*2;i<n;i++)cars.push({l:l,dir:i%2?1:-1,off:((i*.618+li*.37)%1)*l.len,sp:(9+((i*7)%5)*1.3)*(l.m?1.9:1),w:l.m?(i%4<2?2.1:4.4):l.st?1.15:2.1})});
    var cm=[1,-1].map(function(dir){var n=cars.filter(function(c){return c.dir===dir}).length,m=new T.InstancedMesh(new T.BoxGeometry(1.15,.8,2.5),dir>0?carAM:carBM,n);m.frustumCulled=false;g.add(m);return m});
    traffic=function(t){var n=[0,0];for(var i=0;i<cars.length;i++){var c=cars[i],l=c.l,s=((c.off+c.dir*c.sp*t)%l.len+l.len)%l.len,a=0,b=l.L.length-1;while(b-a>1){var m=(a+b)>>1;if(l.L[m]<=s)a=m;else b=m}
        var f=(s-l.L[a])/Math.max(.01,l.L[b]-l.L[a]),A=l.q[a],B=l.q[b],dx=B[0]-A[0],dz=B[1]-A[1],e=Math.hypot(dx,dz)||1;dx/=e;dz/=e;
        var y0=A[2]||0;dm.position.set(A[0]+(B[0]-A[0])*f+dz*c.w*c.dir,.75+y0+((B[2]||0)-y0)*f,A[1]+(B[1]-A[1])*f-dx*c.w*c.dir);dm.rotation.set(0,Math.atan2(dx,dz),0);dm.scale.set(1,1,1);dm.updateMatrix();var w=c.dir>0?0:1;cm[w].setMatrixAt(n[w]++,dm.matrix)}
      cm[0].instanceMatrix.needsUpdate=cm[1].instanceMatrix.needsUpdate=true;planes(t)};
    region(d,low);landmarks(low);traffic(0);need=true;if(HOMEDS&&shown&&!raf)warmFrame()}).catch(function(){})});
  // ===== THE REGION: motorway bridges and cloverleafs, then KLIA (the same plan; what lies flat on the ground is drawn by the ground shader from plan-3-region.png) =====
  var roadTM=mat('road',{side:T.DoubleSide}),edgeM=new T.MeshBasicMaterial({fog:true,side:T.DoubleSide}),markM=new T.MeshBasicMaterial({fog:true,side:T.DoubleSide}),planeTM=mat('plane',{side:T.DoubleSide}),planes=function(){};
  function soup(){var P=[];return {tri:function(a,b,c){P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2])},quad:function(a,b,c,d){this.tri(a,b,c);this.tri(a,c,d)},
    add:function(geo,x,y,z,ry){if(ry)geo.rotateY(ry);var q=geo.index?geo.toNonIndexed():geo,a=q.attributes.position;for(var i=0;i<a.count;i++)P.push(a.getX(i)+(x||0),a.getY(i)+(y||0),a.getZ(i)+(z||0))},
    geo:function(){var q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.computeVertexNormals();return q}}}
  function region(d,low){
    var road=soup(),edge=soup(),mark=soup();
    function band(out,q,prof,open){var n=q.length,m=prof.length,R=q.map(function(p,i){var a=q[Math.max(0,i-1)],b=q[Math.min(n-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return prof.map(function(k){return [p[0]-dz/l*k[0],p[2]+k[1],p[1]+dx/l*k[0]]})});
      for(var i=0;i<n-1;i++)for(var j=0;j<(open?m-1:m);j++)out.quad(R[i][j],R[i][(j+1)%m],R[i+1][(j+1)%m],R[i+1][j])}
    function way(q,w){band(road,q,[[-w,.1],[w,.1],[w,-.8],[w*.45,-1.7],[-w*.45,-1.7],[-w,-.8]]);[-1,1].forEach(function(s){band(edge,q,[[s*w,-.1],[s*w,.75],[s*(w-.3),.75],[s*(w-.3),.1]],true)})}
    d.decks.forEach(function(q){way(q,6.4);[-3.2,0,3.2].forEach(function(x){band(mark,q,[[x-(x?.1:.28),.16],[x+(x?.1:.28),.16]],true)})});d.loops.forEach(function(q){way(q,2.3)});
    g.add(new T.Mesh(road.geo(),roadTM),new T.Mesh(edge.geo(),edgeM));
    var o=new T.Object3D(),pr=new T.InstancedMesh(new T.CylinderGeometry(1.5,1,1,8),pierTM,d.piers.length);pr.frustumCulled=false;d.piers.forEach(function(p,i){var h=p[2]-1;o.position.set(p[0],h/2-.2,p[1]);o.scale.set(1.5,h,1.5);o.updateMatrix();pr.setMatrixAt(i,o.matrix)});g.add(pr);o.scale.set(1,1,1);
    // KLIA. In its own frame x runs along the runways and z towards the city (tools/plan-city.py: AIR, AU, AV)
    var A=new T.Group();A.position.set(-610,0,-330);A.rotation.y=Math.PI/3;g.add(A);A.updateMatrixWorld(true);
    var walls=soup(),roof=soup(),con=soup(),lamp=soup(),i,j;
    function bx(out,x,z,w,dp,h,y,ry){out.add(new T.BoxGeometry(w,h,dp),x,(y||0)+h/2-.2,z,ry)}
    bx(walls,0,73.5,124,18,7);bx(walls,0,54,142,7,5);bx(walls,0,62,9,12,5);bx(roof,0,54,146,9.5,.8,5);bx(lamp,0,50.2,140,.3,.5,2.2);bx(lamp,0,82.8,122,.3,.6,2.4);
    for(i=0;i<8;i++)for(j=0;j<2;j++){var sg=new T.PlaneGeometry(16,14,6,6),sp=sg.attributes.position;sg.rotateX(-Math.PI/2);for(var k=0;k<sp.count;k++){var X=sp.getX(k)/8,Z=sp.getZ(k)/7;sp.setY(k,2.3*(1-X*X)+2.3*(1-Z*Z))}roof.add(sg,-56+i*16,7.4,67+j*14);con.add(new T.CylinderGeometry(.9,.35,8,6),-64+i*16,3.8,88)} // the terminal's roof: shells on columns, like the real one
    [Math.PI/4,-Math.PI/4].forEach(function(a){bx(walls,128,20,46,6.5,5,0,a);bx(roof,128,20,48,8.6,.8,5,a)});roof.add(new T.SphereGeometry(7.5,12,5,0,6.2832,0,1.5708),128,5.2,20);bx(walls,95,48,4,24,3,3,-.95); // the satellite: a cross under a dome
    con.add(new T.CylinderGeometry(1.7,3.1,38,10),-112,19,80);walls.add(new T.CylinderGeometry(6,3.4,5,12),-112,40.5,80);roof.add(new T.CylinderGeometry(4.6,6.6,1.6,12),-112,43.8,80);con.add(new T.CylinderGeometry(.15,.3,9,5),-112,49,80);lamp.add(new T.CylinderGeometry(6.1,6.1,.5,12),-112,42.6,80); // the control tower
    [0,1,2].forEach(function(n){var c=new T.CylinderGeometry(13,13,30,12,1,false,-Math.PI/2,Math.PI);c.rotateX(-Math.PI/2);c.scale(1,.8,1);roof.add(c,-162,-.2,2+n*28,Math.PI/2)}); // hangars
    function flat(x,z,w,dp){mark.quad(L(x-w/2,z-dp/2),L(x+w/2,z-dp/2),L(x+w/2,z+dp/2),L(x-w/2,z+dp/2))}
    var lv=new T.Vector3();function L(x,z,y){lv.set(x,y===undefined?.3:y,z).applyMatrix4(A.matrixWorld);return [lv.x,lv.y,lv.z]}
    [[0,-58,172],[14,-112,158]].forEach(function(q){for(var x=-q[2]+34;x<q[2]-30;x+=15)flat(q[0]+x,q[1],8,.7);[-1,1].forEach(function(s){for(var n=-4;n<=4;n++)if(n)flat(q[0]+s*(q[2]-9),q[1]+n*1.2,11,.6);flat(q[0]+s*(q[2]-46),q[1]-2.6,12,1.5);flat(q[0]+s*(q[2]-46),q[1]+2.6,12,1.5);flat(q[0],q[1]+s*6,q[2]*2-4,.35)})}); // runway markings
    A.add(new T.Mesh(walls.geo(),cityM),new T.Mesh(roof.geo(),roofTM),new T.Mesh(con.geo(),pierTM),new T.Mesh(lamp.geo(),stLampM));g.add(new T.Mesh(mark.geo(),markM));
    // the aircraft: body, swept wings, tail; one parked fleet, one taking off and one landing
    var B=soup(),F=soup(),cy=new T.CylinderGeometry(1.15,1.15,13,10);cy.rotateX(Math.PI/2);B.add(cy,0,0,0);cy=new T.SphereGeometry(1.15,10,6);cy.scale(1,1,2);B.add(cy,0,0,6.5);cy=new T.CylinderGeometry(1.15,.3,5,10);cy.rotateX(Math.PI/2);cy.rotateX(.12);B.add(cy,0,.3,-8.9);
    [-1,1].forEach(function(s){B.quad([s*.8,-.45,3.2],[s*9.2,.35,-3],[s*9.2,.35,-4.4],[s*.8,-.45,-1.9]);B.quad([s*.8,-.75,3],[s*9.2,.35,-3],[s*9.2,.35,-4.4],[s*.8,-.75,-1.8]);B.quad([s*.3,.6,-8.6],[s*3.7,.9,-11],[s*3.7,.9,-11.9],[s*.3,.6,-10.8]);var e=new T.CylinderGeometry(.62,.5,2.6,8);e.rotateX(Math.PI/2);F.add(e,s*3.3,-1.05,1.5);F.quad([s*9.2,.35,-3],[s*9.5,1.6,-4.2],[s*9.5,1.6,-4.8],[s*9.2,.35,-4.4])});
    F.quad([.12,.8,-7.4],[.12,4.9,-10.9],[.12,4.9,-12.3],[.12,.8,-11]);F.quad([-.12,.8,-7.4],[-.12,4.9,-10.9],[-.12,4.9,-12.3],[-.12,.8,-11]);
    var park=[];for(i=0;i<8;i++)if(i!==5)park.push([-67+i*19,38,0]);for(i=0;i<6;i++)if(i!==2)park.push([-98+i*22,6,Math.PI]);[[128,-4,0],[128,45,Math.PI],[152,20,-Math.PI/2]].forEach(function(p){park.push(p)});park.push([40,-86,Math.PI/2],[-60,-30,Math.PI/2]);
    var n=park.length+2,bi=new T.InstancedMesh(B.geo(),planeTM,n),fi=new T.InstancedMesh(F.geo(),carStripeM,n);bi.frustumCulled=fi.frustumCulled=false;g.add(bi,fi);
    park.forEach(function(p,i){var w=L(p[0],p[1],1.75);o.position.set(w[0],w[1],w[2]);o.rotation.set(0,p[2]+Math.PI/3,0);o.updateMatrix();bi.setMatrixAt(i,o.matrix);fi.setMatrixAt(i,o.matrix)});
    function path(p){var c=new T.CatmullRomCurve3(p.map(function(q){return new T.Vector3(q[0],q[1],q[2])}),false,'centripetal');c.arcLengthDivisions=400;return {c:c,len:c.getLength()}}
    var up=path([L(-160,-58,1.75),L(-60,-58,1.75),L(40,-58,1.75),L(110,-58,2.4),L(230,-58,26),[-385,66,-740],[-130,122,-800],[180,178,-700],[480,236,-430],[760,300,0],[1000,350,450]]),
        dn=path([L(-1000,-112,136),L(-700,-112,88),L(-400,-112,40),L(-200,-112,8),L(-140,-112,1.9),L(-40,-112,1.75),L(80,-112,1.75),L(150,-112,1.75)]);
    var gl=[0,1].map(function(){var q=new T.Sprite(headGlowM);q.scale.set(15,15,1);g.add(q);return q}),pv=new T.Vector3(),pt=new T.Vector3();
    function put(k,w,u,show){var i=park.length+k;if(show){w.c.getPointAt(u,pv);w.c.getTangentAt(u,pt);var a=w.c.getTangentAt(Math.min(1,u+.02)),bank=clamp((a.x*pt.z-a.z*pt.x)*4,-.45,.45);o.position.copy(pv);o.scale.set(1,1,1);o.lookAt(pv.x+pt.x,pv.y+pt.y+(k&&pv.y>3?.12:0),pv.z+pt.z);o.rotateZ(-bank)}else o.scale.set(0,0,0);o.updateMatrix();bi.setMatrixAt(i,o.matrix);fi.setMatrixAt(i,o.matrix);gl[k].visible=show;if(show)gl[k].position.copy(pv).addScaledVector(pt,9)}
    // take-off: 5 s on the line, 8 s of roll, then a steady climb round behind the skyline. Landing: a steady approach that brakes on the runway
    planes=function(t){var V=46,a=(t+14)%74,s=a<5?0:a<13?V*(a-5)*(a-5)/16:V*4+V*(a-13);put(0,up,Math.min(1,s/up.len),s<up.len);
      var b=(t+20)%62,ro=280,ap=dn.len-ro,tb=ap/V,td=2*ro/V,q=b<tb?V*b:b<tb+td?ap+V*(b-tb)-V*(b-tb)*(b-tb)/(2*td):dn.len;put(1,dn,Math.min(1,q/dn.len),b<tb+td+5);
      bi.instanceMatrix.needsUpdate=fi.instanceMatrix.needsUpdate=true}}
  // The landmarks: one mesh per role and building, so each is a handful of draws and only when it is in view. Trees are drawn with the city's own.
  var hM={wall:mat('hwall',{side:T.DoubleSide}),brick:mat('hbrick',{side:T.DoubleSide}),rose:mat('hrose',{side:T.DoubleSide}),dome:mat('hdome',{side:T.DoubleSide}),roof:mat('hroof',{side:T.DoubleSide}),grass:mat('hgrass',{side:T.DoubleSide}),plaza:mat('hplaza',{side:T.DoubleSide}),road:mat('road',{side:T.DoubleSide}),water:new T.MeshBasicMaterial({fog:true,side:T.DoubleSide}),win:new T.MeshBasicMaterial({fog:true,side:T.DoubleSide})};
  // Steam from the cooling towers: soft puffs on flat cards that always face the camera, all in one draw, moved by the shader.
  var steamU={uC:{value:new T.Color(1,1,1)},uS:{value:new T.Color(.7,.8,1)},uTime:cityU.uTime};
  function steam(low){var n=low?14:26,q=new T.InstancedBufferGeometry(),at=[],i,j;q.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3]);
    for(i=0;i<n;i++)for(j=0;j<STACKS.length;j++)at.push(STACKS[j][0],STACKS[j][1],(i+j*.5)/n,((i*7+j*3)%11)/11); // oldest puffs first would need sorting; soft and nearly one colour, so it does not show
    q.setAttribute('aS',new T.InstancedBufferAttribute(new Float32Array(at),4));q.instanceCount=n*STACKS.length;
    var m=new T.ShaderMaterial({uniforms:steamU,transparent:true,depthWrite:false,vertexShader:`attribute vec4 aS;uniform float uTime;varying vec2 vQ;varying float vA,vK;
void main(){float k=fract(aS.z+uTime*.021);vQ=position.xy;vK=aS.w;float r=7.5+34.*pow(k,.8);vA=smoothstep(0.,.05,k)*pow(1.-k,1.5);
vec3 c=vec3(aS.x,43.+k*70.,aS.y);float a=aS.w*6.283;c.x+=cos(a)*(1.5+9.*k)+34.*k*k+10.*k;c.z+=sin(a)*(1.5+9.*k)-46.*k*k-8.*k;c.y+=sin(a*2.)*4.*k;
vec4 v=viewMatrix*vec4(c,1.);v.xy+=position.xy*r;gl_Position=projectionMatrix*v;}`,fragmentShader:`precision highp float;uniform vec3 uC,uS;uniform float uTime;varying vec2 vQ;varying float vA,vK;
float h(vec2 p){p=fract(p*vec2(123.3,456.2));p+=dot(p,p+45.3);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float d=length(vQ),b=n(vQ*2.2+vK*31.+uTime*.05)*.6+n(vQ*5.+vK*17.)*.4;float a=smoothstep(1.,.25,d+(b-.5)*.7)*vA*.5;if(a<.004)discard;gl_FragColor=vec4(mix(uS,uC,clamp(.5+vQ.y*.45+vQ.x*-.2+(b-.5)*.9,0.,1.)),a);}`});
    var o=new T.Mesh(q,m);o.frustumCulled=false;o.renderOrder=4;g.add(o)}
  function landmarks(low){steam(low);fetch(BASE+'city/landmarks-2.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){
    var K=SC/40,tp=[],o=new T.Object3D();
    function put(k,x,z,ry,y0){var m=d[k];if(!m)return;
      if(!m.g){var q=b64(m.p,Int16Array),f=new Float32Array(q.length);for(var i=0;i<q.length;i++)f[i]=q[i]*K;var at=new T.BufferAttribute(f,3);
        m.g=Object.keys(m.i).map(function(r){var geo=new T.BufferGeometry();geo.setAttribute('position',at);geo.setIndex(new T.BufferAttribute(b64(m.i[r],Uint16Array),1));geo.computeVertexNormals();return [r,geo]})}
      var G=new T.Group();m.g.forEach(function(e){G.add(new T.Mesh(e[1],hM[e[0]]))});G.position.set(x,y0,z);G.rotation.y=ry;g.add(G);
      var c=Math.cos(ry),s=Math.sin(ry);m.t.forEach(function(t){var a=t[0]*SC,b=t[1]*SC;tp.push([x+a*c+b*s,z-a*s+b*c,Math.max(.8,t[2]*SC*.42),y0])})}
    Object.keys(MARKS).forEach(function(k){var m=MARKS[k];put(k,m[0],m[1],m[2],m[3])});
    [[-729,-474,.3],[-757,-432,-.4],[-733,-431,.9]].forEach(function(h){put('rumah',h[0],h[1],SEAW+h[2],.1)}); // the rest of the kampung
    // coconut and mangrove along the shore, a green belt round the plant
    for(var i=0;i<(low?90:190);i++){var q=-330+i*(low?9.4:4.45),w=14+((i*37)%23),x=-.866*(905-w)+.5*q,z=-.5*(905-w)-.866*q;if(!onPlot(x,z,-6))tp.push([x,z,1.5+((i*13)%7)*.16,0])}
    var tr=new T.InstancedMesh(treeInst.inst.geometry,treeM,tp.length);tr.frustumCulled=false;tp.forEach(function(p,i){o.position.set(p[0],p[3]-.3,p[1]);o.rotation.set(0,i*2.4,0);o.scale.setScalar(p[2]);o.updateMatrix();tr.setMatrixAt(i,o.matrix)});g.add(tr);
    // the line that carries the power home: pylons and wires from the plant round the airport to the city, and the light running along it
    var ln=new T.CatmullRomCurve3([[-655,-560],[-560,-610],[-430,-570],[-300,-470],[-205,-385]].map(function(p){return new T.Vector3(p[0],0,p[1])}),false,'centripetal'),nP=17,pg=soup(),pv=new T.Vector3(),pt=new T.Vector3(),tops=[];
    pg.add(new T.CylinderGeometry(.18,1.5,15,4,1,true),0,7.5,0);[9.6,12,14.2].forEach(function(y,j){pg.add(new T.BoxGeometry([7.4,6,4.4][j],.28,.4),0,y,0)});
    var pi=new T.InstancedMesh(pg.geo(),pierTM,nP);pi.frustumCulled=false;for(i=0;i<nP;i++){ln.getPointAt(i/(nP-1),pv);ln.getTangentAt(i/(nP-1),pt);o.position.set(pv.x,-.2,pv.z);o.rotation.set(0,Math.atan2(pt.x,pt.z),0);o.scale.set(1,1,1);o.updateMatrix();pi.setMatrixAt(i,o.matrix);tops.push([pv.x,pv.z,pt.z,-pt.x])}g.add(pi);
    var wr=[];for(i=0;i<nP-1;i++)[[3.5,9.4],[-3.5,9.4],[2.8,11.8],[-2.8,11.8]].forEach(function(e){var a=tops[i],b=tops[i+1];for(var j=0;j<6;j++)[j/6,(j+1)/6].forEach(function(f){wr.push(a[0]+a[2]*e[0]+(b[0]+b[2]*e[0]-a[0]-a[2]*e[0])*f,e[1]-1.6*Math.sin(Math.PI*f),a[1]+a[3]*e[0]+(b[1]+b[3]*e[0]-a[1]-a[3]*e[0])*f)})});
    var wg=new T.BufferGeometry();wg.setAttribute('position',new T.Float32BufferAttribute(wr,3));g.add(new T.LineSegments(wg,new T.LineBasicMaterial({color:0x6b8fc4,transparent:true,opacity:.55,fog:true})));
    var gl=[0,1,2,3,4].map(function(){var q=new T.Sprite(headGlowM);q.scale.set(9,9,1);g.add(q);return q}),pl0=planes;
    planes=function(t){pl0(t);for(var i=0;i<gl.length;i++){var u=(t*.05+i/gl.length)%1;ln.getPointAt(u,pv);gl[i].position.set(pv.x,11.2,pv.z)}};
    recolor();need=true;if(HOMEDS&&shown&&!raf)warmFrame()}).catch(function(){})}
  var carAM=new T.MeshBasicMaterial({fog:true}),carBM=new T.MeshBasicMaterial({fog:true});
  // ===== THE SCI-FI LAYER =====
  // Stars, a moon with a ring and a small moon of its own, and gyroscope rings round the Petronas and Merdeka crowns. (A dragon of light was here;
  // it cost frame rate and was removed.) All are cheap (points, thin rings, one textured sphere); the stars and moons
  // follow the camera's bearing so they are always the backdrop behind the city, whichever way the shot looks.
  var sci=new T.Group();scene.add(sci);
  var SMALL=innerWidth<=820;
  // -- stars
  var starGeo=new T.BufferGeometry(),starPos=[],SN=SMALL?420:900;
  for(var si=0;si<SN;si++){var sa=Math.random()*6.2832,se=Math.acos(1-Math.random()*.92),sr=1150;starPos.push(Math.sin(se)*Math.cos(sa)*sr,Math.cos(se)*sr*.8+60,Math.sin(se)*Math.sin(sa)*sr)}
  starGeo.setAttribute('position',new T.Float32BufferAttribute(starPos,3));
  // Two colour sets: day all white (the stars look as they always did); night dim, tinted, and fading out towards the horizon, where the haze hides them.
  var starCL=new Float32Array(SN*3).fill(1),starCD=new Float32Array(SN*3),starSeed=7;
  for(var sj=0;sj<SN;sj++){starSeed=(starSeed*16807)%2147483647;var sr1=starSeed/2147483647;starSeed=(starSeed*16807)%2147483647;var sr2=starSeed/2147483647,sh=Math.max(0,Math.min(1,(starPos[sj*3+1]-60)/900)),sb=Math.pow(sh,1.3)*(.25+.75*sr1*sr1)*(sr2>.5?1:.7);
    starCD[sj*3]=sb*(sr2>.5?1:.85);starCD[sj*3+1]=sb*.92;starCD[sj*3+2]=sb*(sr2>.5?.9:1)}
  var starAL=new T.BufferAttribute(starCL,3),starAD=new T.BufferAttribute(starCD,3);
  var starM=new T.PointsMaterial({size:SMALL?2.4:2,sizeAttenuation:false,transparent:true,depthWrite:false,fog:false,vertexColors:true});
  var stars=new T.Points(starGeo,starM);stars.renderOrder=-20;stars.frustumCulled=false;sci.add(stars);
  // -- moon: a cratered sphere, a tilted ring, a halo, and a small moon going round it
  function moonTex(){var W2=256,H2=128,d=new Uint8Array(W2*H2*4),i,x,y,p;
    for(i=0;i<d.length;i+=4){d[i]=d[i+1]=d[i+2]=216;d[i+3]=255}
    function disc(cx,cy,r,cr,cg,cb,a){var x0=Math.max(0,Math.floor(cx-r)),x1=Math.min(W2-1,Math.ceil(cx+r)),y0=Math.max(0,Math.floor(cy-r)),y1=Math.min(H2-1,Math.ceil(cy+r));
      for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++){if((x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r){p=(y*W2+x)*4;d[p]=d[p]+(cr-d[p])*a;d[p+1]=d[p+1]+(cg-d[p+1])*a;d[p+2]=d[p+2]+(cb-d[p+2])*a}}}
    for(i=0;i<46;i++){var cx=Math.random()*W2,cy=Math.random()*H2,r=3+Math.random()*13;
      disc(cx,cy,r,60,70,90,.1+Math.random()*.2);disc(cx-r*.25,cy-r*.25,r*.7,255,255,255,.14+Math.random()*.12)}
    var t=new T.DataTexture(d,W2,H2,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}
  function radialTex(fn){var S=128,h=S*.5,d=new Uint8Array(S*S*4),y,x,p;
    for(y=0;y<S;y++)for(x=0;x<S;x++){var r=Math.hypot((x+.5-h)/h,(y+.5-h)/h),a=r>=1?0:Math.max(0,Math.min(1,fn(r)));
      p=(y*S+x)*4;d[p]=d[p+1]=d[p+2]=255;d[p+3]=Math.round(a*255)}
    var t=new T.DataTexture(d,S,S,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}
  // Procedural DataTextures (not Canvas2D) so Safari's Canvas2D fingerprinting noise can never speckle the giant additive sun/moon glow sprites.
  function glowTex(){return radialTex(function(r){var u=1-r;return u*u*(.28+.67*u*u)})}
  var mTex=moonTex(),gTex=glowTex();
  var moonM=new T.MeshBasicMaterial({map:mTex,fog:false}),moon=new T.Mesh(new T.SphereGeometry(70,32,20),moonM),moonG=new T.Group();
  moon.renderOrder=-15;moonG.add(moon);
  var moonHalo=new T.Sprite(new T.SpriteMaterial({map:gTex,transparent:true,depthWrite:false,fog:false}));moonHalo.scale.set(300,300,1);moonHalo.renderOrder=-16;moonG.add(moonHalo);
  var ringMat=new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,fog:false});
  var moonRing=new T.Mesh(new T.RingGeometry(104,108,96),ringMat),moonRing2=new T.Mesh(new T.RingGeometry(116,118,96),ringMat);
  moonRing.rotation.x=1.15;moonRing2.rotation.x=1.15;moonRing.renderOrder=moonRing2.renderOrder=-14;moonG.add(moonRing,moonRing2);
  var moon2M=new T.MeshBasicMaterial({map:mTex,fog:false}),moon2=new T.Mesh(new T.SphereGeometry(15,20,14),moon2M);moon2.renderOrder=-14;moonG.add(moon2);
  sci.add(moonG);
  // -- the golden-hour sun: a low warm disc with a wide glow, locked in the sky like the moon (visible only from t 0 to 2 around golden hour, see SceneTime). SUND is also where the golden-hour light comes from.
  function discTex(){return radialTex(function(r){var u=Math.max(0,Math.min(1,(1-r)/.14));return u*u*(3-2*u)})}
  var SUND=new T.Vector3(-.8,.11,-.59).normalize(),sunG=new T.Group(),
    sunDisc=new T.Sprite(new T.SpriteMaterial({map:discTex(),transparent:true,depthWrite:false,fog:false})),
    sunGlow=new T.Sprite(new T.SpriteMaterial({map:gTex,transparent:true,depthWrite:false,depthTest:false,fog:false,blending:T.AdditiveBlending})), // the glow is not depth-tested: it is the sun's glare over the whole picture, so the ground and the sky meet without a seam
    sunGlow2=new T.Sprite(new T.SpriteMaterial({map:gTex,transparent:true,depthWrite:false,depthTest:false,fog:false,blending:T.AdditiveBlending}));
  sunDisc.scale.set(84,84,1);sunGlow.scale.set(760,760,1);sunGlow2.scale.set(2400,2400,1);sunDisc.renderOrder=-12;sunGlow.renderOrder=-13;sunGlow2.renderOrder=-14;
  sunG.add(sunGlow2,sunGlow,sunDisc);sunG.position.copy(SUND).multiplyScalar(1100);sunG.visible=false;sci.add(sunG);
  // -- gyroscope rings round the Petronas crowns and the top of Merdeka 118
  var gyroM=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}),gyros=[];
  function addGyro(c,r,speed){var g=new T.Group();g.position.copy(c);
    [[r,0,0,1],[r*1.3,1.1,.4,-.8],[r*1.62,.5,1.2,.6]].forEach(function(d,i){
      var ring=new T.Mesh(new T.TorusGeometry(d[0],.32,6,96),gyroM),holder=new T.Group();holder.rotation.set(d[1],d[2],0);holder.add(ring);
      var bead=new T.Mesh(new T.SphereGeometry(1.5,10,8),gyroM);bead.position.set(d[0],0,0);ring.add(bead);g.add(holder);gyros.push({h:holder,ring:ring,sp:d[3]*speed})});
    sci.add(g);return g}
  addGyro(new T.Vector3(crown('klcc')[0],128,crown('klcc')[1]),22,1);
  addGyro(LM[1].top.clone().add(new T.Vector3(0,-14,0)),12,1.4);
  // ===== ADAPTIVE RENDERING GOVERNOR (PERF): keeps 60 fps on phones & laptops without losing visual craft =====
  var PERF=(function(){
    var mobDev=innerWidth<=820||/Mobi|Android|iPhone/i.test(navigator.userAgent||'');
    var cores=navigator.hardwareConcurrency||4,mem=navigator.deviceMemory||4;
    var tier=(mobDev||cores<=4||mem<=4)?'low':((innerWidth<=1440||cores<=8)?'mid':'high');
    return {
      tier:tier, dprCap:tier==='low'?1.05:(tier==='mid'?1.35:1.5),
      tubeMul:tier==='low'?.52:(tier==='mid'?.78:1),
      trails:tier!=='low',
      rainN:tier==='low'?85:(tier==='mid'?170:260),
      simSkip:tier==='low'?2:1,
      emaDt:.016, badFrames:0, goodFrames:0, degraded:0
    };
  })();

  // ===== RAIL: three elevated lines, laid over the streets by tools/plan-city.py (it prints RAILS: x,z pairs in world units) =====
  // loop = the Sky-Line round Petronas, Bukit Nanas, Merdeka 118 and TRX (the flight chases it); east and west cross the city and shuttle end to end.
  var RAILS={"loop":[63,-16,57,-15,51,-17,39,-24,26,-28,12,-28,-2,-24,-13,-15,-23,-4,-28,9,-31,23,-32,34,-37,42,-44,48,-54,53,-69,55,-84,55,-100,55,-116,55,-131,55,-146,52,-158,45,-169,35,-177,23,-180,11,-178,-2,-172,-12,-164,-22,-153,-27,-142,-27,-129,-27,-114,-31,-99,-38,-84,-44,-70,-50,-55,-56,-42,-64,-31,-74,-20,-84,-13,-95,-9,-105,-7,-107,-5,-109,-1,-110,3,-109,12,-104,26,-98,39,-92,52,-84,64,-75,72,-64,78,-51,78,-36,74,-24,69,-18],"east":[-15,381,-7,366,1,351,6,336,9,321,8,304,7,288,6,271,10,256,15,242,15,225,10,209,5,193,4,176,4,159,4,143,4,128,8,117,16,109,26,102,39,100,53,103,68,104,84,103,99,100,114,93,127,84,139,73,150,61,160,49,169,36,174,21,176,6,176,-9,179,-25,184,-38,185,-52,184,-65,186,-79,193,-92,199,-107,205,-122,213,-136,222,-149,234,-160,245,-172,258,-183,271,-193,285,-201],"west":[-380,36,-364,32,-348,27,-332,22,-317,18,-302,18,-287,22,-273,28,-261,35,-252,36,-246,35,-240,31,-236,26,-233,17,-232,2,-228,-13,-222,-27,-213,-41,-203,-54,-192,-67,-182,-81,-172,-94,-162,-108,-153,-121,-147,-136,-143,-149,-140,-154,-137,-157,-133,-158,-129,-158,-124,-156,-112,-153,-99,-155,-85,-159,-71,-164,-57,-171,-46,-180,-38,-192,-33,-206,-31,-221,-28,-237,-23,-252,-15,-266,-5,-279,6,-292,16,-305,27,-318,36,-331,42,-345,44,-360,44,-375],"ktm":[-20,960,-17,936,-15,912,-15,888,-16,864,-18,840,-21,817,-26,793,-31,770,-38,747,-46,724,-55,702,-65,680,-76,658,-88,638,-101,618,-115,598,-130,580,-146,562,-163,545,-181,529,-199,513,-218,498,-237,483,-256,469,-275,454,-294,440,-313,425,-332,410,-350,395,-368,378,-385,362,-402,344,-417,326,-432,307,-446,287,-458,267,-469,246,-479,224,-488,202,-496,179,-502,156,-507,132,-511,109,-514,85,-517,61,-519,37,-522,13,-524,-11,-527,-35,-531,-58,-535,-82,-539,-106,-544,-129,-548,-153,-549,-177,-545,-200,-535,-222,-521,-242,-507,-261,-494,-281,-481,-302,-470,-323,-459,-344,-448,-365,-437,-387,-426,-408,-416,-430,-406,-452,-396,-474,-387,-496,-378,-518,-369,-540,-361,-563,-354,-586,-346,-609,-340,-632,-333,-655,-328,-678,-322,-702,-318,-725,-313,-749,-310,-773,-307,-796,-304,-820,-302,-844,-300,-868,-300,-892,-299,-916,-299,-940]};
  function railCurve(k,y,closed){var q=RAILS[k],p=[];for(var i=0;i<q.length;i+=2)p.push(new T.Vector3(q[i],y,q[i+1]));return new T.CatmullRomCurve3(p,closed,'centripetal')}
  var skyCurve=railCurve('loop',22,true),ringCurve=railCurve('east',15,false),mrtCurve=railCurve('west',15,false),ktmCurve=railCurve('ktm',1.75,false),ktmLen=ktmCurve.getLength();
  // KTM: the ordinary railway, at ground level outside the ring road, two tracks. It comes out of the hills in the south, passes KLIA and goes back into them in the north.
  var ktmT=[-1,1].map(function(s){var p=[],q=new T.Vector3(),t=new T.Vector3();for(var i=0;i<=120;i++){ktmCurve.getPointAt(i/120,q);ktmCurve.getTangentAt(i/120,t);p.push(new T.Vector3(q.x-t.z*2*s,1.75,q.z+t.x*2*s))}return new T.CatmullRomCurve3(p,false,'centripetal')});
  var skyLen=skyCurve.getLength(),ringLen=ringCurve.getLength(),mrtLen=mrtCurve.getLength();
  var tgtV=new T.Vector3(),chH=new T.Vector3(),chT=new T.Vector3(),chS=new T.Vector3(),chP=new T.Vector3(),chL=new T.Vector3();

  function offsetCurve(curve,segs,lat,dy,closed){
    var pts=[],p=new T.Vector3(),tg=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3(0,1,0);
    for(var i=0;i<(closed?segs:segs+1);i++){
      var u=i/segs;curve.getPointAt(u%1,p);curve.getTangentAt(u%1,tg);
      side.crossVectors(tg,up).normalize();
      pts.push(new T.Vector3(p.x+side.x*lat,p.y+dy,p.z+side.z*lat));
    }
    return new T.CatmullRomCurve3(pts,closed,'centripetal');
  }
  var railM=new T.MeshBasicMaterial({transparent:true,opacity:.95,fog:true}),
      railM2=new T.MeshBasicMaterial({transparent:true,opacity:.32,fog:true,depthWrite:false}),
      trailM=new T.MeshBasicMaterial({transparent:true,opacity:.55,depthWrite:false,fog:true});

  function ts(n){return Math.max(24,Math.round(n*PERF.tubeMul))}
  // The viaduct: one box girder swept along each line, with parapets the train runs between, and a thin line of light on each parapet.
  var deckTM=mat('deck',{side:T.DoubleSide}),pierTM=mat('pillar'),roofTM=mat('roof',{side:T.DoubleSide});
  var GIRDER=[[-2.3,-.75],[-2.3,-2],[-1.15,-2.9],[1.15,-2.9],[2.3,-2],[2.3,-.75],[1.95,-.75],[1.95,-1.45],[-1.95,-1.45],[-1.95,-.75]];
  function sweep(curve,n,prof,closed){
    var P=[],I=[],p=new T.Vector3(),tg=new T.Vector3(),m=prof.length,i,j;
    for(i=0;i<=n;i++){var u=closed?(i%n)/n:i/n;curve.getPointAt(u,p);curve.getTangentAt(u,tg);var l=Math.hypot(tg.x,tg.z)||1,sx=-tg.z/l,sz=tg.x/l;for(j=0;j<m;j++)P.push(p.x+sx*prof[j][0],p.y+prof[j][1],p.z+sz*prof[j][0])}
    for(i=0;i<n;i++)for(j=0;j<m;j++){var a=i*m+j,b=i*m+(j+1)%m;I.push(a,b,a+m,b,b+m,a+m)}
    var q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setIndex(I);q.computeVertexNormals();return q}
  scene.add(new T.Mesh(sweep(ktmCurve,ts(ktmLen/9),[[-5.4,-2.2],[-4,-1.42],[4,-1.42],[5.4,-2.2]],false),deckTM));
  [-2.75,-1.25,1.25,2.75].forEach(function(x){scene.add(new T.Mesh(sweep(ktmCurve,ts(ktmLen/9),[[x-.12,-1.42],[x+.12,-1.42],[x+.12,-1.2],[x-.12,-1.2]],false),railM))});
  (function(){var n=Math.round(ktmLen/28),post=new T.InstancedMesh(new T.BoxGeometry(.28,5,.28),pierTM,n*2),arm=new T.InstancedMesh(new T.BoxGeometry(9.4,.22,.22),pierTM,n),o=new T.Object3D(),q=new T.Vector3(),t=new T.Vector3();post.frustumCulled=arm.frustumCulled=false; // the masts for the wires
    for(var i=0;i<n;i++){ktmCurve.getPointAt((i+.5)/n,q);ktmCurve.getTangentAt((i+.5)/n,t);o.position.set(q.x,4.7,q.z);o.lookAt(q.x+t.x,4.7,q.z+t.z);o.updateMatrix();arm.setMatrixAt(i,o.matrix);[-1,1].forEach(function(s,k){o.position.set(q.x-t.z*4.6*s,2.3,q.z+t.x*4.6*s);o.updateMatrix();post.setMatrixAt(i*2+k,o.matrix)})}scene.add(post,arm)})();
  [[skyCurve,skyLen,true],[ringCurve,ringLen,false],[mrtCurve,mrtLen,false]].forEach(function(l){
    scene.add(new T.Mesh(sweep(l[0],Math.round(l[1]/3.2),GIRDER,l[2]),deckTM));
      [-2.12,2.12].forEach(function(x){scene.add(new T.Mesh(sweep(l[0],Math.round(l[1]/3.2),[[x-.13,-.74],[x+.13,-.74],[x+.13,-.5],[x-.13,-.5]],l[2]),railM))})});

  // STATIONS: 6 clean KL transit hubs (defined before piers/arches so piers & arches never stab through a station)
  var CARL=6.4,CARGAP=.7,DWELL=4.5;
  function paramNear(curve,x,z){var b=1e9,r=0,q=new T.Vector3();for(var i=0;i<600;i++){curve.getPointAt(i/600,q);var d=Math.hypot(q.x-x,q.z-z);if(d<b){b=d;r=i/600}}return r}
  var STAT=[
    {c:skyCurve,s:paramNear(skyCurve,18,-28),n:'KLCC'},{c:skyCurve,s:paramNear(skyCurve,-181,6),n:'Bukit Nanas'},
    {c:skyCurve,s:paramNear(skyCurve,-98,-41),n:'Merdeka'},{c:skyCurve,s:paramNear(skyCurve,34,-88),n:'TRX'},
    {c:ringCurve,s:.06,n:'Sentul'},{c:ringCurve,s:paramNear(ringCurve,62,110),n:'KLCC Park'},{c:ringCurve,s:.94,n:'Ampang'},
    {c:mrtCurve,s:.05,n:'KL Sentral'},{c:mrtCurve,s:paramNear(mrtCurve,-190,-70),n:'Chinatown'},{c:mrtCurve,s:.95,n:'Cheras'},
    {c:ktmCurve,s:paramNear(ktmCurve,-478,-311),n:'KLIA',w:2.2,far:1},{c:ktmCurve,s:paramNear(ktmCurve,-512,90),n:'Subang Jaya',w:2.2,far:1},{c:ktmCurve,s:paramNear(ktmCurve,-250,470),n:'Kajang',w:2.2,far:1}
  ];
  function nearStation(curve,u){
    for(var i=0;i<STAT.length;i++){
      if(STAT[i].c!==curve)continue;
      var du=Math.abs(u-STAT[i].s);if(curve===skyCurve)du=Math.min(du,1-du);
      if(du*(curve===skyCurve?skyLen:curve===ringCurve?ringLen:mrtLen)<17)return true;
    }
    return false;
  }

  // Piers: one tapered column every 24 units with a flared head, none inside a station.
  var dLook=new T.Vector3(),pillarM=new T.MeshBasicMaterial({fog:true});
  (function(){var L=[];[[skyCurve,skyLen],[ringCurve,ringLen],[mrtCurve,mrtLen]].forEach(function(l){var n=Math.round(l[1]/24);for(var i=0;i<n;i++){var u=(i+.5)/n;if(!nearStation(l[0],u))L.push([l[0].getPointAt(u),l[0].getTangentAt(u)])}});
    var shaft=new T.CylinderGeometry(.95,1.3,1,8),head=new T.CylinderGeometry(2.7,1.25,2.2,4,1);head.rotateY(Math.PI/4);head.scale(.9,1,.62);
    var a=new T.InstancedMesh(shaft,pierTM,L.length),b=new T.InstancedMesh(head,pierTM,L.length),o=new T.Object3D();a.frustumCulled=b.frustumCulled=false;
    L.forEach(function(p,i){var h=p[0].y-4,y0=bukitH(p[0].x,p[0].z,0)-.4;o.scale.set(1,h-y0,1);o.position.set(p[0].x,(h+y0)/2,p[0].z);o.rotation.set(0,0,0);o.updateMatrix();a.setMatrixAt(i,o.matrix);
      o.scale.set(1,1,1);o.position.y=p[0].y-3.95;o.lookAt(p[0].x+p[1].x,o.position.y,p[0].z+p[1].z);o.updateMatrix();b.setMatrixAt(i,o.matrix)});
    scene.add(a,b)})();

  var stPlatM=new T.MeshBasicMaterial({fog:true}),stCanM=new T.MeshBasicMaterial({transparent:true,opacity:.55,depthWrite:false,fog:true}),stPostM=new T.MeshBasicMaterial({fog:true});
  var stLampM=new T.MeshBasicMaterial({fog:true}),stPlatG=new T.BoxGeometry(8.6,.7,28),stEdgeG=new T.BoxGeometry(.22,.16,27.6),stCanG=new T.BoxGeometry(7.6,.24,24),stRibG=new T.BoxGeometry(8.2,.32,.48),stPostG=new T.BoxGeometry(.36,4.8,.44),stLampG=new T.BoxGeometry(7.2,.18,24.4);
  // A station: two side platforms, a barrel roof on ribs that is open at the sides, a strip of light under it, and two portal piers. All nine are baked into one mesh per material.
  (function(){
    var B=[[deckTM,[]],[pierTM,[]],[roofTM,[]],[stLampM,[]]],o=new T.Object3D(),v=new T.Vector3();
    STAT.forEach(function(st){
      var pp=st.c.getPointAt(st.s),tg=st.c.getTangentAt(st.s),LS=31;o.position.copy(pp);o.lookAt(pp.clone().add(tg));o.updateMatrix();st.pos=pp.clone();
      function add(geo,k,x,y,z){var a=geo.index?geo.toNonIndexed():geo,q=a.attributes.position;for(var i=0;i<q.count;i++){v.set(q.getX(i)+x,q.getY(i)+y,q.getZ(i)+z).applyMatrix4(o.matrix);B[k][1].push(v.x,v.y,v.z)}}
      var pf=new T.BoxGeometry(3.3,1.5,LS),lp=new T.BoxGeometry(.2,.16,LS-1),shell=new T.CylinderGeometry(6.6,6.6,LS-3,10,1,true,-1.02,2.04),rib=new T.BoxGeometry(.4,3.4,.55),leg=new T.BoxGeometry(1.5,pp.y-3,1.9),beam=new T.BoxGeometry(12,1.3,2.2);
      shell.rotateX(-Math.PI/2);var W=st.w||0,low=pp.y<6;if(W){shell.scale(1.35,1.12,1)}
      [-1,1].forEach(function(s){add(pf,0,s*(4+W),-1.55,0);add(lp,3,s*(2.45+W),-.75,0);[-11.5,-4,4,11.5].forEach(function(z){add(rib,1,s*(5.35+W),.8,z)});if(!low)[-9,9].forEach(function(z){add(leg,1,s*4.4,-(pp.y+2.8)/2-.6,z)})});
      if(!low)[-9,9].forEach(function(z){add(beam,1,0,-2.9,z)});add(shell,2,0,-1.2,0);add(new T.BoxGeometry(.9,.16,LS-5),3,0,W?5.3:4.7,0)});
    B.forEach(function(b){var q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(b[1],3));q.computeVertexNormals();scene.add(new T.Mesh(q,b[0]))})})();

  // TRAINS: Sky-Line Express, Underground MRT Express, and KLCC Ring
  var trains=[
    {c:skyCurve,len:skyLen,cars:5,sp:38,off:0,hero:false,name:'Sky-Line Express'},
    {c:mrtCurve,len:mrtLen,cars:5,sp:34,off:.08,hero:false,pp:true,name:'West Line'},
    {c:ringCurve,len:ringLen,cars:5,sp:34,off:.3,hero:false,pp:true,name:'East Line'},
    {c:ktmT[0],len:ktmLen,cars:6,sp:48,off:.16,hero:false,pp:true,name:'KTM Komuter'},
    {c:ktmT[1],len:ktmLen,cars:6,sp:48,off:.42,hero:false,pp:true,name:'KLIA Express'},
    {c:skyCurve,len:skyLen,cars:5,sp:38,off:.5,hero:false,name:'Sky-Line 02'}
  ];
  if(PERF.tier==='low')trains=trains.slice(0,5);
  else if(PERF.tier==='mid')trains=trains.slice(0,6);
  var nCars=0,nMid=0,TRAIL_N=PERF.trails?6:0;
  trains.forEach(function(t,ti){t.i0=nCars;nCars+=t.cars;t.m0=nMid;nMid+=t.cars-2;t.k0=ti*2;t.t0=ti*TRAIL_N;t.dir=t.sp<0?-1:1;t.headP=new T.Vector3();t.headT=new T.Vector3(0,0,1);
    if(t.pp){t.hh=t.cars*(CARL+CARGAP)/2/t.len;t.D=1-2*t.hh;t.tl=t.D*t.len/t.sp/.85;t.cyc=2*(t.tl+DWELL);t.xs=[];t.seg=[];return}
    var half=t.cars*(CARL+CARGAP)/2/t.len,xs=[];STAT.forEach(function(st){if(st.c===t.c)xs.push((((t.dir>0?st.s:1-st.s)+half)%1+1)%1)});xs.sort(function(a,b){return a-b});t.xs=xs;
    t.seg=xs.map(function(x,i){var d=((xs[(i+1)%xs.length]-x)%1+1)%1||1;return {dx:d,tt:d*t.len/(Math.abs(t.sp)||1)/.85}});t.cyc=0;t.seg.forEach(function(g3){t.cyc+=DWELL+g3.tt})});
  function trainX(tr,t){
    if(!tr.xs.length)return ((tr.off+t*Math.abs(tr.sp)/tr.len)%1+1)%1;
    var tt=(((t+tr.off*tr.cyc)%tr.cyc)+tr.cyc)%tr.cyc;
    for(var i=0;i<tr.xs.length;i++){var sg=tr.seg[i],tot=DWELL+sg.tt;
      if(tt<tot){if(tt<DWELL)return tr.xs[i];var f=(tt-DWELL)/sg.tt;f=f*f*f*(f*(f*6-15)+10);return (tr.xs[i]+sg.dx*f)%1}
      tt-=tot}
    return tr.xs[0]}
  var carBodyM=new T.MeshBasicMaterial({fog:true}),carWinM=new T.MeshBasicMaterial({fog:true}),carStripeM=new T.MeshBasicMaterial({fog:true});
  function cabGeo(){var g=new T.BoxGeometry(2.6,2.7,CARL,2,2,6),pa=g.attributes.position,Z0=CARL/2-1.8;
    for(var i=0;i<pa.count;i++){var z=pa.getZ(i);if(z>Z0){var k=(z-Z0)/1.8;k*=k;pa.setX(i,pa.getX(i)*(1-.52*k));if(pa.getY(i)>0)pa.setY(i,pa.getY(i)-1.05*k)}}return g}
  var carMid=new T.InstancedMesh(new T.BoxGeometry(2.6,2.7,CARL),carBodyM,Math.max(1,nMid)),carCab=new T.InstancedMesh(cabGeo(),carBodyM,trains.length*2),
      carWin=new T.InstancedMesh(new T.BoxGeometry(2.72,.88,CARL-2.1),carWinM,nCars),carStripe=new T.InstancedMesh(new T.BoxGeometry(2.68,.34,CARL-1.2),carStripeM,nCars),
      trailInst=TRAIL_N?new T.InstancedMesh(new T.BoxGeometry(1.6,.22,5.6),trailM,trains.length*TRAIL_N):null;
  carMid.frustumCulled=carCab.frustumCulled=carWin.frustumCulled=carStripe.frustumCulled=false;
  scene.add(carMid,carCab,carWin,carStripe);
  if(trailInst){trailInst.frustumCulled=false;scene.add(trailInst)}
  var headGlowM=new T.SpriteMaterial({map:gTex,transparent:true,depthWrite:false,color:0xfff0c0,opacity:.9}),headGlows=trains.map(function(){var sp=new T.Sprite(headGlowM);sp.scale.set(16,16,1);scene.add(sp);return sp});
  var tailGlowM=new T.SpriteMaterial({map:gTex,transparent:true,depthWrite:false,color:0xff3a2a,opacity:.8}),tailGlows=trains.map(function(){var sp=new T.Sprite(tailGlowM);sp.scale.set(6,6,1);scene.add(sp);return sp});
  var trD=new T.Object3D(),trP=new T.Vector3(),trT=new T.Vector3(),trTarget=new T.Vector3(),trUp=new T.Vector3(0,.3,0),heroS=0,heroOn=false;
  function setCar(tr,c,p,tg,flip){
    trD.position.copy(p);trD.scale.set(1,1,1);trTarget.copy(p);if(flip)trTarget.sub(tg);else trTarget.add(tg);trD.lookAt(trTarget);trD.updateMatrix();
    if(c===0)carCab.setMatrixAt(tr.k0,trD.matrix);else if(c===tr.cars-1)carCab.setMatrixAt(tr.k0+1,trD.matrix);else carMid.setMatrixAt(tr.m0+c-1,trD.matrix);
    trD.position.y+=.36;trD.updateMatrix();carWin.setMatrixAt(tr.i0+c,trD.matrix);
    trD.position.y-=1.08;trD.updateMatrix();carStripe.setMatrixAt(tr.i0+c,trD.matrix)}
  function setTrail(idx,p,tg,scale){
    if(!trailInst||!trailInst.visible)return;
    trD.position.copy(p);trD.position.y-=.32;trD.scale.set(scale,scale,scale);trTarget.copy(trD.position).add(tg);trD.lookAt(trTarget);trD.updateMatrix();
    trailInst.setMatrixAt(idx,trD.matrix)}
  // MONSOON RAIN: GPU-light instanced streaks wrapped around camera position (off until toggled in Free Fly)
  var rainOn=false,rainM=new T.MeshBasicMaterial({color:0xc8e4ff,transparent:true,opacity:.42,depthWrite:false,fog:true});
  var rainInst=new T.InstancedMesh(new T.BoxGeometry(.14,7.5,.14),rainM,PERF.rainN),rainDrops=[],rainD=new T.Object3D();
  rainInst.frustumCulled=false;rainInst.visible=false;
  for(var rdi=0;rdi<PERF.rainN;rdi++)rainDrops.push({ox:(Math.random()-.5)*220,oy:(Math.random()-.5)*140,oz:(Math.random()-.5)*220,sp:130+Math.random()*70});
  scene.add(rainInst);
  function rainUpdate(dt){
    cityU.uRain.value+=(rainOn?1:0-cityU.uRain.value)*Math.min(1,dt*3.5);
    if(!rainOn){if(rainInst.visible)rainInst.visible=false;if(boltLine.visible)boltLine.visible=false;return}
    rainInst.visible=true;
    var cx=cam.position.x,cy=cam.position.y,cz=cam.position.z;
    for(var i=0;i<rainDrops.length;i++){
      var d0=rainDrops[i];d0.oy-=d0.sp*dt;if(d0.oy<-70)d0.oy+=140;
      rainD.position.set(cx+d0.ox,cy+d0.oy,cz+d0.oz);rainD.rotation.set(0,0,.09);rainD.scale.set(1,1,1);rainD.updateMatrix();
      rainInst.setMatrixAt(i,rainD.matrix);
    }
    rainInst.instanceMatrix.needsUpdate=true;
    lightningUpdate(dt);
  }
  // MONSOON SHEET LIGHTNING + WEB AUDIO THUNDER: jagged bolt behind Merdeka 118 / Exchange 106 when raining
  var boltPts=new Float32Array(7*3),boltGeo=new T.BufferGeometry();boltGeo.setAttribute('position',new T.BufferAttribute(boltPts,3));
  var boltM=new T.LineBasicMaterial({color:0xdcefff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false});
  var boltLine=new T.Line(boltGeo,boltM);boltLine.visible=false;boltLine.renderOrder=10;scene.add(boltLine);
  var boltWait=4.5,boltLife=0,boltFlash=0;
  function lightningUpdate(dt){
    if(reduce)return;
    boltWait-=dt;
    if(boltWait<=0){
      boltWait=6+Math.random()*7.5;boltLife=.26;
      var bx=(Math.random()<.5?LAY.mer[0]:LAY.ex[0])+(Math.random()-.5)*140,bz=(Math.random()<.5?LAY.mer[1]:LAY.ex[1])-60-(Math.random()*90);
      for(var k=0;k<7;k++){var f=k/6;boltPts[k*3]=bx+(k>0&&k<6?(Math.random()-.5)*28:0);boltPts[k*3+1]=360*(1-f)+12;boltPts[k*3+2]=bz+(k>0&&k<6?(Math.random()-.5)*24:0)}
      boltGeo.attributes.position.needsUpdate=true;boltLine.visible=true;
      setTimeout(function(){if(rainOn&&!document.hidden){try{document.dispatchEvent(new CustomEvent('sfx-cue',{detail:{name:'thunder'}}))}catch(e){}}},750+Math.random()*700);
    }
    if(boltLife>0){
      boltLife-=dt;
      var pulse=boltLife>.18?1:(boltLife>.11?.15:(boltLife>.04?.85:0));
      boltM.opacity=pulse;boltFlash=pulse*.55;
      if(boltLife<=0){boltLine.visible=false;boltFlash=0}
    }
  }
  // KLCC LAKE SYMPHONY FOUNTAIN (open KLCC Park plaza at (72, 62), clear of Suria KLCC & viaduct):
  // Sculpted stone reflecting basin + 180 real ballistic parabolic water-spray droplets reacting gently to audio
  var ftnX=72,ftnZ=62,ftnGrp=new T.Group();ftnGrp.position.set(ftnX,0,ftnZ);scene.add(ftnGrp);
  var ftnRimM=new T.MeshBasicMaterial({color:0x1b2d4a,fog:true});
  var ftnRim=new T.Mesh(new T.RingGeometry(13.2,14.8,48),ftnRimM);ftnRim.rotation.x=-Math.PI/2;ftnRim.position.y=.26;ftnGrp.add(ftnRim);if(DIST)ftnRim.visible=false;
  var ftnPoolM=new T.MeshBasicMaterial({color:0x1a4475,transparent:true,opacity:.86,fog:true});
  var ftnPool=new T.Mesh(new T.CircleGeometry(13.2,48),ftnPoolM);ftnPool.rotation.x=-Math.PI/2;ftnPool.position.y=.22;ftnGrp.add(ftnPool);if(DIST)ftnPool.visible=false; // the lake itself is in the ground shader now
  var ftnRingM=new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.55,depthWrite:false,fog:true});
  [3.4,7.8].forEach(function(rr){var rg=new T.Mesh(new T.RingGeometry(rr-.22,rr+.22,40),ftnRingM);rg.rotation.x=-Math.PI/2;rg.position.y=.30;rg.visible=!DIST;ftnGrp.add(rg)});
  var FTN_N=PERF.tier==='low'?100:180,ftnPos=new Float32Array(FTN_N*3),ftnCol=new Float32Array(FTN_N*3),ftnMeta=[];
  for(var fi=0;fi<FTN_N;fi++){
    var tier=fi<48?0:(fi<114?1:2),ang=(fi*2.39996)%6.2832;
    var r0=tier===0?.8:(tier===1?3.4:7.8);
    var vOut=tier===0?(1.2+(fi%5)*.4):(tier===1?(3.6+(fi%4)*.5):(2.8+(fi%4)*.45));
    var vUp=tier===0?(10.5+(fi%6)*.65):(tier===1?(8.2+(fi%5)*.45):(6.2+(fi%4)*.4));
    ftnMeta.push({r0:r0,ang:ang,vOut:vOut,vUp:vUp,tier:tier,ph:(fi%20)/20});
    var goldish=tier===1;
    ftnCol[fi*3]=goldish?1.0:.74;ftnCol[fi*3+1]=goldish?.86:.92;ftnCol[fi*3+2]=goldish?.56:1.0;
  }
  var ftnGeo=new T.BufferGeometry();ftnGeo.setAttribute('position',new T.BufferAttribute(ftnPos,3));ftnGeo.setAttribute('color',new T.BufferAttribute(ftnCol,3));
  var ftnM=new T.PointsMaterial({size:PERF.tier==='low'?2.2:2.7,map:gTex,vertexColors:true,transparent:true,opacity:.78,depthWrite:false,fog:true});
  var ftnPts=new T.Points(ftnGeo,ftnM);ftnPts.frustumCulled=false;ftnGrp.add(ftnPts);
  var ftnBass=0,ftnTreb=0;
  function fountainUpdate(time,still){
    var t=still?0.45:time*.00058,kNight=cityU.uNight.value,G=18.0;
    ftnM.opacity=.46+.44*kNight;ftnRingM.opacity=.22+.48*kNight;
    for(var i=0;i<FTN_N;i++){
      var fm=ftnMeta[i],u=(t+fm.ph)%1,boost=fm.tier===0?1+ftnBass*.42:(fm.tier===1?1+ftnTreb*.32:1+ftnBass*.22);
      var vu=fm.vUp*boost,tf=u*(2*vu/G),r=fm.r0+fm.vOut*tf*.62,y=Math.max(.32,vu*tf-.5*G*tf*tf);
      ftnPos[i*3]=Math.cos(fm.ang)*r;ftnPos[i*3+1]=y;ftnPos[i*3+2]=Math.sin(fm.ang)*r;
    }
    ftnGeo.attributes.position.needsUpdate=true;
  }
  // SKYLINE FIREWORKS (Free-Fly celebration + 8/8 Flight Log Passport Grand Finale boost — cobalt, ice-white & champagne gold, zero pink)
  var fwOn=false,FW_N=PERF.tier==='low'?120:180,fwPos=new Float32Array(FW_N*3),fwCol=new Float32Array(FW_N*3),fwVel=[],fwLife=new Float32Array(FW_N),fwTimer=0;
  var fwGeo=new T.BufferGeometry();fwGeo.setAttribute('position',new T.BufferAttribute(fwPos,3));fwGeo.setAttribute('color',new T.BufferAttribute(fwCol,3));
  var fwM=new T.PointsMaterial({size:PERF.tier==='low'?4.5:5.5,map:gTex,transparent:true,opacity:.95,vertexColors:true,blending:T.AdditiveBlending,depthWrite:false,fog:false});
  var fwPts=new T.Points(fwGeo,fwM);fwPts.visible=false;fwPts.frustumCulled=false;fwPts.renderOrder=9;scene.add(fwPts);
  for(var fwi=0;fwi<FW_N;fwi++){fwVel.push({vx:0,vy:0,vz:0});fwPos[fwi*3+1]=-999}
  var FW_PAL=[[1,.84,.48],[.55,.86,1],[1,.97,.88],[.32,.68,1]];
  function launchShell(slot){
    var grand=window.FlightLog&&FlightLog.count&&FlightLog.count()>=8;
    var anchor=Math.random()<.5?LM[0].top:LM[1].top;
    var ox=anchor.x+(Math.random()-.5)*64,oy=anchor.y+28+Math.random()*46,oz=anchor.z+(Math.random()-.5)*64;
    var pal=FW_PAL[(Math.random()*FW_PAL.length)|0],chunk=Math.floor(FW_N/3),i0=slot*chunk,i1=Math.min(FW_N,i0+chunk);
    for(var i=i0;i<i1;i++){
      var th=Math.random()*6.2832,ph=Math.acos(2*Math.random()-1),sp=(grand?46:34)*(.45+.55*Math.random());
      fwPos[i*3]=ox;fwPos[i*3+1]=oy;fwPos[i*3+2]=oz;
      fwVel[i].vx=Math.sin(ph)*Math.cos(th)*sp;fwVel[i].vy=Math.cos(ph)*sp+10;fwVel[i].vz=Math.sin(ph)*Math.sin(th)*sp;
      fwCol[i*3]=pal[0];fwCol[i*3+1]=pal[1];fwCol[i*3+2]=pal[2];
      fwLife[i]=1.5+Math.random()*.8;
    }
    try{document.dispatchEvent(new CustomEvent('sfx-cue',{detail:{name:'firework'}}))}catch(e){}
  }
  var fwSlot=0;
  function fireworksUpdate(dt){
    if(!fwOn){if(fwPts.visible)fwPts.visible=false;return}
    fwPts.visible=true;
    var grand=window.FlightLog&&FlightLog.count&&FlightLog.count()>=8;
    fwTimer-=dt;
    if(fwTimer<=0){fwTimer=grand?.75:1.25;launchShell(fwSlot);fwSlot=(fwSlot+1)%3}
    for(var i=0;i<FW_N;i++){
      if(fwLife[i]<=0){fwPos[i*3+1]=-999;continue}
      fwLife[i]-=dt;
      fwVel[i].vx*=.97;fwVel[i].vz*=.97;fwVel[i].vy-=22*dt;
      fwPos[i*3]+=fwVel[i].vx*dt;fwPos[i*3+1]+=fwVel[i].vy*dt;fwPos[i*3+2]+=fwVel[i].vz*dt;
      var fade=clamp(fwLife[i]/1.4,0,1);
      fwCol[i*3]*=(.992+.008*fade);fwCol[i*3+1]*=(.992+.008*fade);fwCol[i*3+2]*=(.992+.008*fade);
    }
    fwGeo.attributes.position.needsUpdate=true;fwGeo.attributes.color.needsUpdate=true;
  }
  var railTick=0,trafT=0;
  function railUpdate(time,still){
    if(!still&&PERF.simSkip>1&&!trainCamOn&&(++railTick%PERF.simSkip)!==0)return;
    var t=still?0:time*.001;if(traffic&&!still&&time-trafT>=30){trafT=time;traffic(t)}
    for(var k=0;k<trains.length;k++){var tr=trains[k];
      if(tr.pp){
        var tt=(((t+tr.off*tr.cyc)%tr.cyc)+tr.cyc)%tr.cyc,cc,dd=1,ez=function(f){return f*f*f*(f*(f*6-15)+10)},st2=(CARL+CARGAP)/tr.len,moving=false;
        if(tt<DWELL)cc=tr.hh;else{tt-=DWELL;if(tt<tr.tl){cc=tr.hh+tr.D*ez(tt/tr.tl);moving=true}else{tt-=tr.tl;dd=-1;if(tt<DWELL)cc=1-tr.hh;else{tt-=DWELL;cc=1-tr.hh-tr.D*ez(Math.min(1,tt/tr.tl));moving=true}}}
        for(var c2=0;c2<tr.cars;c2++){var uu=Math.min(1,Math.max(0,cc+dd*((tr.cars-1)/2-c2)*st2));tr.c.getPointAt(uu,trP);tr.c.getTangentAt(uu,trT);if(dd<0)trT.negate();setCar(tr,c2,trP,trT,c2===tr.cars-1)}
        var uf=Math.min(1,Math.max(0,cc+dd*(tr.cars-1)/2*st2));tr.c.getPointAt(uf,trP);tr.c.getTangentAt(uf,trT);if(dd<0)trT.negate();
        tr.headP.copy(trP);tr.headT.copy(trT);
        headGlows[k].visible=true;headGlows[k].position.copy(trP).addScaledVector(trT,CARL*.55).add(trUp);
        var ub=Math.min(1,Math.max(0,cc-dd*(tr.cars-1)/2*st2));tr.c.getPointAt(ub,trP);tr.c.getTangentAt(ub,trT);if(dd<0)trT.negate();tailGlows[k].visible=true;tailGlows[k].position.copy(trP).addScaledVector(trT,-CARL*.55).add(trUp);
        if(trailInst&&trailInst.visible)for(var q2=0;q2<TRAIL_N;q2++){var tu2=Math.min(1,Math.max(0,ub-dd*(q2+1)*5.4/tr.len));tr.c.getPointAt(tu2,trP);tr.c.getTangentAt(tu2,trT);setTrail(tr.t0+q2,trP,trT,moving?Math.max(.08,1-q2/TRAIL_N):0)}
        continue}
      var x=tr.hero?heroS:trainX(tr,t),dir=tr.dir,step=(CARL+CARGAP)/tr.len;
      for(var c=0;c<tr.cars;c++){var xc=(((x-c*step)%1)+1)%1,u=dir>0?xc:(1-xc)%1;tr.c.getPointAt(u,trP);tr.c.getTangentAt(u,trT);if(dir<0)trT.negate();setCar(tr,c,trP,trT,c===tr.cars-1)}
      var uh=dir>0?x%1:(1-x)%1;tr.c.getPointAt(uh,trP);tr.c.getTangentAt(uh,trT);if(dir<0)trT.negate();
      tr.headP.copy(trP);tr.headT.copy(trT);
      headGlows[k].visible=true;headGlows[k].position.copy(trP).addScaledVector(trT,CARL*.55).add(trUp);
      var xt=(((x-(tr.cars-1)*step)%1)+1)%1,ut=dir>0?xt:(1-xt)%1;tr.c.getPointAt(ut,trP);tr.c.getTangentAt(ut,trT);if(dir<0)trT.negate();tailGlows[k].visible=true;tailGlows[k].position.copy(trP).addScaledVector(trT,-CARL*.55).add(trUp);
      if(trailInst&&trailInst.visible){var tStep=5.8/tr.len;for(var q=0;q<TRAIL_N;q++){var tx2=(((xt-(q+1)*tStep)%1)+1)%1,tu=dir>0?tx2:(1-tx2)%1;tr.c.getPointAt(tu,trP);tr.c.getTangentAt(tu,trT);if(dir<0)trT.negate();setTrail(tr.t0+q,trP,trT,Math.max(.12,1-q/TRAIL_N))}}}
    carMid.instanceMatrix.needsUpdate=true;carCab.instanceMatrix.needsUpdate=true;carWin.instanceMatrix.needsUpdate=true;carStripe.instanceMatrix.needsUpdate=true;if(trailInst&&trailInst.visible)trailInst.instanceMatrix.needsUpdate=true}
  // Aircraft warning lights: a red double flash on the tip of every landmark (and on both Petronas spires), instead of lit rooms up there.
  var BEAC=(function(){var a=lp('klcc',11,-10),b=lp('klcc',-11,10),m=crown('mer'),e=crown('ex'),k=crown('kl');return [[a[0],134,a[1]],[b[0],134,b[1]],[m[0],193,m[1]],[e[0],136,e[1]],[k[0],130+KL_Y,k[1]]]})(); // both Petronas spires, then the tips of Merdeka 118, The Exchange 106 and Menara KL atop Bukit Nanas
  var beacons=BEAC.map(function(b,i){var m=new T.SpriteMaterial({map:gTex,transparent:true,depthWrite:false,color:0xff3a2a,fog:false,opacity:0}),sp=new T.Sprite(m);sp.scale.set(i===2?22:14,i===2?22:14,1);sp.position.set(b[0],b[1],b[2]);sp.renderOrder=6;g.add(sp);return{m:m,ph:i*.37}});
  function beaconUpdate(time){var t=time/1000;beacons.forEach(function(b){var p=((t/1.7+b.ph)%1+1)%1,a=(p<.09||(p>.2&&p<.29))?1:.08;b.m.opacity=a*beaconK;b.m.blending=beaconAdd?T.AdditiveBlending:T.NormalBlending})}
  moonG.position.set(-265,326,-831); // locked behind the skyline as the page opens, high enough to clear the tops
  function sciUpdate(time,still,inRide){
    beaconUpdate(time);
    var t=still?0:time*.001,cl=Math.hypot(cam.position.x,cam.position.z)||1,dx=cam.position.x/cl,dz=cam.position.z/cl;
    stars.rotation.y=t*.004;
    /* the moon is locked to one place in the sky (owner's call: it used to follow the camera and hop between clear spots) */
    moon.rotation.y=t*.03;moonRing.rotation.z=t*.02;moonRing2.rotation.z=-t*.015;
    moon2.position.set(Math.cos(t*.22)*170,Math.sin(t*.22)*28,Math.sin(t*.22)*170);
    for(var g=0;g<gyros.length;g++){gyros[g].ring.rotation.z=t*.5*gyros[g].sp;gyros[g].h.rotation.y+=still?0:.0016*gyros[g].sp}
    railUpdate(time,still)}
  // ===== TIME OF DAY: SceneTime =====
  // t runs 0 (plain day), 1 (golden hour), 2 (night). Three parameter sets are built ONCE (TB below, one row per parameter: [day, golden, night]; colours as hex, converted to OKLab here).
  // applyTime(t) blends the two neighbouring sets into the shader uniforms and a few dozen material colours: no CSS reads, no material rebuilds, no shader recompiles, at most once per frame
  // and only when t changed. The page's sky gradient (an inline gradient on <body>, mirroring the shader's sky) is written at most 10 times a second, and only when it changed (not at all under <html data-daycycle>, which writes it itself).
  // Day = the old light theme and night = the old dark theme, number for number, so t 0 and t 2 look as they always did.
  function s2l(c){return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)}
  function l2s(c){c=c<0?0:c>1?1:c;return c<=.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-.055}
  function lab(h){var n=parseInt(h.slice(1),16),r=s2l((n>>16&255)/255),g=s2l((n>>8&255)/255),b=s2l((n&255)/255),
      l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
    return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
  function mixc(o,A,B,f){var L=A[0]+(B[0]-A[0])*f,a=A[1]+(B[1]-A[1])*f,b=A[2]+(B[2]-A[2])*f,
      l=L+.3963377774*a+.2158037573*b,m=L-.1055613458*a-.0638541728*b,s=L-.0894841775*a-1.291485548*b;l=l*l*l;m=m*m*m;s=s*s*s;
    o.r=l2s(4.0767416621*l-3.3077115913*m+.2309699292*s);o.g=l2s(-1.2684380046*l+2.6097574011*m-.3413193965*s);o.b=l2s(-.0041960863*l-.7034186147*m+1.707614701*s)}
  // [day, golden hour, night]. Golden hour: dusky blue-violet zenith, an amber sky at the horizon, a low warm sun, pale cream lit faces, violet shade, long amber haze, windows just starting to glow.
  // No magenta or pink anywhere in it (the owner's rule); the day column is the one blue family.
  var TB={
    far:['#b9d0ee','#c2b6d2','#1a1b3a'],mid:['#8ab2e6','#a597ca','#10183a'],near:['#5c92dc','#8a7cb8','#16224d'],ground:['#8ab2e6','#b3a4c4','#0d1230'],glass2:['#5c92dc','#968ac2','#0e1838'],
    ring:['#a2c3f0','#ffc07a','#7fd3ff'],orb:['#2c63c9','#6a5cb4','#3d79e0'],glass:['#e8f1fd','#ffe6c0','#7fd3ff'],line:['#3a84ea','#f0a444','#3aa0ee'],
    sky1:['#fcfeff','#3a60a2','#050a1a'],skyM:['#e4f0fa','#eea25f','#141f52'],sky3:['#e4f0fa','#ffd79a','#6a4030'],fog:['#e4f0fa','#f1b27c','#3f2f41'],
    sunC:['#ffffff','#ffd9a4','#b0b4ff'],litC:['#f8fcff','#fff1d2','#f8fcff'],sunGlow:['#ffe6b0','#ffae55','#ffae55'],sunDisc:['#fffdf2','#fffbe8','#fffbe8'],
    star:['#5c92dc','#ffffff','#ffffff'],moon:['#5c92dc','#eac9aa','#c4cfee'],moon2:['#8ab2e6','#e2c6ac','#cfd8f2'],halo:['#ffffff','#ffd6a0','#9dbbff'],moonRing:['#5c92dc','#e9c9a4','#bcd2ff'],
    tree:['#3f78c8','#51665f','#0b2136'],roof:['#a9c8f2','#b7a29a','#16305f'],road:['#f1f7ff','#cca37a','#1b2140'],plane:['#3a78dc','#fff0da','#c9d8f4'],edge:['#8fb6ec','#ffd9a0','#d09a5c'],mark:['#5f94e6','#fff0cf','#a9c0ec'],carA:['#ffffff','#fff0c8','#ffeec2'],carB:['#1f56bd','#ff9a4a','#ff5a3c'],
    hwall:['#f1f6ff','#f7dfbd','#6d6b86'],hbrick:['#a4c3ef','#cf9a72','#4a4666'],hrose:['#a9c3ee','#dd9a84','#5d4c68'],hdome:['#3f86cf','#5f9488','#1c5168'],hroof:['#3b76cc','#875448','#1b2f61'],hgrass:['#7dabe8','#7f8a6c','#0d3148'],hplaza:['#dbe8fb','#d8b78f','#232f5c'],hwater:['#2161d6','#4b5c9b','#071a48'],hwin:['#2c63c9','#ffd08a','#ffd27f'],hsteam:['#ffffff','#fff0d8','#8fa3d6'],hsteam2:['#b9d3f7','#c99a86','#27345f'],
    rail:['#2f7fe0','#ffcf8a','#7fd3ff'],deck:['#86aee6','#8d84a6','#16264e'],portal:['#4c82d1','#c29f90','#3d79e0'],trail:['#3a84ea','#ffbe6b','#ffd480'],
    pillar:['#7ba6e2','#857ea2','#121d42'],stPlat:['#5c92dc','#9a8cbd','#10183a'],stPost:['#5c92dc','#9a8cbd','#7fd3ff'],stCan:['#ffffff','#ffe9c8','#7fd3ff'],
    carBody:['#f6fbff','#fff0da','#1b3d73'],carWin:['#0b2a6b','#5a4a88','#fff1b8'],carStripe:['#1559c9','#e0842a','#7fd3ff'],headGlow:['#ffffff','#ffe2a8','#fff0c0'],
    gyro:['#3a84ea','#ffc27a','#7fd3ff'],pulse:['#3a84ea','#ffcf8a','#7fd3ff'],
    stop:[1,.6,.58],fogN:[620,500,520],fogF:[1700,1650,1500],nightU:[0,.24,1],gold:[0,1,0],wrap:[0,.2,0],glint:[0,.5,0],
    light:[[-.42,.74,.52],[.95,.2,-.3],[-.42,.74,.52]],litMul:[[1,1,1],[1.08,1,.9],[3,3,1.9]],midMul:[[1,1,1],[1,.97,1.04],[.95,.95,.95]],litMix:[.42,.5,0],shadeMul:[[.46,.62,.95],[.62,.55,.78],[.45,.5,.7]],hazeK:[.5,.92,.55],sunAmt:[.5,1,1],
    towEm:[.28,.5,1],glassEm:[.15,.45,.9],gmEm:[.04,.2,0],amb:[.5,.5,.45],
    starO:[.38,0,1],moonO:[.85,.3,.38],ringO:[.55,.4,.5],gyroO:[.75,.8,.85],sunO:[0,1,0],lines:[0,0,1],beacon:[.45,.7,1],
    railO2:[.3,.3,.25],trailO:[.22,.48,.78],stCanO:[.65,.5,.32],headO:[.5,.7,.95],tailO:[.35,.6,.9],beamO:[.6,.65,.7],haloO:[.8,.85,.9],polyO:[.7,.75,.8],linkO:[.6,.6,.5]};
  var SET=[{},{},{}],tk,ti,tv0;
  for(tk in TB)for(ti=0;ti<3;ti++){tv0=TB[tk][ti];SET[ti][tk]=typeof tv0==='string'?lab(tv0):tv0}
  var CC={},TA,TBb,TF=0;
  function cc(k){return CC[k]||(CC[k]=new T.Color())}
  function pick(t){if(t<=1){TA=SET[0];TBb=SET[1];TF=t}else{TA=SET[1];TBb=SET[2];TF=t-1}}
  function cmix(k,o){mixc(o||cc(k),TA[k],TBb[k],TF);return o||CC[k]}
  function nn(k){return TA[k]+(TBb[k]-TA[k])*TF}
  function vmix(k,o){var a=TA[k],b=TBb[k];o.set(a[0]+(b[0]-a[0])*TF,a[1]+(b[1]-a[1])*TF,a[2]+(b[2]-a[2])*TF);return o}
  var ROLES=['far','mid','near','ground','glass2','ring','orb','tree','deck','pillar','roof','road','plane','hwall','hbrick','hrose','hdome','hroof','hgrass','hplaza'],addNow=null,starSwap=null,beaconK=.45,beaconAdd=false,cssOn=false,cssAt=0,cssTimer=0,cssLast='',tDirty=true,tLast=-1;
  scene.fog=new T.Fog(0xe4f0fa,620,1700);
  var fogN0=620,fogF0=1700; // base fog (applyTime sets them); the finale pushes it back
  function setAdd(add){ // the additive glow materials: normal blending by day and golden hour, additive from t 1.5
    if(add===addNow)return;addNow=add;var b=add?T.AdditiveBlending:T.NormalBlending,L=[railM,railM2,trailM,stCanM,gyroM,beamM,haloM,radarM,polyM];
    for(var i=0;i<L.length;i++)L[i].blending=b;beaconAdd=add}
  function hex3(c){return '#'+c.getHexString()}
  var skyDiv=null;function skyEl(){if(!skyDiv){skyDiv=document.getElementById('skybg');if(!skyDiv){skyDiv=document.createElement('div');skyDiv.id='skybg';skyDiv.setAttribute('aria-hidden','true');document.body.insertBefore(skyDiv,document.body.firstChild)}}return skyDiv} // the sky gradient lives on its own fixed layer (scene.css #skybg): a fixed body background repaints the whole page on every scroll
  if(document.body)skyEl(); // always present (scene.css gives it the day gradient); writeCss only overrides it for golden hour and night
  function writeCss(){cssTimer=0;cssAt=performance.now();if(root.hasAttribute('data-daycycle')||!document.body)return;
    // The sky behind the canvas: one inline gradient on <body>. (Not CSS variables on <html>: a variable change on the root makes the browser recompute the style of every element on the page, 15 to 20 ms on a long page; a background on body alone costs a repaint.)
    var g='linear-gradient('+hex3(cc('sky1'))+','+hex3(cc('skyM'))+' '+(TU.uStop.value*100).toFixed(1)+'%,'+hex3(cc('sky3'))+')';if(g===cssLast)return;cssLast=g;skyEl().style.backgroundImage=g}
  function queueCss(){if(cssTimer)return;var w=100-(performance.now()-cssAt);if(w<=0)writeCss();else cssTimer=setTimeout(writeCss,w)}
  function applyTime(t){
    tLast=t;pick(t);var i,add=t>=1.5,night=t>1;
    for(i=0;i<ROLES.length;i++)cmix(ROLES[i]);
    for(i=0;i<mats.length;i++){var r=mats[i].userData.role;if(r)mats[i].color.copy(CC[r])}
    cmix('sky1');cmix('skyM');cmix('sky3');TU.uSky1.value.copy(CC.sky1);TU.uSky2.value.copy(CC.skyM);TU.uSky3.value.copy(CC.sky3);TU.uStop.value=nn('stop');
    scene.fog.color.copy(cmix('fog'));fogN0=nn('fogN');fogF0=nn('fogF');
    vmix('light',TU.uLight.value).normalize();vmix('litMul',TU.uLitMul.value);vmix('midMul',TU.uMidMul.value);vmix('shadeMul',TU.uShadeMul.value);
    TU.uLitMix.value=nn('litMix');TU.uHazeK.value=nn('hazeK');TU.uSunAmt.value=nn('sunAmt');TU.uGold.value=nn('gold');TU.uWrap.value=nn('wrap');TU.uGlint.value=nn('glint');
    cmix('litC',TU.uLitC.value);cmix('sunC',sun.color);cityU.uNight.value=nn('nightU');cityU.uGoldF.value=nn('gold');
    ftnM.blending=add?T.AdditiveBlending:T.NormalBlending;ftnPoolM.color.setHex(night?0x081a38:(t>.5?0x5c4844:0x2d7ab8));ftnRimM.color.setHex(night?0x111e38:(t>.5?0x5c4c58:0x6a84a4));
    carAM.color.copy(cmix('carA'));carBM.color.copy(cmix('carB'));edgeM.color.copy(cmix('edge'));markM.color.copy(cmix('mark'));hM.win.color.copy(cmix('hwin'));hM.water.color.copy(cmix('hwater'));steamU.uC.value.copy(cmix('hsteam'));steamU.uS.value.copy(cmix('hsteam2'));
    tower.emissive.copy(cmix('glass'));tower.emissiveIntensity=nn('towEm');glassM.emissive.copy(CC.ring);glassM.emissiveIntensity=nn('glassEm');
    glassModelM.emissive.copy(CC.ring);glassModelM.emissiveIntensity=nn('gmEm');ringM.color.copy(CC.ring);specks.material.color.copy(CC.ring);baseAmb=amb.intensity=nn('amb');
    // sci-fi layer: stars (white and additive from golden hour on; faint blue dots by day), moon, sun, night creases, beacons
    if(night!==starSwap){starSwap=night;starM.blending=night?T.AdditiveBlending:T.NormalBlending;starGeo.setAttribute('color',night?starAD:starAL)}
    starM.color.copy(cmix('star'));starM.opacity=nn('starO');
    moonM.color.copy(cmix('moon'));moon2M.color.copy(cmix('moon2'));moonHalo.material.color.copy(cmix('halo'));moonHalo.material.opacity=nn('moonO');ringMat.color.copy(cmix('moonRing'));ringMat.opacity=nn('ringO');
    var so=nn('sunO');sunG.visible=so>.01;if(sunG.visible){sunGlow.material.color.copy(cmix('sunGlow'));sunGlow.material.opacity=so*.34;sunGlow2.material.color.copy(CC.sunGlow);sunGlow2.material.opacity=so*.16;sunDisc.material.color.copy(cmix('sunDisc'));sunDisc.material.opacity=Math.min(1,so*1.4)}
    var lk=curLines=nn('lines'),lv=lk>.01;for(i=0;i<nightLines.length;i++)nightLines[i].visible=lv;for(i=0;i<lineMats.length;i++)lineMats[i].m.opacity=lineMats[i].op*lk;if(t>.02)warmEdges();
    beaconK=nn('beacon');
    // rail, stations, trains, the light layer
    setAdd(add);
    railM.color.copy(cmix('rail'));railM2.color.copy(CC.rail);baseRailO2=railM2.opacity=nn('railO2');trailM.color.copy(cmix('trail'));trailM.opacity=nn('trailO');pillarM.color.copy(cmix('pillar'));stLampM.color.copy(CC.rail);stPlatM.color.copy(cmix('stPlat'));stPostM.color.copy(cmix('stPost'));
    stCanM.color.copy(cmix('stCan'));stCanM.opacity=nn('stCanO');carBodyM.color.copy(cmix('carBody'));carWinM.color.copy(cmix('carWin'));carStripeM.color.copy(cmix('carStripe'));
    headGlowM.color.copy(cmix('headGlow'));headGlowM.opacity=nn('headO');tailGlowM.opacity=nn('tailO');
    gyroM.color.copy(cmix('gyro'));baseGyroO=gyroM.opacity=nn('gyroO');
    cmix('line');beamM.color.copy(CC.line);beamM.opacity=nn('beamO');haloM.color.copy(CC.line);baseHaloO=haloM.opacity=nn('haloO');radarM.color.copy(CC.line);polyM.color.copy(CC.line);polyM.opacity=nn('polyO');linkM.color.copy(CC.line);linkM.opacity=nn('linkO');pulseM.color.copy(cmix('pulse'));
    if(cssOn)queueCss()}
  // SceneTime listener: remember that t changed, draw on the next frame; and (pages that do not run <html data-daycycle>) keep data-theme in step so the page's own dark rules follow: dark from t 1.5.
  ST._on(function(t){tDirty=true;need=true;if(root.hasAttribute('data-daycycle'))return;cssOn=true;var want=t>=1.5?'dark':'light';if(root.getAttribute('data-theme')!==want)root.setAttribute('data-theme',want)});
  function recolor(){tDirty=true;need=true}
  window.addEventListener('scenetheme',function(){recolor()});
  new MutationObserver(function(){ // the page's own theme button (or the T key) flips data-theme: follow it, unless the day cycle owns the theme
    if(root.hasAttribute('data-daycycle'))return;var dk=root.getAttribute('data-theme')==='dark',t=ST.get();
    if(dk&&t<1.5)ST.mode('night');else if(!dk&&t>=1.5)ST.mode('day')}).observe(root,{attributes:true,attributeFilter:['data-theme']});
  if(ST.get()===0&&root.getAttribute('data-theme')==='dark')ST.set(2); // a page that starts dark (stored choice, ?theme=dark) starts at night
  cssOn=ST.get()>0; // a page that starts at golden hour or night (remembered choice, ?time=) needs its sky gradient written; plain day is already what the stylesheet draws
  applyTime(ST.get());tDirty=false;
  var W=0,Hh=0,mobile=false,need=true,px=0,tx=0,cr=0,tr=0,vr={v:0},vx={v:0},dtF=.016,tgtPose=mob(END),curPose=mob(END),vPose=[{v:0},{v:0},{v:0},{v:0},{v:0},{v:0},{v:0},{v:0}];
  function size(){W=innerWidth;Hh=innerHeight;mobile=W<=820;renderer.setPixelRatio(Math.min(devicePixelRatio||1,PERF.dprCap));renderer.setSize(W,Hh,false);renderer.getDrawingBufferSize(TU.uRes.value);cam.aspect=W/Hh;cam.updateProjectionMatrix();need=true}
  var enter=document.getElementById('enter'),caps=enter?enter.querySelectorAll('.ride-cap'):[],roll=0,rideP=null,rideT=null,rideQ=null;
  // The page scroll is split in two: first the orbit round the skyline, then (inside #enter) the flight.
  // ---- THE DIRECTOR ----
  // Before the flight, every section of the page has its own camera shot. A shot (a "pose") is:
  //   [cx, cz, a, r, y, ty, sx, sy]  = look at (cx, ty, cz) from bearing a (degrees) at radius r and height y,
  //   with the picture pushed right by sx (and down by sy) as a fraction of the screen, so a panel can sit on the other side.
  // Poses are interpolated as bearings and radii, not as straight lines, so the camera sweeps round the building instead of through it.
  // The keys below are placed on the page by section: [section id, fraction down it, viewport offset, pose]. Keys are
  // spaced so a shot holds while its section is read and the move to the next one happens in the gap between them.
  // "Fly it again ...": shown over the finale. It cycles the view (plain, golden hour, night) and goes back to the start of the flight. The big picker in the flight HUD (assets/timeofday.js) does the same by choice.
  // "Hide HUD": one big toggle in the flight that clears every overlay (cockpit, captions, picker, skip, hints) for a clean view of the city.
  // Remembered per browser; the toggle itself always stays.
  (function(){if(root.hasAttribute('data-flight-only'))return; // /flight/ has its own UI switch
    var host=document.getElementById('fly-again');host=host&&host.parentNode;if(!host)return;
    var b=document.createElement('button');b.type='button';b.className='hud-tog';var rt=document.documentElement,K='hud-off';
    function set(v,save){rt.classList.toggle('hud-off',v);b.setAttribute('aria-pressed',v?'true':'false');b.setAttribute('aria-label',v?'Show HUD':'Hide HUD');
      b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(v?'<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>':'<path d="M3 3l18 18M10.6 5.1A10.5 10.5 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 4.4-1"/>')+'</svg><b>'+(v?'Show HUD':'Hide HUD')+'</b>';
      if(save)try{localStorage.setItem(K,v?'1':'0')}catch(e){}}
    var st=null;try{st=localStorage.getItem(K)}catch(e){}
    set(st==='1',false);b.addEventListener('click',function(){set(!rt.classList.contains('hud-off'),true)});host.appendChild(b)})();
  var again=document.getElementById('fly-again'),DBGCR=/[?&]dbg/.test(location.search);
  var freeBtn=null,freeHint=null,freeTime=null,freeWp=null,flyMap=null,flyMapCv=null,flyMapBg=null,flyMapOn=false,flyMapAt=0;
  var freeOn=false,freeDrag=false,freeLx=0,freeLy=0,fKeys={},trainCamOn=false,trainCamIdx=0,trainBtn=null,rainBtn=null,mapBtn=null,lapseOn=false,lapseBtn=null,lapsePhase=0,fwBtn=null,tourOn=false,tourBtn=null,tourCap=null,tourIdx=0,tourT=0,klWx='',klWet=false;
  var STATION_NOTES={
    'KLCC':'KLCC · Petronas Twin Towers (452 m) & Lake Symphony Park',
    'Bukit Nanas':'Bukit Nanas · KL Forest Eco Park ridge & Menara KL',
    'Merdeka':'Merdeka · Warisan Merdeka 118 (678.9 m, tallest in SEA)',
    'TRX':'TRX · Tun Razak Exchange financial core & Exchange 106',
    'Sentul':'Sentul · Northern end of the East Line',
    'KLCC Park':'KLCC Park · Lake Symphony, with the towers behind',
    'Ampang':'Ampang · Eastern end of the East Line',
    'KLIA':'KLIA · The airport station on the KTM line, right outside the terminal',
    'Subang Jaya':'Subang Jaya · KTM Komuter, west of the ring road',
    'Kajang':'Kajang · KTM Komuter, south of the city (and yes, satay)',
    'KL Sentral':'KL Sentral · Malaysia national rail interchange',
    'Chinatown':'Chinatown · Petaling Street, in the shadow of Merdeka 118',
    'Cheras':'Cheras · Southern end of the West Line'
  };
  function showTourNote(name){
    if(!tourCap)return;
    var txt=STATION_NOTES[name]||name;
    tourCap.textContent=txt;
    tourCap.classList.toggle('on',!!(txt&&freeOn));
  }
  function setTour(v){
    tourOn=!!v;
    if(tourBtn)tourBtn.setAttribute('aria-pressed',tourOn?'true':'false');
    if(tourOn){setTrainCam(false);tourIdx=0;tourT=0;glideToStation(STAT[0])}
    else if(tourCap)tourCap.classList.remove('on');
    need=true;
  }
  function setFireworks(v){
    fwOn=!!v;
    if(fwBtn)fwBtn.setAttribute('aria-pressed',fwOn?'true':'false');
    if(fwOn){fwTimer=0;if(ST.get()<1.3)ST.mode('night')}
    need=true;
  }
  function glideToStation(st){
    if(!st||!st.pos)return;
    setTrainCam(false);
    freeState.tcx=st.pos.x;freeState.tcz=st.pos.z;freeState.tcy=Math.max(18,st.pos.y+12);
    freeState.ta=Math.atan2(st.pos.z-GC[1],st.pos.x-GC[0])+.55;
    freeState.tr=112;freeState.ty=Math.max(46,st.pos.y+44);
    showTourNote(st.n);
    need=true;
  }
  // Silent live Kuala Lumpur weather telemetry (zero API key, graceful offline fallback)
  (function(){if(!window.fetch)return;fetch('https://api.open-meteo.com/v1/forecast?latitude=3.1579&longitude=101.7116&current=temperature_2m,rain,weather_code').then(function(r){return r.ok?r.json():null}).then(function(d){
    if(!d||!d.current)return;var temp=Math.round(d.current.temperature_2m),wet=(d.current.rain||0)>0||(d.current.weather_code>=51);
    klWet=wet;
    klWx='KL LIVE · '+temp+'°C · '+(wet?'RAIN':'CLEAR');
    if(cp&&cp.gps)cp.gps.textContent=klWx;
    if(wet&&freeOn&&!rainOn&&window.TimeOfDay&&TimeOfDay.current&&TimeOfDay.current()==='live')setRain(true);
  }).catch(function(){})})();
  var freeState={a:48*Math.PI/180,ta:48*Math.PI/180,y:112,ty:112,r:280,tr:280,cx:0,tcx:0,cz:-40,tcz:-40,cy:72,tcy:72};
  function setLapse(v){
    lapseOn=!!v;
    if(lapseBtn)lapseBtn.setAttribute('aria-pressed',lapseOn?'true':'false');
    if(lapseOn)lapsePhase=ST.get()*.5;
    need=true;
  }
  function setTrainCam(v,cycle){
    if(cycle&&trainCamOn){trainCamIdx=(trainCamIdx+1)%Math.min(3,trains.length);if(trainBtn){var s2=trainBtn.querySelector('span');if(s2)s2.textContent=trains[trainCamIdx].name||'Ride Train'}return}
    trainCamOn=!!v;
    if(trainBtn){trainBtn.setAttribute('aria-pressed',trainCamOn?'true':'false');var sp=trainBtn.querySelector('span');if(sp)sp.textContent=trainCamOn?(trains[trainCamIdx].name||'Riding'):'Ride Train'}
    if(trainCamOn&&window.FlightLog)window.FlightLog.unlock('traincam');
    need=true;
  }
  function setRain(v){
    rainOn=!!v;
    if(rainBtn)rainBtn.setAttribute('aria-pressed',rainOn?'true':'false');
    if(window.SFX&&window.SFX.setRain)window.SFX.setRain(rainOn);
    need=true;
  }
  function setMap(v){
    flyMapOn=!!v;
    if(flyMap)flyMap.classList.toggle('on',flyMapOn&&freeOn);
    if(mapBtn)mapBtn.setAttribute('aria-pressed',flyMapOn?'true':'false');
  }
  function buildTransitMapBg(){
    var S=220,cx=S/2,cy=S/2,sc=S/720,c=document.createElement('canvas');c.width=c.height=S;
    var g=c.getContext('2d'),p=new T.Vector3();
    g.fillStyle='rgba(5,11,26,.92)';g.fillRect(0,0,S,S);
    function mx(x){return cx+(x-GC[0])*sc}
    function my(z){return cy+(z-GC[1])*sc}
    function trace(curve,col,w,closed){
      g.beginPath();
      for(var i=0;i<=48;i++){curve.getPointAt(i/48,p);var px2=mx(p.x),py2=my(p.z);if(i===0)g.moveTo(px2,py2);else g.lineTo(px2,py2)}
      if(closed)g.closePath();g.strokeStyle=col;g.lineWidth=w;g.stroke();
    }
    g.save();g.setLineDash([4,3]);trace(mrtCurve,'rgba(255,210,122,.72)',1.8,false);g.restore();
    trace(skyCurve,'rgba(127,211,255,.82)',2,true);
    trace(ringCurve,'rgba(127,211,255,.6)',1.6,false);
    g.font='600 8.5px "JetBrains Mono",monospace';g.textAlign='center';
    for(var s=0;s<STAT.length;s++){
      if(STAT[s].far)continue;var st=STAT[s],sx2=mx(st.pos.x),sy2=my(st.pos.z);
      g.beginPath();g.arc(sx2,sy2,3.4,0,6.2832);g.fillStyle='#7fd3ff';g.fill();
      g.fillStyle='rgba(234,242,255,.88)';g.fillText(st.n,sx2,sy2-6);
    }
    return c;
  }
  function drawTransitMap(now){
    if(!flyMapOn||!freeOn||!flyMapCv)return;
    if(now-flyMapAt<62)return; // ~16 fps max: zero perf impact
    flyMapAt=now;
    if(!flyMapBg)flyMapBg=buildTransitMapBg();
    var g=flyMapCv.getContext('2d'),S=220,cx=S/2,cy=S/2,sc=S/720;
    g.drawImage(flyMapBg,0,0);
    // Live trains only (static tracks & stations cached once in flyMapBg)
    for(var k=0;k<trains.length;k++){
      var tr=trains[k],tx2=cx+(tr.headP.x-GC[0])*sc,ty2=cy+(tr.headP.z-GC[1])*sc;
      g.beginPath();g.arc(tx2,ty2,trainCamOn&&k===trainCamIdx?4.5:3,0,6.2832);
      g.fillStyle=trainCamOn&&k===trainCamIdx?'#ffffff':'#ffd27a';g.fill();
    }
  }
  function setFree(v){
    v=!!v;if(v===freeOn)return;freeOn=v;root.classList.toggle('free-fly',v);
    if(freeBtn){freeBtn.setAttribute('aria-pressed',v?'true':'false');var b=freeBtn.querySelector('b');if(b)b.textContent=v?'Resume scroll':'Take control · Free fly'}
    if(freeHint)freeHint.classList.toggle('on',v);if(freeTime)freeTime.classList.toggle('on',v);if(freeWp)freeWp.classList.toggle('on',v);
    if(flyMap)flyMap.classList.toggle('on',v&&flyMapOn);
    if(!v){fKeys={};setTrainCam(false);setRain(false);setLapse(false);setFireworks(false);setTour(false)}
    if(v&&!ONLY&&scrollY>pinEnd()-2){var se=document.documentElement.style,sb=se.scrollBehavior;se.scrollBehavior='auto';scrollTo(0,pinEnd()-Math.round(.35*BUFV*innerHeight));se.scrollBehavior=sb} // back onto the pinned stage before the page locks
    if(v){
      if(document.activeElement&&document.activeElement.tagName==='BUTTON')document.activeElement.blur();
      if(window.FlightLog)window.FlightLog.unlock('freefly');
      if(klWet&&!rainOn&&window.TimeOfDay&&TimeOfDay.current&&TimeOfDay.current()==='live')setRain(true);
      // seed free-fly orbit from the current camera so there is zero jump
      var dx=cam.position.x-GC[0],dz=cam.position.z-GC[1];
      freeState.cx=freeState.tcx=GC[0];freeState.cz=freeState.tcz=GC[1];freeState.cy=freeState.tcy=72;
      freeState.a=freeState.ta=Math.atan2(dz,dx);
      freeState.r=freeState.tr=clamp(Math.hypot(dx,dz),110,480);
      freeState.y=freeState.ty=clamp(cam.position.y,18,260);
      need=true;
    } else { freeDrag=false; fInit=true; need=true; }
  }
  function capturePostcard(btn){
    try{
      renderer.render(scene,cam);
      var src=renderer.domElement,cw=src.width,ch=src.height;
      var out=document.createElement('canvas');out.width=cw;out.height=ch;
      var ctx=out.getContext('2d');
      var gr=ctx.createLinearGradient(0,0,0,ch);
      gr.addColorStop(0,hex3(cc('sky1')));gr.addColorStop(TU.uStop.value,hex3(cc('skyM')));gr.addColorStop(1,hex3(cc('sky3')));
      ctx.fillStyle=gr;ctx.fillRect(0,0,cw,ch);
      ctx.drawImage(src,0,0,cw,ch);
      var pad=Math.round(Math.min(cw,ch)*.032),fh=Math.round(Math.max(36,ch*.055));
      var g2=ctx.createLinearGradient(0,ch-fh*2.4,0,ch);g2.addColorStop(0,'rgba(5,9,20,0)');g2.addColorStop(1,'rgba(5,9,20,.65)');
      ctx.fillStyle=g2;ctx.fillRect(0,ch-fh*2.4,cw,fh*2.4);
      var alt=Math.max(0,Math.round(cam.position.y*3.4)),tmName={day:'DAY',golden:'GOLDEN HOUR',night:'NIGHT'}[ST.nearest()]||'LIVE KL';
      ctx.fillStyle='#eaf2ff';ctx.font='700 '+Math.round(fh*.44)+'px "JetBrains Mono",ui-monospace,monospace';
      ctx.textBaseline='bottom';ctx.textAlign='left';
      ctx.fillText('\\7YMERA  ·  KUALA LUMPUR  ·  '+tmName,pad,ch-pad*.75);
      ctx.textAlign='right';ctx.fillStyle='rgba(234,242,255,.82)';
      ctx.fillText('ALT '+alt+' M  ·  3.1579° N 101.7116° E',cw-pad,ch-pad*.75);
      var a=document.createElement('a');a.download='7ymera-kl-'+ST.nearest()+'.png';a.href=out.toDataURL('image/png');a.click();
      if(window.FlightLog)window.FlightLog.unlock('postcard');
      if(btn){var sp=btn.querySelector('span'),old=sp?sp.textContent:'Postcard';if(sp)sp.textContent='Saved!';setTimeout(function(){if(sp)sp.textContent=old},1800)}
    }catch(e){if(window.console)console.warn('Postcard capture failed',e)}
  }
  if(again){(function(){var lab=again.querySelector('b'),NX={day:'golden',golden:'night',night:'day'},TXT={golden:'Fly it again at golden hour',night:'Fly it again at night',day:'Fly it again by day'};
    function next(){return NX[ST.nearest()]}
    function label(){if(lab)lab.textContent=TXT[next()]}
    label();document.addEventListener('scenetime',label);
    again.addEventListener('click',function(){setFree(false);ST.mode(next());
      var en=document.getElementById('enter');if(en)scrollTo({top:en.getBoundingClientRect().top+scrollY+innerHeight*.15,behavior:'instant'})});
    var parent=again.parentNode;
    if(parent&&!parent.querySelector('.fly-free')){
      freeBtn=document.createElement('button');freeBtn.type='button';freeBtn.className='fly-free';freeBtn.setAttribute('aria-pressed','false');
      freeBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/><circle cx="12" cy="12" r="2"/></svg><b>Take control · Free fly</b>';
      freeBtn.addEventListener('click',function(){setFree(!freeOn)});
      parent.insertBefore(freeBtn,again.nextSibling);
      freeHint=document.createElement('p');freeHint.className='fly-free-hint';freeHint.setAttribute('aria-hidden','true');
      freeHint.innerHTML='<span class="ffk"><kbd>W</kbd><span><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span></span><span class="ffl"><b>Move</b>forward, left, back, right</span><span class="ffk"><span><kbd class="wide">Space</kbd><kbd class="wide">Shift</kbd></span></span><span class="ffl"><b>Up / down</b>Ctrl to fly faster</span><span class="ffk"><kbd class="wide">Drag</kbd></span><span class="ffl"><b>Look round</b>arrows turn too, wheel zooms</span><span class="ffk"><kbd class="wide">Esc</kbd></span><span class="ffl"><b>Back to the film</b></span>';
      parent.insertBefore(freeHint,freeBtn.nextSibling);
      freeTime=document.createElement('div');freeTime.className='fly-free-time';freeTime.setAttribute('role','group');freeTime.setAttribute('aria-label','Time of day');
      [['day','Day'],['golden','Golden hour'],['night','Night'],['live','Live KL']].forEach(function(m){var b=document.createElement('button');b.type='button';b.dataset.m=m[0];b.innerHTML='<i class="fft-'+m[0]+'" aria-hidden="true"></i><span>'+m[1]+'</span>';b.addEventListener('click',function(){setLapse(false);if(window.TimeOfDay)TimeOfDay.choose(m[0]);else ST.mode(m[0]==='live'?'day':m[0])});freeTime.appendChild(b)});
      function ftSync(){var n=ST.nearest(),bs=freeTime.querySelectorAll('button');for(var q=0;q<bs.length;q++)bs[q].setAttribute('aria-pressed',bs[q].dataset.m===n?'true':'false')}
      document.addEventListener('scenetime',ftSync);ftSync();
      parent.insertBefore(freeTime,freeHint.nextSibling);
      // Waypoints, Train-Cam, Transit Map, Monsoon Rain, Time-Lapse & Postcard bar
      freeWp=document.createElement('div');freeWp.className='fly-free-wp';freeWp.setAttribute('role','group');freeWp.setAttribute('aria-label','Camera waypoints, train cam, map, rain, time-lapse and postcard');
      var WPS=[
        {id:'sky',n:'Skyline',cx:function(){return GC[0]},cz:function(){return GC[1]},cy:78,a:58,r:290,y:125},
        {id:'park',n:'KLCC Park',cx:function(){return 72},cz:function(){return 62},cy:20,a:44,r:56,y:24},
        {id:'klcc',n:'Skybridge',cx:function(){return 0},cz:function(){return 0},cy:58,a:48,r:108,y:66},
        {id:'river',n:'Klang River',cx:function(){return -86},cz:function(){return -34},cy:26,a:135,r:82,y:42},
        {id:'mer',n:'Merdeka 118',cx:function(){return LAY.mer[0]},cz:function(){return LAY.mer[1]},cy:125,a:185,r:165,y:148},
        {id:'kl',n:'Bukit Nanas',cx:function(){return LAY.kl[0]},cz:function(){return LAY.kl[1]},cy:82+KL_Y,a:210,r:132,y:96+KL_Y},
        {id:'ex',n:'Exchange 106',cx:function(){return LAY.ex[0]},cz:function(){return LAY.ex[1]},cy:76,a:300,r:132,y:96}
      ].concat(!DIST?[]:[['old','Old KL',-62,205,4,75,95,38],['putra','Putrajaya',366,524,8,200,150,58],['klia','KLIA',-610,-330,6,-60,190,62],['reactor','Reactor',-698,-553,8,185,125,34],['pen','Penang',-550,-814,4,215,70,20]].map(function(w){return {id:w[0],n:w[1],cx:function(){return w[2]},cz:function(){return w[3]},cy:w[4],a:w[5],r:w[6],y:w[7]}}));
      WPS.forEach(function(wp){
        var b=document.createElement('button');b.type='button';b.textContent=wp.n;
        b.addEventListener('click',function(){
          setTrainCam(false);
          freeState.tcx=wp.cx();freeState.tcz=wp.cz();freeState.tcy=wp.cy;
          freeState.ta=wp.a*Math.PI/180;freeState.tr=wp.r;freeState.ty=wp.y;need=true;
          [].forEach.call(freeWp.querySelectorAll('button[data-wp]'),function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
        });
        b.dataset.wp=wp.id;freeWp.appendChild(b);
      });
      trainBtn=document.createElement('button');trainBtn.type='button';trainBtn.className='ff-train';trainBtn.setAttribute('aria-pressed','false');
      trainBtn.innerHTML='<span>Ride Train</span>';
      trainBtn.addEventListener('click',function(){if(trainCamOn)setTrainCam(true,true);else setTrainCam(true,false)});
      freeWp.appendChild(trainBtn);
      mapBtn=document.createElement('button');mapBtn.type='button';mapBtn.setAttribute('aria-pressed','false');
      mapBtn.textContent='Transit Map';
      mapBtn.addEventListener('click',function(){setMap(!flyMapOn)});
      freeWp.appendChild(mapBtn);
      rainBtn=document.createElement('button');rainBtn.type='button';rainBtn.setAttribute('aria-pressed','false');
      rainBtn.textContent='Monsoon';
      rainBtn.addEventListener('click',function(){setRain(!rainOn)});
      freeWp.appendChild(rainBtn);
      lapseBtn=document.createElement('button');lapseBtn.type='button';lapseBtn.setAttribute('aria-pressed','false');
      lapseBtn.textContent='Time-Lapse';
      lapseBtn.addEventListener('click',function(){setLapse(!lapseOn)});
      freeWp.appendChild(lapseBtn);
      tourBtn=document.createElement('button');tourBtn.type='button';tourBtn.setAttribute('aria-pressed','false');
      tourBtn.textContent='Guided Tour';
      tourBtn.addEventListener('click',function(){setTour(!tourOn)});
      freeWp.appendChild(tourBtn);
      fwBtn=document.createElement('button');fwBtn.type='button';fwBtn.setAttribute('aria-pressed','false');
      var all8=window.FlightLog&&FlightLog.count&&FlightLog.count()>=8;
      fwBtn.textContent=all8?'Grand Fireworks':'Fireworks';
      fwBtn.addEventListener('click',function(){setFireworks(!fwOn)});
      freeWp.appendChild(fwBtn);
      var snapBtn=document.createElement('button');snapBtn.type='button';snapBtn.className='ff-snap';
      snapBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg><span>Postcard</span>';
      snapBtn.addEventListener('click',function(){capturePostcard(snapBtn)});
      freeWp.appendChild(snapBtn);
      parent.insertBefore(freeWp,freeTime.nextSibling);
      tourCap=document.createElement('p');tourCap.className='fly-tour-cap';tourCap.setAttribute('role','status');tourCap.setAttribute('aria-live','polite');
      parent.insertBefore(tourCap,freeWp.nextSibling);
      // Interactive KL Transit Map overlay (click any station to glide the drone right to it)
      flyMap=document.createElement('div');flyMap.className='fly-map';flyMap.setAttribute('role','region');flyMap.setAttribute('aria-label','Interactive Kuala Lumpur transit map');
      flyMap.innerHTML='<div class="fm-head"><b>KL Sky-Rail Live</b><span>Tap a station</span></div><canvas width="220" height="220"></canvas>';
      flyMapCv=flyMap.querySelector('canvas');
      flyMapCv.addEventListener('click',function(ev){
        var r=flyMapCv.getBoundingClientRect(),ux=(ev.clientX-r.left)*(220/Math.max(1,r.width)),uy=(ev.clientY-r.top)*(220/Math.max(1,r.height));
        var best=null,bd=24,sc=220/720;
        for(var s=0;s<STAT.length;s++){
          if(STAT[s].far)continue;var sx2=110+(STAT[s].pos.x-GC[0])*sc,sy2=110+(STAT[s].pos.z-GC[1])*sc,dd=Math.hypot(ux-sx2,uy-sy2);
          if(dd<bd){bd=dd;best=STAT[s]}
        }
        if(best){setTour(false);glideToStation(best)}
      });
      parent.insertBefore(flyMap,freeWp.nextSibling);
      window.addEventListener('pointerdown',function(e){if(!freeOn)return;if(e.target&&e.target.closest&&e.target.closest('button,a,.tod,.fly-map'))return;if(trainCamOn)setTrainCam(false);freeDrag=true;freeLx=e.clientX;freeLy=e.clientY});
      window.addEventListener('pointermove',function(e){if(!freeOn||!freeDrag)return;var dx=e.clientX-freeLx,dy=e.clientY-freeLy;freeLx=e.clientX;freeLy=e.clientY;freeState.ta+=dx*.0055;freeState.ty=clamp(freeState.ty+dy*.45,12,420);need=true},{passive:true});
      window.addEventListener('pointerup',function(){freeDrag=false});
      window.addEventListener('wheel',function(e){if(!freeOn)return;e.preventDefault();freeState.tr=clamp(freeState.tr+e.deltaY*.22,60,520);need=true},{passive:false});
      window.addEventListener('keydown',function(e){if(!freeOn)return;if(e.key==='Escape'){e.preventDefault();setFree(false);return}
        var tg=e.target;if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'||tg.isContentEditable))return;
        if(e.key==='PageDown'||e.key==='PageUp'||e.key==='Home'||e.key==='End'){e.preventDefault();return} // the page holds still while you fly
        var k=e.key===' '?'Space':(e.key.length===1?e.key.toLowerCase():e.key);
        if('wasdqe'.indexOf(k)>=0&&k.length===1||k==='Space'||k==='Shift'||k==='Control'||k==='ArrowLeft'||k==='ArrowRight'||k==='ArrowUp'||k==='ArrowDown'){fKeys[k]=true;e.preventDefault();need=true}});
      window.addEventListener('keyup',function(e){var k=e.key===' '?'Space':(e.key.length===1?e.key.toLowerCase():e.key);if(freeOn&&k==='Space')e.preventDefault();delete fKeys[k]});
      window.addEventListener('blur',function(){fKeys={}});
      window.addEventListener('touchmove',function(e){if(freeOn&&!(e.target.closest&&e.target.closest('button,a')))e.preventDefault()},{passive:false});
    }
  })()}
  var spin=document.getElementById('spin'),SP0=.06,SPW=.28,sTop=0,sH=0; // sTop/sH: the buffer's place (read on layout, not per frame)
  function P(cx,cz,a,r,y,ty,sx,sy,mr){return [cx,cz,a,r,y,ty,sx||0,sy||0,mr||0]} // mr: the radius to use on a phone for a wide shot of the group (0 = the usual 12 % back)
  var MER=[LAY.mer[0],LAY.mer[1]],EXC=[LAY.ex[0],LAY.ex[1]],KLT=[LAY.kl[0],LAY.kl[1]];  // Merdeka 118, The Exchange 106, Menara KL (scene units, Petronas is 0,0), all from LAY
  // GC: the middle of the four landmarks (the finale arc and the wide HUD views look at it). The wide shots below were fitted so all four tops stay on screen:
  // each is [look-at centre x, z, bearing, radius, camera height, look-at height, push, ..., phone radius] (see P). Landmarks stand 100-170 units out, so a wide shot sits 240-300 back.
  var GC=[(LAY.klcc[0]+LAY.kl[0]+LAY.mer[0]+LAY.ex[0])/4,(LAY.klcc[1]+LAY.kl[1]+LAY.mer[1]+LAY.ex[1])/4];
  var GAP=48.3;                                            // bearing of the gap between the towers (street side)
  // Bearings (degrees, world x toward z): Menara KL stands at about 176 from the towers, Merdeka 118 at 214 and The Exchange 106 at 287, so shots that look at the towers from
  // those sides would put the camera inside them (the old UTP 'far side' shot did). The wide shots use bearings where the four silhouettes stay apart (60-65, 130-150, 190, 235; found by scoring every 10 degrees).
  var UTP=[                                                // UTP: one shot per group in the coverflow, in the order of its cards
    P(0,0,40,235,85,66,.24),                               // 0 Languages: the whole of the towers
    P(0,0,62,112,122,118,.24),                             // 1 Programming: the crowns
    P(0,0,GAP+90,150,52,56,.24),                           // 2 Computer systems: along the skybridge, from the south-west
    P(0,0,45,78,14,100,.24),                               // 3 Maths: the foot of the towers, looking up
    P(0,0,125,118,172,56,.24),                             // 4 Data & AI: down on them from above
    P(0,0,100,175,62,46,.24),                              // 5 Business & people: the podium and Suria KLCC from the south
    P(-15,-91,25,310,100,85,.24,0,750)                                   // 6 The big ones: back to take in the skyline
  ];
  var utpIdx=0;
  var END=P(-15,-11,45,240,95,85,0);                           // where the flight takes over (the flight's first key is built from this, see buildKF)
  // The opening shot fills the screen whatever its shape. On a wide screen the four landmarks stand in a row. On a tall one (a phone) a row would be tiny, with empty ground under it,
  // so the camera starts close to the ground and looks up at the towers. As the name card comes in it rises and pulls back to the group (cardPose).
  var TOPF=window.__topf||{r:234,dr:96,y:100,dy:-78,ty:85,dty:22,cx:-15,dcx:6,a0:1.3,span:.8,cr:560,cy:112,cty:80};
  // Behind the name card: on a wide screen the opening shot itself (no move); on a tall one the group of four from higher and farther back, though not so far that it is small.
  function cardPose(){var t=clamp((TOPF.a0-W/Math.max(1,Hh))/TOPF.span,0,1),p=topPose();if(t<=0)return p;var q=P(-15,-11,65,TOPF.cr,TOPF.cy,TOPF.cty,0,0,TOPF.cr);for(var i=0;i<9;i++)q[i]=p[i]+(q[i]-p[i])*t;q[8]=q[3];return q}
  function topPose(){var t=clamp((TOPF.a0-W/Math.max(1,Hh))/TOPF.span,0,1),r=TOPF.r+TOPF.dr*t;return P(TOPF.cx+TOPF.dcx*t,-11,65,r,TOPF.y+TOPF.dy*t,TOPF.ty+TOPF.dty*t,.1*(1-t),0,r)}
  var OVER=P(-15,-11,65,4,1250,0,0,0,4),RIDE_FROM=.88;               // OVER: straight down over the skyline. RIDE_FROM: the share of the descent's scroll at which the drone flight starts (where the clouds clear)
  var DIR=[
    ['top',0,0,function(){return topPose()}],                          // the opening: framed for the shape of the screen (see topPose)
    ['curtain',0,1.8,function(){return cardPose()}],                   // as the name card comes in (1.8 screens down, EST in extras.js): on a tall screen the camera has risen and pulled back to the whole group
    ['spin',0,-1,P(-95,-11,130,230,100,100,0,0,440)],                      // the buffer turns the city about 85 degrees
    ['spin',1,-1,P(-95,-11,150,250,100,100,0,0,390)],
    ['me',.2,-.5,P(-95,-11,150,250,100,100,0,0,390)],
    ['why',.5,-.5,P(-95,-91,190,290,100,100,0,0,550)],
    ['notes',.14,-.5,P(0,0,65,190,34,118,.22)],            // Notes: under the towers, looking up ...
    ['notes',.52,-.5,P(0,0,72,215,70,108,.22)],             // ... then climbing as you read
    ['notes',.9,-.5,P(0,0,82,250,110,92,.22)],
    ['studied',.14,-.5,function(){return UTP[utpIdx]}],   // UTP: the shot follows the group you pick
    ['studied',.9,-.5,function(){return UTP[utpIdx]}],
    // The shots at one landmark look at it from the side away from the group (bearing from the group's middle to the landmark), so the others stand behind it.
    ['merdekastage',.3,-.5,P(MER[0],MER[1],160,135,16,78,-.2)],  // a lead-in all of its own: the tower looming over its label
    ['toolkit',0,-.9,P(MER[0],MER[1],150,125,5,118,.03)],    // Skills: the camera is already on Merdeka Maybank when the heading arrives (the old first key sat after it, so the heading came up over the Petronas shot)
    ['toolkit',.1,-.5,P(MER[0],MER[1],150,125,5,118,.03)],    // Skills: Merdeka 118 between the two columns, base first ...
    ['toolkit',.38,-.5,P(MER[0],MER[1],175,300,95,96,.03)], // ... the whole building ...
    ['toolkit',.66,-.5,P(MER[0],MER[1],205,150,150,150,.03)],// ... the upper half ...
    ['toolkit',.92,-.5,P(MER[0],MER[1],235,240,215,172,.03)],// ... and the spire
    ['workstage',.3,-.5,P(KLT[0],KLT[1],215,205,72,66,.2)],// Work: Menara KL
    ['work',.5,-.5,P(KLT[0],KLT[1],255,215,82,66,.1)],
    ['pulse',.5,-.5,P(-95,-91,235,280,100,100,0,0,700)],
    ['journey',.1,-.5,P(EXC[0],EXC[1],300,78,8,76,-.22)], // Journey: The Exchange 106, climbing as the years go by
    ['journey',.3,-.5,P(EXC[0],EXC[1],335,118,96,122,-.22)],
    ['journey',.62,0,P(-25,9,60,360,190,70,0,0,900)],
    ['halcyon',.5,-.5,P(-25,9,60,360,190,70,0,0,900)],
    ['arcade',.5,-.5,P(-25,9,60,360,190,70,0,0,900)],                 // hold the pulled-back view while the arcade is on screen                 // pull right back (zoom out) ...
    // Front page (#descent): as the clouds clear, the city is seen from straight above the skyline, then the camera drops and tilts into the flight's first shot (END), so the descent runs on into the drone with no cut
    // The straight-down view is held from .6 to the place where the drone flight itself begins (RIDE_FROM of the descent, see homeGeo): from there the flight's own keyframes carry the camera (the first ones are this same pose), so nothing changes hands mid-move.
    ['descent',.6,0,OVER],
    ['descent',function(el){return RIDE_FROM*(el.offsetHeight-innerHeight)/el.offsetHeight},0,OVER],
    HOMEDS?null:['enter',0,-1,END]                                      // ... then in to where the flight starts (zoom in)                                     // the flight starts here
  ].filter(Boolean);
  var KEYS=[],eTop=0,eH=0,BUFV=.7; // BUFV: screens of hold at the end of #enter (see pinEnd)
  function mob(p){if(!mobile)return p;var q=p.slice(0,8);q[6]=0;if(p[8]){q[3]=p[8]}else{q[3]*=1.12;q[4]*=1.08}return q} // a portrait screen is only 0.49 of its height wide: a wide shot of the group stands much farther back there (p[8])
  function layoutKeys(){
    var vh=innerHeight,k=[];
    if(spin){sTop=spin.offsetTop;sH=spin.offsetHeight}
    eTop=enter?enter.offsetTop:0;eH=enter?enter.offsetHeight:0; // #enter's box, read here (load, resize, ResizeObserver) and not on every scroll or frame
    DIR.forEach(function(d){
      var y=0;
      if(d[0]!=='top'){var el=document.getElementById(d[0]);if(!el||el.offsetHeight===0)return;y=el.offsetTop+(typeof d[1]==='function'?d[1](el):d[1])*el.offsetHeight+d[2]*vh}
      k.push({y:Math.max(0,y),p:d[3]})});
    k.sort(function(u,v){return u.y-v.y});
    for(var i=1;i<k.length;i++)if(k[i].y<=k[i-1].y)k[i].y=k[i-1].y+1;
    GEO=homeGeo()||GEO;KEYS=k}
  function poseOf(k){var p=typeof k.p==='function'?k.p():k.p;return mob(p)}
  function dirPose(y){
    if(ONLY||!KEYS.length)return mob(END);
    if(y<=KEYS[0].y)return poseOf(KEYS[0]);
    for(var i=1;i<KEYS.length;i++){
      if(y<=KEYS[i].y){var a=poseOf(KEYS[i-1]),b=poseOf(KEYS[i]),t=(y-KEYS[i-1].y)/Math.max(1,KEYS[i].y-KEYS[i-1].y);t=t*t*(3-2*t);
        var o=[];for(var j=0;j<8;j++)o.push(a[j]+(b[j]-a[j])*t);return o}}
    return poseOf(KEYS[KEYS.length-1])}
  // The front page's drone flight starts inside the descent. homeGeo: st = where the ride starts (88 % through the descent), rv = where the sky stage has scrolled off and the city shows, s0 = top of #enter (the camera is level there, the drone proper), m = end of the ride.
  var USEPRE=HOMEDS&&DIST&&!!enter,GEO=null,CS0=0; // CS0: the ride's progress at the drone-level knot ('start'); 0 where the flight begins the ride (/flight/, /portfolio/)
  // the finale holds pinned for the last BUFV screens of #enter (a buffer before the next section slides in), so the end buttons
  // and free fly always get the whole stage
  function pinEnd(){return eTop+eH-innerHeight}
  function homeGeo(){var d=USEPRE&&document.getElementById('descent');if(!d||!enter||!d.offsetHeight)return null;var vh=innerHeight,sp=Math.max(0,d.offsetHeight-vh),g={st:d.offsetTop+RIDE_FROM*sp,rv:d.offsetTop+sp,s0:enter.offsetTop,m:enter.offsetTop+enter.offsetHeight-vh-BUFV*vh};return g.m>g.s0&&g.s0>g.rv-2&&g.rv>=g.st?g:null}
  function fr(c){return clamp((c-CS0)/Math.max(1e-6,1-CS0),0,1)} // the flight's own progress (0 at the drone-level knot, 1 at the end), what cr was before the descent was folded in
  function rideProg(){if(!enter)return 0;var m=ONLY?document.documentElement.scrollHeight-innerHeight:eTop+eH-innerHeight-BUFV*innerHeight,st=ONLY?0:eTop-(HOMEDS?0:innerHeight);if(GEO&&!ONLY){m=GEO.m;st=GEO.st}return m>st?Math.min(1,Math.max(0,(scrollY-st)/(m-st))):0}
  function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
  // Critically damped follow (no overshoot, no jump when a wheel notch lands): the camera glides to where the scroll bar is.
  function damp(c,t,v,st,dt){var o=2/st,x=o*dt,e=1/(1+x+.48*x*x+.235*x*x*x),ch=c-t,tmp=(v.v+o*ch)*dt;v.v=(v.v-o*tmp)*e;return t+(ch+tmp)*e}
  function poseCam(p){p=mob(p);var a=p[2]*Math.PI/180;return{pos:new T.Vector3(p[0]+Math.cos(a)*p[3],p[4],p[1]+Math.sin(a)*p[3]),tgt:new T.Vector3(p[0],p[5],p[1])}} // camera of a director pose

  // THE FLIGHT. One direction only, never back on itself:
  //   swing in from the side -> line up with the skybridge head-on -> over the bridge and out through the gap between the towers
  //   -> one slow turn up Merdeka 118 -> over the top and across The Exchange 106 -> pull back to a wide shot of all four.
  // Waypoints are written in (u, w, y): u runs along the gap between the towers (toward the street side), w across it, y up. World units.
  var UX=new T.Vector3(.665,0,.747),WX=new T.Vector3(-.747,0,.665);
  function A(u,w,y){return new T.Vector3(UX.x*u+WX.x*w,y,UX.z*u+WX.z*w)}
  var MC={u:-80,w:-63};                                   // ?bg=osm only: Merdeka 118's axis on the real map
  // THE LANDMARKS IN THE GAP FRAME. Every flight waypoint below is written relative to these, which come from LAY, so moving a landmark in LAY re-aims its spiral and the legs to it.
  //   MCD / EXD / KLD = Merdeka 118, The Exchange 106 and Menara KL (model origin = tower axis); ENDC = what the finale looks at (fitted so all four tops stay in frame, see the wide shots); ENDN = unit direction from ENDC to the finale camera (bearing FB).
  function UW(x,z){return {u:UX.x*x+UX.z*z,w:WX.x*x+WX.z*z}}  // world x,z -> (u,w); a direction maps the same way
  var MCD=UW(LAY.mer[0],LAY.mer[1]),EXD=UW(LAY.ex[0],LAY.ex[1]),KLD=UW(LAY.kl[0],LAY.kl[1]),ENDC=UW(-15,-11),FB=65,ENDN=UW(Math.cos(FB*Math.PI/180),Math.sin(FB*Math.PI/180)); // the finale looks from the opening's bearing, so the film starts and ends on the same view
  function arcAt(deg,r,y,ty){var C=DIST?MCD:MC,a=deg*Math.PI/180;return [A(C.u+Math.cos(a)*r,C.w+Math.sin(a)*r,y),A(C.u,C.w,ty)]}
  // [name, camera position, look-at point, slow factor of the stretch that FOLLOWS it (bigger = more scroll spent there)]
  var KF=null,CAPS=DIST?[['start','bridge'],['bridge','bn1'],['bn1','ok1'],['ok1','c1'],['c1','fl1'],['fl1','pj1'],['pj1','cr1'],['cr1','ko1'],['ko1','pe1'],['pe1','ho1'],['ho1','end']]:[['start','front'],['front','over'],['over','out'],['out','m4'],['m4','pass'],['pass','end']];
  function railNear(x,z){var b=1e9,s=0,q=new T.Vector3();for(var i=0;i<600;i++){skyCurve.getPointAt(i/600,q);var d=Math.hypot(q.x-x,q.z-z);if(d<b){b=d;s=i/600}}return s} // the sky rail's parameter nearest to a world point (build time only)
  var PREL=false; // set by buildRide: the ride has the overhead opening in front of the flight
  function buildKF(){
    var o=DIST?poseCam(END):orbitPose(1,0),m1=arcAt(90,55,96,112),m2=arcAt(130,55,116,132),m3=arcAt(180,55,138,150),m4=arcAt(230,55,166,178),m5=arcAt(270,55,200,205);
    if(DIST){
      // THE GRAND KL DRONE FLIGHT — completely overhauled 8-act explorative cinema route (collision-verified against klcc_district.json):
      //   1 Klang Valley arrival & KLCC Park skim: swoop from the valley rim down into the open KLCC Park & Lake Symphony fountain basin, looking up the Twin Towers
      //   2 Petronas helical crane-rise & Skybridge thread: sweep 295 deg climbing around both towers, line up dead-center, and glide straight through the twin-tower gap (no barrel roll)
      //   3 Bukit Nanas canopy sweep & Menara KL halo: glide above the green forest ridge into a panoramic 240 deg reveal orbit around the illuminated sky-pod
      //   4 Klang River low-dive canyon run: drop cleanly into the open Klang River meander between Menara KL & Merdeka, skimming low over shimmering water while tilting up at Merdeka 118
      //   5 Merdeka 118 facet corkscrew & spire vertigo: spiral up the 678.9 m faceted diamond spine, crest over the needle tip, and look straight down over the entire Klang Valley
      //   6 High-altitude ridge swoop & Exchange 106 waterfall dive: soar across the skyline, bank around Exchange 106's glowing crown, and carve down its glass curtain wall
      //   7 KL Sky-Rail viaduct chase: lock smoothly alongside the elevated Sky-Rail viaduct & illuminated portal arches through the heart of KLCC
      //   8 Grand Klang Valley panorama pull-out: sweep upward and outward on a wide 110 deg crane arc framing all 4 landmarks, river, parks, and Titiwangsa foothills
      var P0={u:0,w:0},XIT={u:-48,w:-4},mr=mobile?1.38:1,i,f,RAD=Math.PI/180;
      function dg(a,b){return Math.atan2(b.w-a.w,b.u-a.u)*180/Math.PI}
      function pt(c,th,r){return {u:c.u+Math.cos(th*RAD)*r,w:c.w+Math.sin(th*RAD)*r}}
      function lerpUW(a,b,f){return {u:a.u+(b.u-a.u)*f,w:a.w+(b.w-a.w)*f}}
      function dist(a,b){return Math.hypot(b.u-a.u,b.w-a.w)}
      function cUW(k){var c=crown(k);return UW(c[0],c[1])}
      function wrap(a){return ((a%360)+360)%360}
      function sm(x){x=clamp(x,0,1);return x*x*(3-2*x)}
      function mixAim(j,v,w){KF[j][2]=KF[j][2].clone().lerp(v,sm(w))}
      var C=cUW('mer'),E=cUW('ex'),K=cUW('kl'),LAKE=UW(18,32),RIV=UW(-90,-52);
      function spiral(pre,c,r0,r1,y0,y1,th0,th1,n,look,slow){
        for(var j=0;j<=n;j++){var f0=j/n,th=(th0+(th1-th0)*f0)*RAD,r=r0+(r1-r0)*f0,y=y0+(y1-y0)*f0;
          KF.push([pre+j,A(c.u+Math.cos(th)*r,c.w+Math.sin(th)*r,y),A(c.u,c.w,typeof look==='function'?look(y):y+look),slow,0])}}
      function row(name,p,y,a,ay,slow){KF.push([name,A(p.u,p.w,y),A(a.u,a.w,ay),slow,0])}
      function rowW(name,x,y,z,ax,ay,az,slow){KF.push([name,new T.Vector3(x,y,z),new T.Vector3(ax,ay,az),slow,0])}
      KF=[];
      if(PREL){ // Overhead descent handoff (front page): tilts seamlessly from straight-down over the skyline into 'start'
        [[65,4,1250,0],[65,4,1250,0],[62,30,900,10],[54,110,480,40],[49,175,250,70]].forEach(function(q,j){var c=poseCam(P(-15,-11,q[0],q[1],q[2],q[3],0,0,q[1]));KF.push(['ov'+j,c.pos,c.tgt,1,0])})}
      KF.push(['start',o.pos,o.tgt,.85,0]);
      // Act 1: Grand Klang Valley sweep down into open KLCC Park & Lake Symphony Fountain (72, 62) looking across the water arcs up Petronas
      rowW('val1',132,68,128,64,34,54,.85);
      rowW('val2',98,38,90,68,20,58,.95);
      rowW('lake1',78,22,68,26,38,24,1.35);
      rowW('lake2',56,22,42,2,68,6,1.85);   // gliding past the open Lake Symphony reflecting basin, tilting steep up the Twin Towers
      // Act 2: Petronas helical crane-rise (inside cleared plot while low, widening cleanly above rooftops) -> Skybridge needle-thread
      var PR=[[-30,44,26,72],[-72,46,40,76],[-118,54,56,80],[-168,68,72,82],[-220,82,82,80],[-275,92,76,72],[-325,90,64,62]];
      for(i=0;i<PR.length;i++){var rk=1+(mobile?.26:0)*clamp((-PR[i][0]-120)/180,0,1),pp=pt(P0,PR[i][0],PR[i][1]*rk);row('pr'+i,pp,PR[i][2],P0,PR[i][3],1.85)}
      row('q1',{u:86,w:12},58,P0,56,1.65);
      row('bridge',{u:66,w:-4},55,P0,52,1.85);
      row('over',{u:28,w:0},65,{u:-26,w:0},66,1.75);
      row('gap',P0,74,lerpUW(P0,K,.45),86+KL_Y*.4,1.45);
      row('exit',{u:-36,w:8},92,lerpUW(XIT,K,.72),96+KL_Y*.7,1.25);
      // Act 3: Bukit Nanas 3D forested hill sweep & Menara KL Sky-Pod Halo (lifted by KL_Y atop Bukit Nanas)
      var hr=62*(mobile?1.18:1),hz=dist(K,XIT),hTh0=dg(K,XIT)+Math.acos(Math.min(.98,hr/hz))/RAD,
          hTh1=dg(K,UW(-60,30)),hSw=wrap(hTh1-hTh0),hAim=function(){return 94+KL_Y};
      var hS=pt(K,hTh0,hr);
      row('bn1',{u:-54,w:36},98+KL_Y*.5,K,92+KL_Y*.8,1.3);
      row('bn2',lerpUW({u:-54,w:36},hS,.52),102+KL_Y*.85,K,94+KL_Y,1.35);
      spiral('h',K,hr,hr,102+KL_Y,86+KL_Y,hTh0,hTh0+hSw,13,hAim,1.45);
      var sasAt=new T.Vector3(MARKS.sas[0],9,MARKS.sas[1]);
      for(i=KF.length-4;i<KF.length;i++)mixAim(i,sasAt,(i-(KF.length-5))/4);
      // Act 4: old KL. Down past Bank Negara, round behind Sultan Abdul Samad, then low up the Klang River between it and Medan Pasar, with Merdeka 118 straight ahead
      var rivTarget=UW(-76,-42);
      rowW('ok1',-74,92,88,-100,18,170,.95);
      rowW('ok2',-112,66,120,-98,12,178,1.1);
      rowW('ok3',-146,46,170,-100,12,186,1.3);
      rowW('ok4',-146,34,226,-91,12,210,1.4);
      rowW('ok5',-112,30,266,-80,10,216,1.4);
      rowW('ok6',-72,24,270,-60,16,190,1.4);
      rowW('ok7',-57,19,238,-66,24,130,1.6);
      rowW('ok8',-61,18,196,-70,40,60,1.5);
      rowW('riv0',-65,22,120,-80,58,0,1.1);
      rowW('riv2',-64,36,40,-110,76,-60,1.1);
      row('riv1',rivTarget,64,C,92,1.45);
      // Act 5: Merdeka 118 soaring facet corkscrew & smooth continuous-angle spire vertigo (zero kink over the needle tip)
      var cr0=Math.max(76,dist(C,rivTarget))*mr,cr1=76*mr,cT0=dg(C,rivTarget),cT1=dg(E,C),cSw=wrap(cT0-cT1)+90;
      for(i=1;i<=12;i++){
        f=i/12;var cth=(cT0-cSw*f)*RAD,crr=(cr0+(cr1-cr0)*f)*(1-.14*Math.exp(-Math.pow((((cT0-cSw*f+180)%360+360)%360-180+62)/18,2))),cy=66+144*f;
        KF.push(['c'+i,A(C.u+Math.cos(cth)*crr,C.w+Math.sin(cth)*crr,cy),A(C.u,C.w,96+.52*(cy-66)),1.95,0]);
      }
      var topAng=cT0-cSw;
      row('top0',pt(C,topAng-28,56),224,C,156,1.85);
      row('top1',pt(C,topAng-62,32),244,C,78,1.95);
      row('top2',pt(C,topAng-98,12),256,C,0,2.1); // spire vertigo looking straight down over KL & river basin
      // Act 7 prep: compute Sky-Rail viaduct chase segment first so Exchange 106 dive connects seamlessly into it
      var eR=A(pt(E,16,46).u,pt(E,16,46).w,0),sA=railNear(eR.x,eR.z),sB=sA,SK=[],qv=new T.Vector3(),tg=new T.Vector3();
      for(i=1;i<400;i++){var ss=(sA+i/400)%1;skyCurve.getPointAt(ss,qv);if(Math.hypot(qv.x,qv.z)<=54){sB=sA+i/400;break}}
      if(sB===sA)sB=sA+.22;
      chA=sA%1;chB=sB%1;var nS=12;
      for(i=0;i<=nS;i++){var s0=(sA+(sB-sA)*i/nS)%1,s1=(s0+85/skyLen)%1;skyCurve.getPointAt(s0,qv);skyCurve.getTangentAt(s0,tg);
        var cp=new T.Vector3(qv.x+tg.z*10,qv.y+15,qv.z-tg.x*10);skyCurve.getPointAt(s1,qv);
        SK.push([cp,new T.Vector3(qv.x,qv.y+3,qv.z)])}
      // Act 6: High-speed ridge swoop -> Exchange 106 (TRX) crown orbit & glass waterfall dive
      var s0u=UW(SK[0][0].x,SK[0][0].z),fr=(mobile?1.24:1),fTh0=dg(E,C),fTh1=dg(E,s0u),fSw=wrap(fTh0-fTh1);
      if(fSw<110)fSw+=150;else if(fSw>250)fSw-=120;
      var fR0=Math.min(96*fr,dist(C,E)*.46),fR1=Math.max(60*fr,dist(E,s0u)),e0Pt=pt(E,fTh0,fR0);
      row('fl1',lerpUW(C,e0Pt,.26),242,lerpUW(C,E,.55),112,1.05);
      row('fl2',lerpUW(C,e0Pt,.54),222,lerpUW(C,E,.82),124,1.05);
      row('fl3',lerpUW(C,e0Pt,.80),202,E,130,1.1);
      var nF=11;
      for(i=0;i<nF;i++){
        f=i/nF;var fs2=sm(f),th=(fTh0-fSw*fs2)*RAD,r=fR0+(fR1-fR0)*fs2,y=188+(SK[0][0].y+10-188)*Math.pow(f,1.38);
        if(i===nF-1)r+=8;var cx=E.u+Math.cos(th)*r,cz=E.w+Math.sin(th)*r,aimY=128-56*fs2;
        KF.push([i?'e'+i:'e0',A(cx,cz,y),A(E.u,E.w,aimY),1.4,0]);
        if(f>.7)mixAim(KF.length-1,SK[0][1],(f-.7)/.3);
      }
      // Act 7: KL Sky-Rail Viaduct Express Chase
      var skEndAim=new T.Vector3(150,40,250);for(i=nS-4;i<=nS;i++)SK[i][1]=SK[i][1].clone().lerp(skEndAim,sm((i-(nS-5))/5));
      SK.forEach(function(s,j){KF.push([j?(j===nS?'skEnd':'sk'+j):'sk0',s[0],s[1],j===nS?.7:1.15,0])});
      // Act 8: south to Putrajaya. Past the towers of the housing idea, round Masjid Putra over its lake, with Kuala Lumpur behind it
      rowW('pj1',150,86,215,332,14,508,.5);
      rowW('pj2',345,72,372,372,10,508,.8);
      rowW('pj3',462,50,448,384,8,508,1.4);
      rowW('pj4',446,33,560,386,8,504,1.7);
      rowW('pj5',368,17,590,338,14,505,1.8);
      rowW('pj6',284,22,552,316,15,500,1.5);
      rowW('ru1',246,30,512,236,8,454,1.5);
      rowW('ru2',192,34,478,228,8,450,1.3);
      // Act 9: west across the valley to KLIA, along the apron between the terminal and the runways
      rowW('cr1',90,86,440,-60,90,0,.36);
      rowW('cr2',-140,140,400,-90,84,-20,.34);
      rowW('cr3',-360,128,240,-420,40,-80,.36);
      rowW('cr4',-500,84,40,-590,10,-260,.6);
      var AP=function(n,x,z,y,ax,az,ay,sl){rowW(n,-610+.5*x+.866*z,y,-330-.866*x+.5*z,-610+.5*ax+.866*az,ay,-330-.866*ax+.5*az,sl)};
      AP('kl1',-210,24,46,-20,50,8,.9);
      AP('kl2',-120,-6,26,40,46,7,1.2);
      AP('kl3',-10,-14,21,95,24,6,1.2);
      AP('kl4',95,-52,34,120,-170,12,.9);
      // Act 10: the coast. Over the kampung, out across the beach, and round the reactor from the sea with the city on the horizon behind it
      rowW('ko1',-660,26,-412,-746,4,-452,1.2);
      rowW('ko2',-748,17,-404,-760,5,-462,1.4);
      rowW('ko3',-836,20,-436,-712,8,-540,1.4);
      rowW('re1',-866,20,-520,-690,16,-566,1.7);
      rowW('re2',-850,24,-618,mobile?-672:-684,18,mobile?-598:-576,1.7);
      rowW('re3',-792,32,-704,mobile?-664:-676,18,mobile?-606:-586,1.3);
      // Act 11: up the coast. Penang City Hall on its seafront, Ipoh Town Hall inland, then home over the hills
      rowW('pe1',-690,26,-790,-556,5,-812,1.1);
      rowW('pe2',-606,24,-856,-538,4,-806,1.6);
      rowW('pe3',-532,34,-878,-538,3,-804,1.4);
      rowW('pe4',-474,34,-778,-530,3,-700,1.4);
      rowW('pe5',-466,30,-706,-530,3,-698,1.4);
      rowW('ho1',-390,92,-600,-100,96,-60,.55);
      rowW('ho2',-170,186,-470,-50,92,-30,.5);
      rowW('sweep1',130,226,-345,-30,88,-20,.7);
      rowW('ho4',300,186,-120,-20,86,-14,1);
      KF.push(['sweep2',new T.Vector3(270,130,80),new T.Vector3(-15,90,-11),1.4,0],
              ['end',mobile?A(ENDC.u+ENDN.u*380,ENDC.w+ENDN.w*380,250):A(ENDC.u+ENDN.u*225,ENDC.w+ENDN.w*225,92),A(ENDC.u,ENDC.w,mobile?60:92),1.5,0]);
      return}
    KF=[
      ['start',o.pos,o.tgt,1.0],
      ['swing',A(135,-175,96),A(0,0,64),1.4],
      ['side',A(185,-95,88),A(0,0,62),1.4],
      ['front',A(165,-25,72),A(0,0,56),1.4],
      ['bridge',A(70,0,56),A(0,0,50),1.7],
      ['over',A(30,0,66),A(-20,0,66),1.9],
      ['gap',A(0,0,76),A(-60,-10,84),1.7],
      ['out',A(-34,-6,100),A(MC.u,MC.w,130),1.3],
      ['m0',m1[0],m1[1],1.9],
      ['m1',m2[0],m2[1],1.9],
      ['m2',m3[0],m3[1],1.9],
      ['m3',m4[0],m4[1],1.9],
      ['m4',m5[0],m5[1],1.9],
      ['turn',A(-56,-122,216),A(-68,-72,195),1.8],
      ['pass',A(-30,-125,226),A(-30,-60,150),2.6],
      ['end',A(175,-250,330),A(-55,-45,70),1.5]];
  }
  var HOLD0=.86; // the flight itself uses the first 86 % of its scroll; the last 14 % holds the finale (with a slow drift). With the overhead opening buildRide recomputes it for the whole ride
  var KI={},SEG=null,CX=null,CM=null;
  function pchip(X,Y){ // monotone cubic through (X,Y): smooth speed, never runs backwards
    var n=X.length,h=[],d=[],m=[],i;for(i=0;i<n-1;i++){h[i]=X[i+1]-X[i];d[i]=(Y[i+1]-Y[i])/h[i]}
    m[0]=d[0];m[n-1]=0;
    for(i=1;i<n-1;i++){if(d[i-1]*d[i]<=0)m[i]=0;else{var w1=2*h[i]+h[i-1],w2=h[i]+2*h[i-1];m[i]=(w1+w2)/(w1/d[i-1]+w2/d[i])}}
    return function(x){if(x<=X[0])return Y[0];if(x>=X[n-1])return Y[n-1];var k=0;while(x>X[k+1])k++;
      var t=(x-X[k])/h[k],t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*Y[k]+(t3-2*t2+t)*h[k]*m[k]+(-2*t3+3*t2)*Y[k+1]+(t3-t2)*h[k]*m[k+1]}}
  function buildRide(){
    GEO=homeGeo()||null;PREL=!!GEO;
    root.classList.toggle('home-ds',PREL); // front page: the drone's chrome is held back until html.drone-ready (scene.css)
    buildKF();var n=KF.length,i,nP=0;
    if(PREL)for(i=0;i<n;i++)if(KF[i][0]==='start'){nP=i;break}
    rideP=new T.CatmullRomCurve3(KF.map(function(k){return k[1]}),false,'centripetal');
    rideT=new T.CatmullRomCurve3(KF.map(function(k){return k[2]}),false,'centripetal'); // centripetal spline avoids tight-corner overshoot and keeps camera & look target smoothly in step
    // Scroll share of each stretch = its length x its slow factor, so the speed is even and slow where we want to look.
    // With the overhead opening (nP > 0) the stretches before 'start' get their own fixed share of the scroll (they are laid on the page: a hold while the sky stage scrolls away, then the fall), and the flight keeps the length it always had.
    var share=[],tot=0,a,b,k,len,sp=[],preSpan=0,Sf;
    HOLD0=ONLY?.9:.86;
    if(PREL){var R=GEO.m-GEO.st,Lf=GEO.m-GEO.s0;preSpan=(GEO.s0-GEO.st)/R;HOLD0=1-.1*Lf/R}
    Sf=HOLD0-preSpan;
    for(i=0;i<n-1;i++){len=0;var prev=rideP.getPoint(i/(n-1));for(k=1;k<=20;k++){var q=rideP.getPoint((i+k/20)/(n-1));len+=q.distanceTo(prev);prev=q}
      share[i]=len*KF[i][3];if(i>=nP)tot+=share[i]}
    if(DIST){ // a turn budget: a stretch where the view swings round gets at least enough scroll that the view turns no faster than ROT degrees per unit of scroll (6.5 degrees per 1/400 of it), whatever the slow factors say
      var ROT=3600,an=[],va=new T.Vector3(),vb=new T.Vector3(),it;
      for(i=nP;i<n-1;i++){va.copy(KF[i][2]).sub(KF[i][1]).normalize();vb.copy(KF[i+1][2]).sub(KF[i+1][1]).normalize();an[i]=Math.acos(clamp(va.dot(vb),-1,1))*180/Math.PI}
      for(it=0;it<8;it++){tot=0;for(i=nP;i<n-1;i++)tot+=share[i];for(i=nP;i<n-1;i++){var need=an[i]/ROT/Sf*tot;if(share[i]<need)share[i]=need}}
      tot=0;for(i=nP;i<n-1;i++)tot+=share[i]}
    for(i=nP;i<n-1;i++)sp[i]=share[i]/tot*Sf;
    if(nP){ // the overhead opening: segment 0 is the hold (until the sky stage has gone), the rest fall to the drone-level knot with a slightly slower arrival
      var hold=(GEO.rv-GEO.st)/R,fall=preSpan-hold,wsum=0,w=[];sp[0]=hold;
      for(i=1;i<nP;i++){w[i]=share[i]*(i>=nP-2?1.25:1);wsum+=w[i]}
      for(i=1;i<nP;i++)sp[i]=fall*w[i]/wsum}
    CX=[0];CM=[0];var acc=0;for(i=0;i<n-1;i++){acc+=sp[i];CX.push(acc);CM.push((i+1)/(n-1))}
    rideU=pchip(CX,CM);
    rollK=KF.map(function(k){return k[4]||0});
    KI={};KF.forEach(function(k,j){KI[k[0]]=CX[j]});
    CS0=nP?KI['start']:0;
    flightTabs();
    for(i=0;i<caps.length&&i<CAPS.length;i++){caps[i].dataset.from=Math.max(.012,KI[CAPS[i][0]]);caps[i].dataset.to=i===CAPS.length-1?1.01:KI[CAPS[i][1]]}
    hudBuild()}
  var rideU=function(c){return c},rollK=[];
  // BANK AND SPEED TABLES, made once per build (no per-frame work beyond a lookup): over the flight's scroll range, the path's signed horizontal curvature gives the bank angle,
  // and the path speed (distance per unit of scroll) gives the extra lens width. Both are smoothed so neither can jitter.
  var NT=720,bankTab=new Float32Array(NT+1),fovTab=new Float32Array(NT+1),chA=0,chB=0;
  function tabAt(t,c){var x=clamp(c/HOLD0,0,1)*NT,i=Math.min(NT-1,Math.floor(x)),f=x-i;return t[i]+(t[i+1]-t[i])*f}
  function flightTabs(){
    var i,j,P=[],V=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
    for(i=0;i<=NT;i++)P.push(rideP.getPoint(rideU(HOLD0*i/NT)));
    var kap=[],spd=[];
    for(i=0;i<=NT;i++){var i0=Math.max(0,i-2),i1=Math.min(NT,i+2);
      a.copy(P[Math.max(0,i-1)]).sub(P[i0]);b.copy(P[i1]).sub(P[Math.min(NT,i+1)]);
      var la=Math.hypot(a.x,a.z),lb=Math.hypot(b.x,b.z),ds=V.copy(P[i1]).sub(P[i0]).length()/2+1e-6;
      var cr2=(la>1e-4&&lb>1e-4)?(a.z*b.x-a.x*b.z)/(la*lb):0; // sin of the heading change; > 0 is a turn to the left
      kap.push(Math.asin(clamp(cr2,-1,1))/ds);spd.push(V.copy(P[i1]).sub(P[i0]).length()/((i1-i0)*HOLD0/NT))}
    function smooth(arr,w){var o=[];for(var i=0;i<arr.length;i++){var s=0,n=0;for(var j=-w;j<=w;j++){var k=i+j;if(k>=0&&k<arr.length){var wt=w+1-Math.abs(j);s+=arr[k]*wt;n+=wt}}o.push(s/n)}return o}
    var iS=Math.min(NT-1,Math.ceil(CS0/HOLD0*NT-1e-6)),kS=smooth(kap,16),sS=smooth(spd,14),sorted=sS.slice(iS).sort(function(x,y){return x-y}),nS=sorted.length-1,lo=sorted[Math.floor(nS*.15)],hi=sorted[Math.floor(nS*.92)]; // iS: the first sample of the drone flight proper (the overhead fall before it has no bank and no lens stretch)
    for(i=0;i<=NT;i++){var pre=iS===0?1:i<iS?0:clamp((i-iS)/6,0,1);bankTab[i]=clamp(kS[i]*9.5,-.14,.14)*pre; // expressive cinema bank into turns, capped at ~8 deg (zero barrel roll)
      var sp=clamp((sS[i]-lo)/Math.max(1e-6,hi-lo),0,1);fovTab[i]=i<iS?0:11*sp*sp*(3-2*sp)}
    bankTab[0]=0;bankTab[NT]=0;fovTab[NT]=0;for(i=iS;i<=iS+4&&i<=NT;i++)fovTab[i]=fovTab[i]*(i-iS)/4}
  function rollAt(){return 0} /* no barrel roll: owner's rule; banking into turns comes from bankTab */
  // ---- HUD (DOM) ----
  var hud=document.getElementById('hud'),hTags=[],hAlt=document.getElementById('h-alt'),hSec=document.getElementById('h-sec'),hFill=document.getElementById('h-fill'),hTicks=[],hLast=-1,hSecLast=-1;
  if(hud){var tg=hud.querySelector('.hud-tags');HT.forEach(function(l){var e=document.createElement('a');e.className='lm-tag';e.href=l.href||'/portfolio/';
    e.setAttribute('aria-label',l.name+' — '+(l.cta||'Explore'));
    e.innerHTML='<i class="lm-dot"></i><b></b><em class="lm-cta"></em><span></span>';
    e.querySelector('b').textContent=l.name;
    var cta=e.querySelector('.lm-cta');if(cta)cta.textContent=l.cta||'Explore ↗';
    e.addEventListener('pointerenter',function(){if(window.SFX&&SFX.tick)SFX.tick()});
    e.addEventListener('click',function(ev){
      if(window.SFX&&SFX.tick)SFX.tick();
      if(l.href==='\/#projects'){var pj=document.getElementById('projects');if(pj){ev.preventDefault();setFree(false);pj.scrollIntoView({behavior:reduce?'auto':'smooth'})}}
    });
    tg.appendChild(e);hTags.push(e)})}
  function hudBuild(){
    if(!hud)return;var rail=hud.querySelector('.hud-ticks');if(!rail)return;rail.textContent='';hTicks=[];
    for(var i=0;i<CAPS.length;i++){var e=document.createElement('li');e.style.top=(clamp((KI[CAPS[i][0]]-CS0)/(HOLD0-CS0),0,1)*100)+'%';e.innerHTML='<i></i><b>'+('0'+(i+1)).slice(-2)+'</b>';rail.appendChild(e);hTicks.push(e)}}
  // ---- COCKPIT: what a drone pilot sees ----
  // Built into #hud (so the home page and /flight/ both get it): compass tape, artificial horizon, speed and vertical speed, REC timer and battery,
  // a crosshair and the drone's status. Everything moves with transform or text only.
  var cp={},cpPrev=null,cpPrevT=0,spdS=0,vsS=0,PPD=3,cpFwd=new T.Vector3(),cpRight=new T.Vector3(),cpUp=new T.Vector3();
  function cockpitBuild(){
    if(!hud||hud.querySelector('.cp'))return;
    var w=document.createElement('div');w.className='cp';w.setAttribute('aria-hidden','true');
    var tape='';for(var d=-360;d<=720;d+=15){var m=((d%360)+360)%360,lab=m===0?'N':m===90?'E':m===180?'S':m===270?'W':('0'+Math.round(m/10)).slice(-2);tape+='<i class="'+(m%90===0?'card':'')+'" style="left:'+(d*PPD)+'px"><b>'+lab+'</b></i>'}
    var adi='<svg viewBox="0 0 120 120" class="cp-adi-svg"><defs><clipPath id="cp-clip"><circle cx="60" cy="60" r="54"/></clipPath></defs>'+
      '<g clip-path="url(#cp-clip)"><g id="cp-hz"><rect x="-120" y="-200" width="360" height="260" class="cp-sky"/><rect x="-120" y="60" width="360" height="260" class="cp-gnd"/><path d="M-120 60H240" class="cp-hl"/>'+
      '<g class="cp-pl">'+[-30,-20,-10,10,20,30].map(function(p){var y=60-p*2.2,wd=Math.abs(p)%20===0?28:16;return '<path d="M'+(60-wd/2)+' '+y+'H'+(60+wd/2)+'"/>'}).join('')+'</g></g></g>'+
      '<circle cx="60" cy="60" r="54" class="cp-ring"/><path d="M60 6V14M60 106V114M6 60H14M106 60H114" class="cp-tick"/><path d="M36 60H52L60 68L68 60H84" class="cp-ac"/><circle cx="60" cy="60" r="2" class="cp-dot"/></svg>';
    w.innerHTML='<div class="cp-compass"><div class="cp-tape"><div class="cp-track">'+tape+'</div></div><span class="cp-caret"></span><b class="cp-hdg" id="cp-hdg">HDG 000</b></div>'+
      '<div class="cp-spd"><span>SPD</span><b id="cp-spd">0</b><small>km/h</small><span class="cp-sp2">V/S</span><b id="cp-vs">0</b><small>m/s</small></div>'+
      '<div class="cp-adi">'+adi+'</div>'+
      '<div class="cp-cross"><i></i><i></i><i></i><i></i></div>'+
      '<div class="cp-id"><b>DRONE-01</b><span>FPV &middot; STAB ON</span><span id="cp-gps">GPS &#9679; 14 SAT</span></div>'+
      '<div class="cp-rec"><span class="cp-dot2"></span><b id="cp-rec">REC 00:00</b><span class="cp-batt"><i id="cp-batt"></i></span><small id="cp-bat">100%</small></div>';
    hud.appendChild(w);cp.track=w.querySelector('.cp-track');cp.hdg=w.querySelector('#cp-hdg');cp.spd=w.querySelector('#cp-spd');cp.vs=w.querySelector('#cp-vs');cp.hz=w.querySelector('#cp-hz');
    cp.rec=w.querySelector('#cp-rec');cp.batt=w.querySelector('#cp-batt');cp.bat=w.querySelector('#cp-bat');cp.gps=w.querySelector('#cp-gps');if(klWx&&cp.gps)cp.gps.textContent=klWx;cp.ready=true}
  var cpTick=0;
  function cockpitUpdate(c,time){
    if(!cp.ready)return;
    cpFwd.set(0,0,-1).applyQuaternion(cam.quaternion);cpRight.set(1,0,0).applyQuaternion(cam.quaternion);cpUp.set(0,1,0).applyQuaternion(cam.quaternion);
    var hdg=(Math.atan2(cpFwd.x,-cpFwd.z)*180/Math.PI+360)%360;
    cp.track.style.transform='translate3d('+(-(hdg*PPD)+0).toFixed(1)+'px,0,0)';
    if(W<=700)return; // on phones only the compass strip is visible (scene.css)
    var pitch=Math.asin(clamp(cpFwd.y,-1,1))*180/Math.PI,roll=Math.atan2(cpRight.y,cpUp.y)*180/Math.PI;
    cp.hz.setAttribute('transform','rotate('+roll.toFixed(1)+' 60 60) translate(0 '+(pitch*2.2).toFixed(1)+')');
    var dt=Math.max(.001,(time-cpPrevT)/1000);
    if(cpPrev&&dt<.5){var dx=cam.position.distanceTo(cpPrev)*KU/dt,dy=(cam.position.y-cpPrev.y)*KU/dt;spdS+=(clamp(dx*3.6,0,260)-spdS)*.15;vsS+=(clamp(dy,-90,90)-vsS)*.15}
    if(!cpPrev)cpPrev=new T.Vector3();cpPrev.copy(cam.position);cpPrevT=time;
    if(cpTick++%3===0){
      cp.hdg.textContent='HDG '+('00'+Math.round(hdg)).slice(-3)+'°';cp.spd.textContent=Math.round(spdS);cp.vs.textContent=(vsS>=0?'+':'')+Math.round(vsS);
      var f=clamp((c-CS0)/(HOLD0-CS0),0,1),sec=Math.round(f*150),bat=Math.round(100-42*f);
      cp.rec.textContent='REC '+('0'+Math.floor(sec/60)).slice(-2)+':'+('0'+sec%60).slice(-2);cp.bat.textContent=bat+'%';cp.batt.style.transform='scaleX('+(bat/100).toFixed(2)+')'}}
  var tv=new T.Vector3();
  function hudUpdate(inRide,u,c){
    if(!hud)return;var on=inRide&&(ONLY||flying); /* only once the flight section fills the screen, not while the last Journey cards are still showing */
    // Front page: nothing of the drone's chrome (picker, skip link, gauges, labels) shows while the camera is still coming down from the overhead view. Once it has levelled into the drone angle html.drone-ready fades it all in (scene.css, timeofday.css), with a little hysteresis so it cannot flicker at the edge.
    if(on&&USEPRE&&CS0>0)on=c>=CS0-(droneReady?.012:0);
    if(on!==droneReady){droneReady=on;root.classList.toggle('drone-ready',on);if(on&&HOMEDS&&USEPRE){try{document.dispatchEvent(new CustomEvent('sfx-cue',{detail:{name:'flight-start'}}))}catch(e){}}}
    hud.classList.toggle('on',on);if(!on){cpPrev=null;return}
    if(!cp.ready)cockpitBuild();cockpitUpdate(c,performance.now());
    hFill.style.transform='scaleY('+clamp((c-CS0)/(HOLD0-CS0),0,1).toFixed(4)+')';
    var alt=Math.round(cam.position.y*KU/5)*5;if(alt!==hLast){hLast=alt;hAlt.textContent=alt}
    var sec=0;for(var i=0;i<caps.length;i++)if(c>=+caps[i].dataset.from)sec=i;
    if(sec!==hSecLast){hSecLast=sec;var b=caps[sec]&&caps[sec].querySelector('b');hSec.textContent=b?b.textContent:'';for(i=0;i<hTicks.length;i++)hTicks[i].classList.toggle('on',i<=sec)}
    var ph=W<=700,best=-1,bd=9,vs=[],px_=[],py_=[],ds_=[]; // phones: only the landmark nearest the screen centre keeps its tag, and it stays clear of the compass strip, the Hide HUD button and the caption card
    for(var k=0;k<HT.length;k++){
      tv.copy(HT[k].top);var dist=tv.distanceTo(cam.position);tv.project(cam);
      var yy=(.5-tv.y*.5)*Hh;
      var vis=tv.z<1&&Math.abs(tv.x)<.94&&Math.abs(tv.y)<.9&&yy>(ph?156:mobile?100:116)&&(!ph||yy<Hh-170)&&dist>24&&dist<(HT[k].near||760); /* a label never rides up into the compass strip at the top */
      vs[k]=vis;ds_[k]=dist;px_[k]=tv.x;py_[k]=tv.y;
      if(ph&&vis){var dd=tv.x*tv.x+tv.y*tv.y;if(dd<bd){bd=dd;best=k}}}
    for(k=0;k<HT.length;k++){
      var e=hTags[k],sv=ph?k===best:vs[k];
      if(sv!==e.classList.contains('show'))e.classList.toggle('show',sv);
      if(sv){e.style.transform='translate3d('+((px_[k]*.5+.5)*W).toFixed(1)+'px,'+((-py_[k]*.5+.5)*Hh).toFixed(1)+'px,0)';
        var fl=ph&&px_[k]>0;if(fl!==e.classList.contains('flip'))e.classList.toggle('flip',fl); // near the right edge the label hangs to the left of its pin
        if(tick%8===0){var sp=e.querySelector('span');if(sp)sp.textContent=Math.round(HT[k].real)+' m · '+Math.round(ds_[k]*KU/10)*10+' m away'}}}}
  var tick=0,droneReady=false;
  // the lead-in sections show their label while they are on screen
  if('IntersectionObserver' in window){var stObs=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('on',e.isIntersecting&&e.intersectionRatio>.55)})},{threshold:[0,.55,1]});document.querySelectorAll('.stage').forEach(function(el){stObs.observe(el)})}
  var flying=false;
  // ONE CAMERA. Above, the director (before the flight) and the flight (inside #enter) each only say where the camera should be.
  // This follower is the only thing that actually moves it: position, rotation, lens and the sideways push all chase their target
  // with the same short lag and a top speed, so a change between the two systems (or anything else) can never show as a snap.
  var fInit=true,fP=new T.Vector3(),fQ=new T.Quaternion(),fF=42,fX=0,fY=0,fD=new T.Vector3();
  var baseHaloO=.8,baseRailO2=.32,baseGyroO=.45,baseAmb=.5,audBuf=null;
  function audioReact(){
    if(reduce||!window.SFX||!SFX.on||!SFX.analyser)return;
    var an=SFX.analyser();if(!an)return;
    if(!audBuf||audBuf.length!==an.frequencyBinCount)audBuf=new Uint8Array(an.frequencyBinCount);
    an.getByteFrequencyData(audBuf);
    var lo=0,hi=0,i;
    for(i=0;i<8&&i<audBuf.length;i++)lo+=audBuf[i];
    for(i=16;i<32&&i<audBuf.length;i++)hi+=audBuf[i];
    var bass=lo/(8*255),treb=hi/(16*255);
    ftnBass=bass;ftnTreb=treb;
    railM2.opacity=clamp(baseRailO2+bass*.32,0,1);
    gyroM.opacity=clamp(baseGyroO+treb*.35,0,1);
  }
  function followCam(dt){
    var vo=cam.view,ox=vo&&vo.enabled?vo.offsetX:0,oy=vo&&vo.enabled?vo.offsetY:0;
    if(fInit||reduce){fP.copy(cam.position);fQ.copy(cam.quaternion);fF=cam.fov;fX=ox;fY=oy;fInit=false;return}
    var k=1-Math.exp(-dt*5.4),L=fD.copy(cam.position).sub(fP).length();
    if(L>1e-6)fP.addScaledVector(fD,Math.min(L*k,700*dt)/L);
    fQ.slerp(cam.quaternion,k);fF+=(cam.fov-fF)*k;fX+=(ox-fX)*k;fY+=(oy-fY)*k;
    cam.position.copy(fP);cam.quaternion.copy(fQ);
    if(Math.abs(fF-cam.fov)>.005){cam.fov=fF;cam.updateProjectionMatrix()}
    cam.setViewOffset(W,Hh,fX,fY,W,Hh)}
  function place(time){
    if(enter){var eEnd=eTop+eH-innerHeight+40,pc=scrollY>=eTop-40&&scrollY<=eEnd,pin=GEO?scrollY>=GEO.st-40&&scrollY<=eEnd:pc;if(pin!==flying)flying=pin;if(pc!==root.classList.contains('flying'))root.classList.toggle('flying',pc)} // html.flying hides the dock while the captions are on screen; `flying` itself (the drone's rules: speed limit, idle drift) starts with the ride, inside the descent
    var inRide=cr>.0004&&!!rideP;
    var fc=fr(cr),rMid=inRide&&!freeOn&&fc>.05&&fc<.9;if(rMid!==root.classList.contains('ride-mid'))root.classList.toggle('ride-mid',rMid); // the view picker steps aside mid-flight so the landmark labels at the top of the HUD stay readable (timeofday.css)
    if(freeOn){
      if(lapseOn&&!reduce){
        lapsePhase=(lapsePhase+dtF*.05)%2;
        ST.set(lapsePhase<=1?lapsePhase*2:(2-lapsePhase)*2);
        if(!freeDrag&&!trainCamOn&&!tourOn)freeState.ta+=dtF*.16;
      }
      if(tourOn&&!reduce){
        tourT+=dtF;
        if(!freeDrag)freeState.ta+=dtF*.22;
        if(tourT>5.6){tourT=0;tourIdx=(tourIdx+1)%STAT.length;glideToStation(STAT[tourIdx])}
        if(fKeys.w||fKeys.a||fKeys.s||fKeys.d||fKeys.Space||fKeys.Shift||freeDrag)setTour(false);
      }
      if(trainCamOn&&trains[trainCamIdx]){
        // Train-Cam ("Ride the Sky-Rail"): perch just above the lead cab looking forward along the viaduct through the glowing portal arches.
        var trR=trains[trainCamIdx];
        if(fKeys.w||fKeys.a||fKeys.s||fKeys.d||fKeys.Space||fKeys.Shift){setTrainCam(false)}
        else{
          cam.position.copy(trR.headP).addScaledVector(trR.headT,-2.8);cam.position.y=Math.max(5.5,trR.headP.y+3.4);
          tgtV.copy(trR.headP).addScaledVector(trR.headT,46);tgtV.y=Math.max(2.5,trR.headP.y+1.4);
          cam.lookAt(tgtV);
          cam.setViewOffset(W,Hh,0,0,W,Hh);
        }
      }
      if(!trainCamOn){
        // Minecraft creative-style controls: WASD moves relative to view, Space (or E) ascends, Shift (or Q) descends, Ctrl sprints, drag right looks right
        var fast=!!fKeys.Control,fsp=(fast?260:120)*Math.min(dtF,.05),fwx=freeState.cx-cam.position.x,fwz=freeState.cz-cam.position.z,fl=Math.hypot(fwx,fwz)||1;fwx/=fl;fwz/=fl;
        var mf=(fKeys.w?1:0)-(fKeys.s?1:0),ms=(fKeys.d?1:0)-(fKeys.a?1:0);
        if(mf||ms){var nx=freeState.tcx+(fwx*mf-fwz*ms)*fsp,nz=freeState.tcz+(fwz*mf+fwx*ms)*fsp,rr=Math.hypot(nx-GC[0],nz-GC[1]);if(rr>1080){nx=GC[0]+(nx-GC[0])*1080/rr;nz=GC[1]+(nz-GC[1])*1080/rr}freeState.tcx=freeState.cx=nx;freeState.tcz=freeState.cz=nz}
        var up=(fKeys.Space||fKeys.e?1:0)-(fKeys.Shift||fKeys.q?1:0);
        if(up){var dv=up*(fast?180:95)*Math.min(dtF,.05);freeState.ty=clamp(freeState.ty+dv,12,420);freeState.tcy=freeState.cy=clamp(freeState.tcy+dv*.6,0,300)}
        if(fKeys.ArrowLeft||fKeys.ArrowRight)freeState.ta+=((fKeys.ArrowRight?1:0)-(fKeys.ArrowLeft?1:0))*1.4*Math.min(dtF,.05);
        if(fKeys.ArrowUp||fKeys.ArrowDown)freeState.tr=clamp(freeState.tr+((fKeys.ArrowDown?1:0)-(fKeys.ArrowUp?1:0))*220*Math.min(dtF,.05),60,520);
        var fk=reduce?1:1-Math.exp(-dtF*6.5);
        freeState.cx+=(freeState.tcx-freeState.cx)*fk;
        freeState.cz+=(freeState.tcz-freeState.cz)*fk;
        freeState.cy+=(freeState.tcy-freeState.cy)*fk;
        freeState.a+=(freeState.ta-freeState.a)*fk;
        freeState.y+=(freeState.ty-freeState.y)*fk;
        freeState.r+=(freeState.tr-freeState.r)*fk;
        cam.position.set(freeState.cx+Math.cos(freeState.a)*freeState.r,freeState.y,freeState.cz+Math.sin(freeState.a)*freeState.r);
        cam.lookAt(freeState.cx,freeState.cy,freeState.cz);
        cam.setViewOffset(W,Hh,0,0,W,Hh);
      }
      if(scene.fog){scene.fog.near=fogN0+(rainOn?40:260);scene.fog.far=fogF0+(rainOn?-220:560)}
      hudUpdate(true,1,1);
    } else if(inRide){
      var u=rideU(cr);
      rideP.getPoint(u,cam.position);
      if(cr>HOLD0){ // the hold: the scene drifts slowly sideways as you scroll, so the whole map is shown while the page moves on
        var hf=clamp((cr-HOLD0)/(1-HOLD0),0,1),tg0=rideT.getPoint(u,chL);tv.copy(tg0).sub(cam.position).normalize();tv.cross(cam.up);cam.position.addScaledVector(tv,(hf-.5*Math.min(1,hf*6))*(mobile?70:150));cam.position.y+=hf*(mobile?-40:14)}
      heroOn=false;rideT.getPoint(u,tgtV);
      // the break in the clouds (clouds.js): the camera drops at the city by itself, twisting and with a wide lens, then the scroll has it. pre: 1 overhead, 0 at the drone level
      var SK=window.SkyDive,skO=SK&&SK.active?SK.open:1,pre=USEPRE&&CS0>0&&SK&&SK.active?1-clamp(cr/CS0,0,1):0;pre=pre*pre*(3-2*pre);
      if(pre>0)cam.position.y*=1-.4*pre*skO;
      cam.lookAt(tgtV);cam.setViewOffset(W,Hh,0,0,W,Hh);
      // finale: widen the view (phones a lot, desktop a little) and push the fog back, so the whole skyline is in frame
      var ke=KI['sweep1']!=null?KI['sweep1']:(KI['pass']!=null?KI['pass']:.7),ke2=KI['end']||HOLD0,fs=clamp((cr-ke-.4*(ke2-ke))/(.6*(ke2-ke)),0,1);fs=fs*fs*(3-2*fs);
      var kk=Math.sin(Math.PI*clamp((cr-CS0)/.07,0,1)),fv=42+(mobile?30:10)*fs+26*kk*kk+(reduce?0:tabAt(fovTab,cr)*(1-fs)*(1-kk*kk))+(pre>0?34*pre*Math.sin(Math.PI*Math.sqrt(skO)):0); /* speed feel: up to +9 degrees of lens in the fast beats, none at the start, in the finale or in reduced motion */ /* kk: a gentle push-in that starts and ends at the normal lens, so entering the flight never snaps */if(Math.abs(fv-cam.fov)>.01){cam.fov=fv;cam.updateProjectionMatrix()}
      if(scene.fog){scene.fog.near=fogN0+260*fs+420*pre;scene.fog.far=fogF0+560*fs+900*pre}
      // Ease the rotation: the view turns towards where it should look with a short lag (time constant about 0.25 s), so a sharp
      // turn in the route can never show as a jolt. Reset when the flight starts, and when snapping.
      if(!rideQ)rideQ=cam.quaternion.clone();else{rideQ.slerp(cam.quaternion,reduce?1:1-Math.exp(-dtF*4.0));cam.quaternion.copy(rideQ)}
      // lean into turns like a drone: the bank follows the path's horizontal curvature (table made in buildRide, at most 12 degrees), eased; none in reduced motion
      roll+=((reduce?0:tabAt(bankTab,cr))-roll)*(1-Math.exp(-dtF*3));cam.rotateZ(roll*(1-fs)+rollAt(u)+(pre>0?.6*(1-skO)*pre:0)); // drone bank into turns, the scripted barrel roll, and a level horizon for the finale
      hudUpdate(true,u,cr)
    }else{
      rideQ=null;heroOn=false;heroS=chA;if(cam.fov!==42){cam.fov=42;cam.updateProjectionMatrix()}if(scene.fog){scene.fog.near=fogN0;scene.fog.far=fogF0}
      var q=curPose,ang=(q[2]+px*7+idleK*3*Math.sin(time*.000314))*Math.PI/180,rk=1+idleK*.014*Math.sin(time*.00024); /* idle drift: a few degrees of swing over about 20 s and a slow breath in and out */
      cam.position.set(q[0]+Math.cos(ang)*q[3]*rk,q[4],q[1]+Math.sin(ang)*q[3]*rk);cam.lookAt(q[0],q[5],q[1]);
      cam.setViewOffset(W,Hh,-q[6]*W,-q[7]*Hh,W,Hh);hudUpdate(false)
    }
    followCam(dtF);
    for(var ci=0;ci<caps.length;ci++){var c=caps[ci],on=cr>=+c.dataset.from&&cr<+c.dataset.to;if(on!==c.classList.contains('on'))c.classList.toggle('on',on)}
    if(again){if(DBGCR)again.dataset.cr=cr.toFixed(3);var aOn=(inRide&&fc>.93&&(ONLY||scrollY<=pinEnd()-2))||freeOn;if(aOn!==again.classList.contains('on')){again.classList.toggle('on',aOn);document.documentElement.classList.toggle('fly-end',aOn);if(aOn&&inRide&&window.FlightLog)window.FlightLog.unlock('flight')}if(freeBtn&&aOn!==freeBtn.classList.contains('on'))freeBtn.classList.toggle('on',aOn)}
    if(spin&&sH){var sy=scrollY-(sTop-innerHeight),sf=sy/Math.max(1,sH),sOn=sf>.18&&sf<.95;if(sOn!==spin.classList.contains('on'))spin.classList.toggle('on',sOn)} // the coordinates tag
    cityU.uTime.value=time*.001;
    orb.rotation.y=time*.0004;ring.rotation.z=time*.0006;orb.position.y=230+Math.sin(time*.0009)*3;
    specks.rotation.y=time*.00003;fxUpdate(time,reduce);sciUpdate(time,reduce,inRide);rainUpdate(dtF);fountainUpdate(time,reduce);fireworksUpdate(dtF);audioReact();var hi=1-.82*clamp((cam.position.y-170)/70,0,1);gyroM.opacity=clamp(gyroM.opacity,0,baseGyroO+.35)*hi;haloM.opacity=baseHaloO*hi; /* seen from above, the light rings step back so the city plan reads */drawTransitMap(time);
    amb.intensity=baseAmb+boltFlash}
  var raf=0,run=true,last=0,lastR=0;
  function snap(){fInit=true;rideQ=null;curPose=tgtPose.slice();cr=tr;px=tx;vr.v=vx.v=0;vPose.forEach(function(v){v.v=0})}
  var shown=false; // the canvas fades in once it has drawn (scene.css, html.gl-on)
  function perfWatch(dt){
    if(reduce||document.hidden||!shown)return;
    PERF.emaDt=PERF.emaDt*.92+dt*.08;
    if(PERF.emaDt>.031){
      PERF.goodFrames=0;
      if(++PERF.badFrames>45&&PERF.degraded<2){
        PERF.badFrames=0;PERF.degraded++;
        if(PERF.degraded===1){PERF.dprCap=Math.max(.85,PERF.dprCap*.8);if(trailInst)trailInst.visible=false;PERF.simSkip=2;size()}
        else if(PERF.degraded===2){PERF.dprCap=.78;size()}
      }
    }else if(PERF.emaDt<.020){PERF.badFrames=0}
  }
  function frame(time){
    raf=0;
    // On the front page, #gl is invisible outside the flight chapter (!html.city-on): sleep the WebGL loop until city-on turns back on
    if(HOMEDS&&shown&&!freeOn&&!root.classList.contains('city-on')){return}
    var dt=clamp((time-last)/1000,.001,.05);last=time;dtF=dt;tick++;
    if(reduce)snap();else{for(var j=0;j<8;j++)curPose[j]=damp(curPose[j],tgtPose[j],vPose[j],.55,dt);var cr0=cr;cr=clamp(damp(cr,tr,vr,.86,dt),0,1);if(flying){var cap=.06*dt;if(cr-cr0>cap){cr=cr0+cap;vr.v=Math.min(vr.v,cap/dt)}else if(cr0-cr>cap){cr=cr0-cap;vr.v=Math.max(vr.v,-cap/dt)}} /* speed limit: a fast flick can't whip the camera */px=damp(px,tx,vx,.6,dt)}
    // Idle drift: in the drone flight, when the reader has stopped scrolling, the page creeps forward by itself so slow scrolling never shows as a stutter.
    var palOpen=!!document.querySelector('#cmd-backdrop.open');
    if(flying&&!freeOn&&!palOpen&&enter&&!reduce&&!document.hidden&&time-lastUser>900&&scrollY>=(GEO?GEO.rv:0)&&scrollY<eTop+eH-innerHeight-6){
      driftAcc+=(mobile?20:28)*clamp((time-lastUser-900)/1500,0,1)*dt;
      if(driftAcc>=1){var dy=Math.floor(driftAcc);driftAcc-=dy;scrollBy({top:dy,behavior:'instant'})}}
    // Background drift: when the reader is idle outside the flight, the camera slowly swings and breathes (the page itself never moves),
    // drawn at 30 fps. It switches itself off for the session if the device can't keep that up, and never runs with reduced motion,
    // a hidden tab, the flight (which has its own drift) or the text-only brief.
    var dOn=!reduce&&!flying&&!driftOff&&!document.hidden&&!root.classList.contains('brief')&&time-lastUser>900;
    idleK+=((dOn?1:0)-idleK)*Math.min(1,dt*(dOn?.8:4));
    if(idleK<.002)idleK=0;
    var arcOn=root.classList.contains('arc-on'),iv=arcOn?125:idleK>0?33:66; // arc-on: a game in the arcade is running, so the city steps back to ~8 fps and leaves the frame budget to the game
    if(tDirty){tDirty=false;applyTime(ST.get())} // the time of day changed (SceneTime): blend the three parameter sets, once per frame at most
    var moving=freeOn||Math.abs(tr-cr)>(flying?.00002:.0003);for(var j2=0;j2<8;j2++)if(Math.abs(tgtPose[j2]-curPose[j2])>.02){moving=true;break}
    var sky=window.SkyDive;if(sky&&sky.active){if(sky.covered&&shown){moving=false;iv=250}else if(sky.broken&&sky.open<1&&flying)moving=true} // behind the clouds (home/clouds.js) the city idles; once they break it draws every frame of the plunge
    // While the reader is only reading, redraw at about 15 fps (the beams and pulses still drift); while scrolling, every frame.
    if(moving||need||(!reduce&&time-lastR>iv)){if(moving)perfWatch(dt);if(idleK>0&&!moving&&lastR>0&&!arcOn){dIv+=time-lastR;if(++dN>=90){if(dIv/dN>48)driftOff=true;dIv=0;dN=0}}place(reduce?0:time);renderer.render(scene,cam);need=false;lastR=time;if(!shown){shown=true;root.classList.add('gl-on');startLater()}}
    if(run)raf=requestAnimationFrame(frame)}
  function warmFrame(){if(!shown)return;retarget();snap();place(performance.now());renderer.render(scene,cam);need=false}
  function wakeScene(){if(run&&!raf&&!document.hidden){last=performance.now();retarget();snap();place(last);renderer.render(scene,cam);need=false;raf=requestAnimationFrame(frame)}}
  if(HOMEDS)new MutationObserver(function(){if(root.classList.contains('city-on'))wakeScene()}).observe(root,{attributes:true,attributeFilter:['class']});
  var lastUser=0,driftAcc=0,idleK=0,driftOff=false,dIv=0,dN=0;
  ['wheel','touchstart','touchmove','keydown','pointerdown'].forEach(function(n){addEventListener(n,function(){lastUser=performance.now();driftAcc=0},{passive:true})});
  function retarget(){tgtPose=dirPose(scrollY);tr=rideProg();need=true}
  // One scroll dispatcher (assets/scrollbus.js) when present. Layout keys are re-measured when the page's size changes (ResizeObserver), not by reading scrollHeight on every scroll.
  var SB=window.ScrollBus||{read:function(f){addEventListener('scroll',f,{passive:true})},move:function(f){addEventListener('pointermove',f,{passive:true})}};
  SB.read(retarget);
  if(window.ResizeObserver)new ResizeObserver(function(){layoutKeys();retarget()}).observe(document.body)
  // the UTP coverflow says which group is in front; the shot follows it
  document.addEventListener('cf-change',function(e){if(e.target&&e.target.closest&&e.target.closest('#studied')){utpIdx=Math.max(0,Math.min(UTP.length-1,e.detail.index|0));retarget()}});
  addEventListener('load',function(){layoutKeys();retarget()});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){layoutKeys();retarget()});
  addEventListener('resize',function(){if(W<=820&&innerWidth===W&&Math.abs(innerHeight-Hh)<180)return;size();buildRide();layoutKeys();retarget()});
  SB.move(function(e){tx=e.clientX/innerWidth-.5});
  document.addEventListener('visibilitychange',function(){run=!document.hidden;if(run&&!raf){last=performance.now();raf=requestAnimationFrame(frame)}});
  setTimeout(function(){(window.requestIdleCallback||setTimeout)(warmEdges)},12000); // light theme: build the night lines in idle time, so the first switch to dark has them ready
  root.classList.add('gl'); // first: it makes #enter visible, and the scroll maths below needs its real position
  size();buildRide();layoutKeys();tgtPose=dirPose(scrollY);curPose=tgtPose.slice();tr=cr=rideProg();raf=requestAnimationFrame(frame);
  if(ONLY||/[?&]dbg/.test(location.search))window.__scene={TU:TU,sunG:function(){return sunG},SUND:SUND,applyTime:applyTime,hero:function(){var q=new T.Vector3();skyCurve.getPointAt(heroS,q);var v=q.clone().project(cam);return [heroS,heroOn,Math.round(q.distanceTo(cam.position)),+v.x.toFixed(2),+v.y.toFixed(2),+v.z.toFixed(2)]},drift:function(v){if(v===false)driftOff=false;return [Math.round(idleK*100)/100,driftOff]},keys:function(){return KEYS.map(function(k){return k.y})},dirPose:dirPose,scene:scene,cam:cam,g:g,rideP:rideP,rideT:rideT,rideU:function(c){return rideU(c)},snap:snap,place:place,KF:KF,KI:function(){return KI},render:function(){renderer.render(scene,cam)},set:function(c){tr=c;cr=c;vr.v=0},pause:function(){run=false;cancelAnimationFrame(raf);raf=0},lay:LAY,lm:LM,utp:UTP,sky:skyCurve,city:function(){return cityMesh},mob:mob,DIST:DIST,draw:function(c,t){tr=c;cr=c;vr.v=0;tick=0;fInit=true;rideQ=null;dtF=9;place(t||0);renderer.render(scene,cam);tick=0;place(t||0);renderer.render(scene,cam);dtF=.016}};
  } // start
  // Build the scene after the page's first paint, not before it: the curtain's text and photos come first, the canvas fades in after. (/flight/ is only the scene, so it starts at once.)
  if(!DEFER)start();
  else{
    var go=function(){setTimeout(function(){(window.requestIdleCallback||function(f){f()})(start,{timeout:600})},0)};
    if(document.readyState==='complete')go();else addEventListener('load',go,{once:true});
  }
})();
