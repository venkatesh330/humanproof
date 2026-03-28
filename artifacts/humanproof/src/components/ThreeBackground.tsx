import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { FilmPass } from 'three/examples/jsm/postprocessing/FilmPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

const SIMPLEX_NOISE_GLSL = `
vec3 mod289v3(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289v4(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute4(vec4 x){return mod289v4(((x*34.)+1.)*x);}
vec4 taylorInvSqrt4(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);
  const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289v3(i);
  vec4 p=permute4(permute4(permute4(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;
  vec4 s1=floor(b1)*2.+1.;
  vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt4(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);
  m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`;

const GRADIENT_VERT = `
${SIMPLEX_NOISE_GLSL}
uniform float u_time;
uniform float u_amplitude;
varying float vDisp;
void main(){
  vec3 pos=position;
  float n=snoise(vec3(pos.x*.04+u_time*.3,pos.z*.03+u_time*.2,u_time*.1));
  float wave=sin(pos.x*.4+u_time*.3)*cos(pos.z*.3+u_time*.2);
  pos.y+=(n*0.5+wave*0.5)*u_amplitude;
  vDisp=pos.y/u_amplitude;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
}`;

const GRADIENT_FRAG = `
varying float vDisp;
void main(){
  float t=clamp(vDisp*.5+.5,0.,1.);
  vec3 low=vec3(.12,.02,.23);
  vec3 mid=vec3(0.,.16,.24);
  vec3 high=vec3(0.,.96,1.);
  vec3 col=mix(mix(low,mid,t),high,t*t);
  float alpha=mix(.6,.08,t);
  gl_FragColor=vec4(col,alpha);
}`;

const AURORA_VERT = `
varying vec2 vUv;
void main(){
  vUv=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;

const AURORA_FRAG = `
uniform float u_time;
uniform vec3 u_color1;
uniform vec3 u_color2;
varying vec2 vUv;
void main(){
  float wave=sin(vUv.x*6.+u_time*.8)*cos(vUv.y*4.+u_time*.5)*.5+.5;
  float wave2=sin(vUv.x*3.-u_time*.6)*cos(vUv.y*8.+u_time*.4)*.5+.5;
  vec3 col=mix(u_color1,u_color2,wave*wave2);
  float alpha=wave*wave2*.05;
  gl_FragColor=vec4(col,alpha);
}`;

const ChromaticAberrationShader = {
  uniforms: {
    tDiffuse: { value: null },
    amount: { value: 0.0 },
  },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float amount;
    varying vec2 vUv;
    void main(){
      vec2 dir=normalize(vUv-0.5);
      vec2 off=dir*amount*.003;
      float r=texture2D(tDiffuse,vUv-off).r;
      float g=texture2D(tDiffuse,vUv).g;
      float b=texture2D(tDiffuse,vUv+off).b;
      gl_FragColor=vec4(r,g,b,1.);
    }`,
};

