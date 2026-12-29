// post.js — the clean look's finishing pass: soft contact shading in corners, gentle background blur, then tone mapping.
// Everything comes from one render plus its depth, so a frame costs little more than before.
import * as THREE from 'three';
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const DEPTH = `uniform sampler2D tDepth; uniform float near, far; uniform vec2 tanH;
  float viewZ(vec2 uv){ float d = texture2D(tDepth, uv).x; return near * far / (far - d * (far - near)); }
  vec3 viewP(vec2 uv){ float z = viewZ(uv); return vec3((uv * 2.0 - 1.0) * tanH * z, -z); }`;
export function makePost(renderer, W, H) {
  const hw = Math.round(W / 2), hh = Math.round(H / 2), o = { type: THREE.HalfFloatType, depthBuffer: false };
  const main = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) });
  const ao = [0, 1].map(() => new THREE.WebGLRenderTarget(hw, hh, { depthBuffer: false })), bg = [0, 1].map(() => new THREE.WebGLRenderTarget(hw, hh, o));
  const U = { tDepth: { value: main.depthTexture }, near: { value: 1 }, far: { value: 1 }, tanH: { value: new THREE.Vector2() }, focus: { value: 20 }, px: { value: new THREE.Vector2(1 / hw, 1 / hh) } };
  const mk = (fragmentShader, extra = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms: { ...U, ...extra }, depthTest: false, depthWrite: false, toneMapped: false });
  const COC = 'uniform float focus; float coc(float z){ return smoothstep(focus * 1.12 + 1.5, focus * 1.9 + 14.0, z); }';
  const mAO = mk(`varying vec2 vUv; ${DEPTH}
    void main(){ vec3 p = viewP(vUv); if (-p.z > 160.0) { gl_FragColor = vec4(1.0); return; }
      vec3 dx = dFdx(p), dy = dFdy(p), n = normalize(cross(dx, dy)); float a0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832, occ = 0.0;
      for (int i = 0; i < 14; i++) { float fi = float(i), r = 0.95 * sqrt((fi + 0.5) / 14.0), a = a0 + fi * 2.39996; vec2 uv = vUv + vec2(cos(a), sin(a)) * r / (-p.z * tanH) * 0.5;
        if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) continue; vec3 v = viewP(uv) - p; float d2 = dot(v, v); occ += max(0.0, dot(n, v) - 0.04) / (d2 + 0.12) * smoothstep(1.6, 0.5, sqrt(d2)); }
      gl_FragColor = vec4(vec3(clamp(1.0 - occ * 0.105, 0.0, 1.0)), 1.0); }`);
  const mAOb = mk(`varying vec2 vUv; uniform sampler2D tIn; uniform vec2 dir, px; ${DEPTH}
    void main(){ float z = viewZ(vUv), s = 0.0, w = 0.0; for (int i = -4; i <= 4; i++) { vec2 uv = vUv + dir * px * float(i) * 1.5; float k = exp(-float(i * i) / 9.0) * exp(-abs(viewZ(uv) - z) * 3.0); s += texture2D(tIn, uv).r * k; w += k; } gl_FragColor = vec4(vec3(s / w), 1.0); }`, { tIn: { value: null }, dir: { value: new THREE.Vector2() } });
  const mBg = mk(`varying vec2 vUv; uniform sampler2D tIn; ${DEPTH} ${COC} void main(){ float c = coc(viewZ(vUv)) + 0.002; gl_FragColor = vec4(min(texture2D(tIn, vUv).rgb, vec3(4.0)) * c, c); }`, { tIn: { value: main.texture } });
  const mBlur = mk(`varying vec2 vUv; uniform sampler2D tIn; uniform vec2 dir, px; uniform float rad; void main(){ vec4 s = vec4(0.0); float w = 0.0; for (int i = -7; i <= 7; i++) { float k = exp(-float(i * i) / 22.0); s += texture2D(tIn, vUv + dir * px * float(i) * rad) * k; w += k; } gl_FragColor = s / w; }`, { tIn: { value: null }, dir: { value: new THREE.Vector2() }, rad: { value: W / 1080 * 0.6 } });
  const mOut = mk(`varying vec2 vUv; uniform sampler2D tIn, tAO, tBg; uniform float blurOn; ${DEPTH} ${COC}
    void main(){ vec3 c = texture2D(tIn, vUv).rgb; float k = coc(viewZ(vUv)) * blurOn; vec4 b = texture2D(tBg, vUv); c = mix(c, b.rgb / max(b.a, 1e-4), k); float a = mix(texture2D(tAO, vUv).r, 1.0, k * 0.5);
      c *= mix(vec3(0.42, 0.40, 0.58), vec3(1.0), a); gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, { tIn: { value: main.texture }, tAO: { value: ao[0].texture }, tBg: { value: bg[0].texture }, blurOn: { value: 1 } });
  mOut.toneMapped = true;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mOut), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(); quad.frustumCulled = false; qs.add(quad);
  const draw = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(qs, qc); };
  return (scene, camera, focus, blur) => {
    renderer.setRenderTarget(main); renderer.render(scene, camera);
    U.near.value = camera.near; U.far.value = camera.far; const th = Math.tan(camera.fov * Math.PI / 360); U.tanH.value.set(th * camera.aspect, th); U.focus.value = focus;
    const auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
    draw(mAO, ao[0]); for (const [i, x, y] of [[0, 1, 0], [1, 0, 1]]) { mAOb.uniforms.tIn.value = ao[i].texture; mAOb.uniforms.dir.value.set(x, y); draw(mAOb, ao[1 - i]); }
    mOut.uniforms.blurOn.value = blur ? 1 : 0;
    if (blur) { draw(mBg, bg[0]); for (const [i, x, y] of [[0, 1, 0], [1, 0, 1]]) { mBlur.uniforms.tIn.value = bg[i].texture; mBlur.uniforms.dir.value.set(x, y); draw(mBlur, bg[1 - i]); } }
    draw(mOut, null); renderer.shadowMap.autoUpdate = auto;
  };
}
