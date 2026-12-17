import * as THREE from 'three';
import { getSceneTheme } from '../../utils/sceneTheme';

/**
 * Shared WebGL scene engine for pinned cinematic sections.
 * Caps DPR at 1.5, lowers particle count on phones (< 760px), and supports live day/night recolouring.
 */
export function createSceneEngine(canvas, stage, fogDensity = 0.017) {
  const initialTheme = getSceneTheme();
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false,
    powerPreference: 'high-performance'
  });

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  renderer.setPixelRatio(dpr);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(initialTheme.bg);
  scene.fog = new THREE.FogExp2(initialTheme.fog, fogDensity);

  const cam = new THREE.PerspectiveCamera(60, 1, 0.1, 220);

  const rt = new THREE.WebGLRenderTarget(4, 4, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter
  });
  if (renderer.capabilities.isWebGL2) {
    rt.samples = 2;
  }

  const post = new THREE.Scene();
  const pcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pmat = new THREE.ShaderMaterial({
    uniforms: {
      t: { value: rt.texture },
      time: { value: 0 },
      vel: { value: 0 },
      res: { value: new THREE.Vector2(1, 1) },
      uBloom: { value: initialTheme.bloom ? 1.0 : 0.0 },
      uVig: { value: initialTheme.vignette },
      uGrain: { value: initialTheme.grain }
    },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `
      uniform sampler2D t;
      uniform float time,vel,uBloom,uVig,uGrain;
      uniform vec2 res;
      varying vec2 v;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){
        vec2 d=v-.5;
        float ca=uBloom*(.0007+vel*.011);
        vec3 c=vec3(texture2D(t,v+d*ca).r,texture2D(t,v).g,texture2D(t,v-d*ca).b);
        if(uBloom>.5){
          vec3 b=vec3(0.);
          for(int i=0;i<8;i++){
            float a=float(i)*.7854;
            vec2 o=vec2(cos(a),sin(a));
            b+=max(texture2D(t,v+o*.0022).rgb-.68,0.);
            b+=max(texture2D(t,v+o*.0048).rgb-.68,0.)*.55;
          }
          c+=b/16.;
        }
        c*=1.-dot(d,d)*uVig;
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
        if(uGrain>0.){
          gl_FragColor.rgb+=(h(v*res+time)-.5)*uGrain;
        }
      }
    `
  });
  post.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pmat));

  const isPhone = (stage.clientWidth || window.innerWidth) < 760;
  const PN = isPhone ? 1200 : 3600;
  const pp = new Float32Array(PN * 3);
  const pc = new Float32Array(PN * 3);
  const ps = new Float32Array(PN);
  const pa = new Float32Array(PN);
  const pv = new Float32Array(PN * 3);
  const pl = new Float32Array(PN);
  const pm = new Float32Array(PN);
  let pi = 0;

  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  pg.setAttribute('color', new THREE.BufferAttribute(pc, 3));
  pg.setAttribute('size', new THREE.BufferAttribute(ps, 1));
  pg.setAttribute('alpha', new THREE.BufferAttribute(pa, 1));

  const pmt = new THREE.ShaderMaterial({
    uniforms: { sc: { value: 300 } },
    vertexShader:
      'attribute float size,alpha;attribute vec3 color;varying vec3 c;varying float a;uniform float sc;void main(){c=color;a=alpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*sc/-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader:
      'varying vec3 c;varying float a;void main(){float d=length(gl_PointCoord-.5);float f=smoothstep(.5,0.,d);f*=f;gl_FragColor=vec4(c,f*a);}',
    transparent: true,
    depthWrite: false,
    blending: initialTheme.additiveBlending ? THREE.AdditiveBlending : THREE.NormalBlending
  });

  const pts = new THREE.Points(pg, pmt);
  pts.frustumCulled = false;
  scene.add(pts);

  let width = 1;
  let height = 1;

  function applyTheme(theme) {
    scene.background.set(theme.bg);
    scene.fog.color.set(theme.fog);
    pmat.uniforms.uBloom.value = theme.bloom ? 1.0 : 0.0;
    pmat.uniforms.uVig.value = theme.vignette;
    pmat.uniforms.uGrain.value = theme.grain;
    pmt.blending = theme.additiveBlending ? THREE.AdditiveBlending : THREE.NormalBlending;
    pmt.needsUpdate = true;
  }

  function emit(x, y, z, vx, vy, vz, col, size, life) {
    pi = (pi + 1) % PN;
    const n = pi;
    pp[n * 3] = x;
    pp[n * 3 + 1] = y;
    pp[n * 3 + 2] = z;
    pv[n * 3] = vx;
    pv[n * 3 + 1] = vy;
    pv[n * 3 + 2] = vz;
    pc[n * 3] = col.r;
    pc[n * 3 + 1] = col.g;
    pc[n * 3 + 2] = col.b;
    ps[n] = size;
    pm[n] = life;
    pl[n] = life;
  }

  function resize() {
    const W = stage.clientWidth;
    const H = stage.clientHeight;
    if (!W || !H) return;
    width = W;
    height = H;
    renderer.setSize(W, H, false);
    cam.aspect = W / H;
    cam.fov = W < 760 ? 72 : 60;
    cam.updateProjectionMatrix();
    const bw = Math.max(4, Math.floor(W * dpr));
    const bh = Math.max(4, Math.floor(H * dpr));
    rt.setSize(bw, bh);
    pmat.uniforms.res.value.set(bw, bh);
    pmt.uniforms.sc.value = H * dpr * (W < 760 ? 0.32 : 0.6);
  }

  function render(dt, t, vel) {
    for (let n = 0; n < PN; n++) {
      if (pl[n] > 0) {
        pl[n] -= dt;
        pp[n * 3] += pv[n * 3] * dt;
        pp[n * 3 + 1] += pv[n * 3 + 1] * dt;
        pp[n * 3 + 2] += pv[n * 3 + 2] * dt;
        pa[n] = Math.max(0, pl[n] / pm[n]);
      } else {
        pa[n] = 0;
      }
    }
    pg.attributes.position.needsUpdate = true;
    pg.attributes.alpha.needsUpdate = true;
    pg.attributes.color.needsUpdate = true;
    pg.attributes.size.needsUpdate = true;

    pmat.uniforms.time.value = t;
    pmat.uniforms.vel.value = vel;
    renderer.setRenderTarget(rt);
    renderer.render(scene, cam);
    renderer.setRenderTarget(null);
    renderer.render(post, pcam);
  }

  function dispose() {
    pg.dispose();
    pmt.dispose();
    pmat.dispose();
    rt.dispose();
    renderer.dispose();
  }

  resize();

  return {
    THREE,
    scene,
    cam,
    get W() {
      return width;
    },
    get H() {
      return height;
    },
    applyTheme,
    emit,
    resize,
    render,
    dispose
  };
}

export function createLabelSprite(txt, hex, w, h, fs = 34) {
  const c = document.createElement('canvas');
  const cw = w * 128;
  const ch = h * 128;
  c.width = cw;
  c.height = ch;
  const x = c.getContext('2d');
  x.fillStyle = hex || '#FFC56B';
  x.font = `500 ${fs}px "Geist Mono", monospace`;
  x.textAlign = 'center';
  x.fillText(txt, cw / 2, ch * 0.68);
  const t = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })
  );
  s.scale.set(w, h, 1);
  s.userData = { c, x, t, w: cw, h: ch, fs, txt };
  return s;
}

export function recolorLabelSprite(sprite, hex) {
  const u = sprite.userData;
  if (!u || !u.x) return;
  u.x.clearRect(0, 0, u.w, u.h);
  u.x.fillStyle = hex;
  u.x.font = `500 ${u.fs}px "Geist Mono", monospace`;
  u.x.textAlign = 'center';
  u.x.fillText(u.txt, u.w / 2, u.h * 0.68);
  u.t.needsUpdate = true;
}