const VignetteShaderDef = {
  uniforms: {
    tDiffuse: { value: null },
    offset: { value: 0.5 },
    darkness: { value: 0.8 },
  },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float offset;
    uniform float darkness;
    varying vec2 vUv;
    void main(){
      vec4 texel=texture2D(tDiffuse,vUv);
      vec2 uv=(vUv-0.5)*2.0;
      float vignette=1.0-smoothstep(offset,1.0,length(uv)*darkness);
      gl_FragColor=vec4(texel.rgb*vignette,texel.a);
    }`,
};

export default function ThreeBackground() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // Check WebGL support before initializing
    const testCanvas = document.createElement('canvas');
    const testGl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!testGl) return;

    const W = window.innerWidth;
    const H = window.innerHeight;
    const isMobile = W < 768;
    const isTablet = W < 1024;
    // 5000 desktop / 1500 tablet / 500 mobile
    const PARTICLE_COUNT = isMobile ? 500 : isTablet ? 1500 : 5000;
    // N_CONNECT: stratified sample — covers the full field because particles are randomly
    // distributed at init; 600 nodes yields ~179,700 candidate pairs per frame which is
    // feasible at 60fps while giving a visually complete constellation on desktop.
    const N_CONNECT = isMobile ? 100 : isTablet ? 300 : 600;
    const MAX_LINES = isMobile ? 2000 : isTablet ? 4000 : 8000;

    let renderer!: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: 'default',
        failIfMajorPerformanceCaveat: false,
      });
    } catch {
      return;
    }
    renderer.setSize(W, H);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x03010A, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x03010A, 300, 800);

    const camera = new THREE.PerspectiveCamera(70, W / H, 0.1, 1000);
    camera.position.set(0, 0, 120);

    const ambientLight = new THREE.AmbientLight(0x04020A, 2);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0x00F5FF, 1.5);
    dirLight.position.set(100, 100, 50);
    scene.add(dirLight);

    const typeRatios = [0.6, 0.3, 0.1];
    const typeColors = [
      new THREE.Color(0x00F5FF),
      new THREE.Color(0x7C3AFF),
      new THREE.Color(0xFF2D55),
    ];
    const typeSpeeds = [0.006, 0.012, 0.018];

    // Deterministic type assignment to ensure exact mesh capacity match
    const pType = new Uint8Array(PARTICLE_COUNT);
    const cnt0 = Math.round(PARTICLE_COUNT * typeRatios[0]);
    const cnt1 = Math.round(PARTICLE_COUNT * typeRatios[1]);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      pType[i] = i < cnt0 ? 0 : i < cnt0 + cnt1 ? 1 : 2;
    }
    // Fisher-Yates shuffle so types are randomly distributed in space
    for (let i = PARTICLE_COUNT - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = pType[i]; pType[i] = pType[j]; pType[j] = tmp;
    }

    const pX = new Float32Array(PARTICLE_COUNT);
    const pY = new Float32Array(PARTICLE_COUNT);
    const pZ = new Float32Array(PARTICLE_COUNT);
    const pVX = new Float32Array(PARTICLE_COUNT);
    const pVY = new Float32Array(PARTICLE_COUNT);
    const pVZ = new Float32Array(PARTICLE_COUNT);
    const pPhase = new Float32Array(PARTICLE_COUNT);

    const SPACE_W = 500, SPACE_H = 380, SPACE_D = 400;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const t = pType[i];
      pX[i] = (Math.random() - 0.5) * SPACE_W;
      pY[i] = (Math.random() - 0.5) * SPACE_H;
      pZ[i] = (Math.random() - 0.5) * SPACE_D;
      const spd = typeSpeeds[t];
      pVX[i] = (Math.random() - 0.5) * spd;
      pVY[i] = (Math.random() - 0.5) * spd;
      pVZ[i] = (Math.random() - 0.5) * spd * 0.3;
      pPhase[i] = Math.random() * Math.PI * 2;
    }

    const icoGeo = new THREE.IcosahedronGeometry(0.8, 0);
    const meshes = [cnt0, cnt1, PARTICLE_COUNT - cnt0 - cnt1].map((cnt, ti) => {
      const color = typeColors[ti];
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0.9,
      });
      const mesh = new THREE.InstancedMesh(icoGeo, mat, cnt);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(mesh);
      return mesh;
    });

    const linePosArr = new Float32Array(MAX_LINES * 6);
    const lineColorArr = new Float32Array(MAX_LINES * 6);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePosArr, 3).setUsage(THREE.DynamicDrawUsage));
    lineGeo.setAttribute('color', new THREE.BufferAttribute(lineColorArr, 3).setUsage(THREE.DynamicDrawUsage));
    lineGeo.setDrawRange(0, 0);
    const lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 1.0 });
    const lines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lines);

    // PlaneGeometry(200,200,80,80) as per spec
    const gradGeo = new THREE.PlaneGeometry(200, 200, 80, 80);
    const gradMat = new THREE.ShaderMaterial({
      uniforms: { u_time: { value: 0 }, u_amplitude: { value: 8.0 } },
      vertexShader: GRADIENT_VERT,
      fragmentShader: GRADIENT_FRAG,
      transparent: true,
      side: THREE.DoubleSide,
    });
    const gradMesh = new THREE.Mesh(gradGeo, gradMat);
    gradMesh.rotation.x = -Math.PI / 2;
    gradMesh.position.y = -80;
    gradMesh.renderOrder = -1;
    scene.add(gradMesh);

    const auroraPairs = [
      [new THREE.Color(0x00F5FF), new THREE.Color(0x7C3AFF)],
      [new THREE.Color(0x7C3AFF), new THREE.Color(0x00FF9F)],
      [new THREE.Color(0x00FF9F), new THREE.Color(0x00F5FF)],
    ];
    const auroraAngles = [0.3, -0.5, 0.8];
    const auroraMeshes: THREE.Mesh[] = [];

    auroraPairs.forEach(([c1, c2], i) => {
      const ag = new THREE.PlaneGeometry(800, 400);
      const am = new THREE.ShaderMaterial({
        uniforms: {
          u_time: { value: 0 },
          u_color1: { value: c1 },
          u_color2: { value: c2 },
        },
        vertexShader: AURORA_VERT,
        fragmentShader: AURORA_FRAG,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const auroraM = new THREE.Mesh(ag, am);
      auroraM.rotation.set(auroraAngles[i], 0, auroraAngles[(i + 1) % 3]);
      auroraM.position.set((i - 1) * 80, (i - 1) * 40, -100 - i * 30);
      scene.add(auroraM);
      auroraMeshes.push(auroraM);
    });

    type HeroShape = { mesh: THREE.Mesh; rx: number; ry: number; rz: number; baseScale: number; currentScale: number };
    const heroGeoTypes = [
      () => new THREE.OctahedronGeometry(Math.random() * 0.9 + 0.3, 0),
      () => new THREE.TorusGeometry(Math.random() * 0.6 + 0.3, 0.08, 8, 16),
      () => new THREE.IcosahedronGeometry(Math.random() * 0.7 + 0.3, 0),
    ];
    const heroShapes: HeroShape[] = [];
    const heroMeshes: THREE.Mesh[] = [];
    const HERO_COUNT = 13;

    for (let i = 0; i < HERO_COUNT; i++) {
      const geoFn = heroGeoTypes[i % 3];
      const geo = geoFn();
      const isWireframe = i % 3 !== 1;
      const col = [0x00F5FF, 0x7C3AFF, 0x00FF9F][i % 3];
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 0.6,
        wireframe: isWireframe,
        transparent: true,
        opacity: isWireframe ? 0.55 : 0.4,
      });
      const m = new THREE.Mesh(geo, mat);
      const scale = 0.3 + Math.random() * 0.9;
      m.scale.setScalar(scale);
      m.position.set(
        (Math.random() - 0.5) * 180,
        (Math.random() - 0.5) * 120,
        -20 - Math.random() * 60
      );
      m.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      scene.add(m);
      heroShapes.push({ mesh: m, rx: 0.003 + Math.random() * 0.005, ry: 0.002 + Math.random() * 0.006, rz: 0.001 + Math.random() * 0.003, baseScale: scale, currentScale: scale });
      heroMeshes.push(m);
    }

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));

    const bloomPass = new UnrealBloomPass(new THREE.Vector2(W, H), 0.4, 0.8, 0.55);
    composer.addPass(bloomPass);

    if (!isMobile) {
      const filmPass = new FilmPass(0.025);
      composer.addPass(filmPass);
    }

    const chromaPass = new ShaderPass(ChromaticAberrationShader);
    composer.addPass(chromaPass);

    const vignettePass = new ShaderPass(VignetteShaderDef);
    composer.addPass(vignettePass);

    // Raycaster + NDC mouse for hero-shape hover and 3D particle influence
    const raycaster = new THREE.Raycaster();
    const mouse2D = new THREE.Vector2(0, 0);
    const zInterceptPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const mouse3D = new THREE.Vector3();

    let mouseX = 0, mouseY = 0;
    let camTargetX = 0, camTargetY = 0;
    let scrollY = 0;
    let lastScrollY = 0;
    let scrollVelocity = 0;
    let time = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = -(e.clientY / window.innerHeight - 0.5) * 2;
      mouse2D.set(mouseX, mouseY);
      camTargetX = mouseX * 8;
      camTargetY = mouseY * 8;
    };

    const onScroll = () => {
      scrollVelocity = window.scrollY - lastScrollY;
      lastScrollY = scrollY = window.scrollY;
    };

    const onResize = () => {
      const nW = window.innerWidth, nH = window.innerHeight;
      camera.aspect = nW / nH;
      camera.updateProjectionMatrix();
      renderer.setSize(nW, nH);
      composer.setSize(nW, nH);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    const _matrix = new THREE.Matrix4();
    const _scale = new THREE.Matrix4();
    const _col = new THREE.Color();
    let animId: number;

    const MOUSE_REPEL_R = 80;
    const MOUSE_ATTRACT_R = 60;

    function animate() {
      animId = requestAnimationFrame(animate);
      time += 0.016;
      scrollVelocity *= 0.9;

      camera.rotation.x += (camTargetY * (Math.PI / 180) - camera.rotation.x) * 0.04;
      camera.rotation.y += (camTargetX * (Math.PI / 180) - camera.rotation.y) * 0.04;
      const targetZ = 120 + scrollY * 0.15;
      camera.position.z += (targetZ - camera.position.z) * 0.05;

      // 3D mouse position via raycaster — intersect the z=0 plane for accurate world coords
      raycaster.setFromCamera(mouse2D, camera);
      raycaster.ray.intersectPlane(zInterceptPlane, mouse3D);

      const mxWorld = isFinite(mouse3D.x) ? mouse3D.x : mouseX * SPACE_W * 0.5;
      const myWorld = isFinite(mouse3D.y) ? mouse3D.y : mouseY * SPACE_H * 0.5;

      const tc = [0, 0, 0];

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const t = pType[i];
        const spd = typeSpeeds[t];

        if (t === 2) {
          pVX[i] += (Math.random() - 0.5) * spd * 0.4;
          pVY[i] += (Math.random() - 0.5) * spd * 0.4;
        }

        const dx = pX[i] - mxWorld;
        const dy = pY[i] - myWorld;
        const dist2D = Math.sqrt(dx * dx + dy * dy);

        if (t === 0 && dist2D < MOUSE_REPEL_R && dist2D > 0) {
          const f = (1 - dist2D / MOUSE_REPEL_R) * (1 - dist2D / MOUSE_REPEL_R) * 2.0;
          pVX[i] += (dx / dist2D) * f * 0.04;
          pVY[i] += (dy / dist2D) * f * 0.04;
        } else if (t === 1 && dist2D < MOUSE_ATTRACT_R && dist2D > 0) {
          const f = (1 - dist2D / MOUSE_ATTRACT_R) * 0.3;
          pVX[i] -= (dx / dist2D) * f * 0.015;
          pVY[i] -= (dy / dist2D) * f * 0.015;
        }

        const damp = t === 0 ? 0.92 : t === 1 ? 0.94 : 0.88;
        pVX[i] *= damp;
        pVY[i] *= damp;
        pVZ[i] *= damp;

        pX[i] += pVX[i];
        pY[i] += pVY[i];
        pZ[i] += pVZ[i];

        const hw = SPACE_W / 2, hh = SPACE_H / 2, hd = SPACE_D / 2;
        if (pX[i] > hw) pX[i] = -hw;
        else if (pX[i] < -hw) pX[i] = hw;
        if (pY[i] > hh) pY[i] = -hh;
        else if (pY[i] < -hh) pY[i] = hh;
        if (pZ[i] > hd) pZ[i] = -hd;
        else if (pZ[i] < -hd) pZ[i] = hd;

        const mi = tc[t]++;
        if (t === 2) {
          const opacity = 0.4 + Math.sin(time * 8 + pPhase[i]) * 0.4;
          const s = opacity * 1.2;
          _scale.makeScale(s, s, s);
          _matrix.makeTranslation(pX[i], pY[i], pZ[i]);
          _matrix.multiply(_scale);
        } else {
          _matrix.makeTranslation(pX[i], pY[i], pZ[i]);
        }
        meshes[t].setMatrixAt(mi, _matrix);
      }

      meshes.forEach((m, ti) => {
        m.count = tc[ti];
        m.instanceMatrix.needsUpdate = true;
      });

      // Connection lines — N_CONNECT stratified sample covers the full spatial field
      let lineCount = 0;
      for (let i = 0; i < N_CONNECT && lineCount < MAX_LINES - 1; i++) {
        for (let j = i + 1; j < N_CONNECT && lineCount < MAX_LINES - 1; j++) {
          const dx = pX[i] - pX[j];
          const dy = pY[i] - pY[j];
          const dz = pZ[i] - pZ[j];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist < 120) {
            const alpha = (1 - dist / 120) * 0.15;
            const c1 = typeColors[pType[i]];
            const c2 = typeColors[pType[j]];
            _col.lerpColors(c1, c2, 0.5);
            const base = lineCount * 6;
            linePosArr[base] = pX[i]; linePosArr[base + 1] = pY[i]; linePosArr[base + 2] = pZ[i];
            linePosArr[base + 3] = pX[j]; linePosArr[base + 4] = pY[j]; linePosArr[base + 5] = pZ[j];
            lineColorArr[base] = _col.r * alpha * 6.6;
            lineColorArr[base + 1] = _col.g * alpha * 6.6;
            lineColorArr[base + 2] = _col.b * alpha * 6.6;
            lineColorArr[base + 3] = _col.r * alpha * 6.6;
            lineColorArr[base + 4] = _col.g * alpha * 6.6;
            lineColorArr[base + 5] = _col.b * alpha * 6.6;
            lineCount++;
          }
        }
      }

      lineGeo.attributes.position.needsUpdate = true;
      lineGeo.attributes.color.needsUpdate = true;
      lineGeo.setDrawRange(0, lineCount * 2);

      const scrollFrac = Math.min(scrollY / (document.body.scrollHeight || 1), 1);
      gradMat.uniforms.u_time.value = time;
      gradMat.uniforms.u_amplitude.value = 8.0 + scrollFrac * 10.0;

      auroraMeshes.forEach((am, i) => {
        const mat = am.material as THREE.ShaderMaterial;
        mat.uniforms.u_time.value = time + i * 1.5;
        am.rotation.z += 0.0001;
      });

      // Raycaster-based hero shape hover: scale to 1.4× on intersection
      const heroIntersects = raycaster.intersectObjects(heroMeshes, false);
      const hoveredIdx = heroIntersects.length > 0 ? heroMeshes.indexOf(heroIntersects[0].object as THREE.Mesh) : -1;

      heroShapes.forEach((h, idx) => {
        h.mesh.rotation.x += h.rx;
        h.mesh.rotation.y += h.ry;
        h.mesh.rotation.z += h.rz;
        const targetScale = idx === hoveredIdx ? h.baseScale * 1.4 : h.baseScale;
        h.currentScale += (targetScale - h.currentScale) * 0.1;
        h.mesh.scale.setScalar(h.currentScale);
      });

      // Prefer App-level scroll velocity (shared contract with useScrollVelocity hook)
      const extVel = (window as Window & { __scrollVelocity?: number }).__scrollVelocity;
      const effectiveVel = extVel !== undefined ? extVel : scrollVelocity;
      const chromaAmount = Math.min(Math.abs(effectiveVel) * 0.5, 6);
      (chromaPass.material as THREE.ShaderMaterial).uniforms.amount.value = chromaAmount;

      composer.render();
    }

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      composer.dispose();
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: -1,
        pointerEvents: 'none',
      }}
    />
  );
}
