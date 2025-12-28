// ===========================================
// 3D Globe Component
// ===========================================

import { useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { UserPublic, BeaconPublic, BeaconType } from '@/types';

// -------------------------------------------
// Config
// -------------------------------------------

const CONFIG = {
  particleCount: 1500,
  nodeCount: 450,
  earthRadius: 10,
  connectionDistance: 2.8,
  colors: {
    bg: 0x050508,
    earthCore: 0x000000,
    earthContinents: 0xffffff,
    nodeBase: 0xaaaaaa,
    nodeActive: 0xffffff,
    lineColor: 0xffffff,
    atmosphere: 0xffffff,
  },
};

// Desaturated, muted beacon colors that fit the dark globe aesthetic
const BEACON_COLORS: Record<BeaconType, { hex: number; r: number; g: number; b: number }> = {
  OFFER: { hex: 0x5a8a7a, r: 90, g: 138, b: 122 },      // Muted sage green
  REQUEST: { hex: 0x6a8a9a, r: 106, g: 138, b: 154 },   // Muted steel blue
  RESOURCE: { hex: 0x7a6a8a, r: 122, g: 106, b: 138 },  // Muted lavender
  PROJECT: { hex: 0x9a8a6a, r: 154, g: 138, b: 106 },   // Muted sand/gold
};

// -------------------------------------------
// Types
// -------------------------------------------

interface GlobeProps {
  users?: UserPublic[];
  beacons?: BeaconPublic[];
  newBeaconId?: string | null; // ID of newly created beacon (for airdrop animation)
  isSearchActive?: boolean; // When true, highlight nodes more prominently
  earthOffsetX?: number; // For parallax effect when profile opens (-8 to shift left)
  bloomStrength?: number; // Dynamic bloom strength (0.6 normal, 1.8-2.5 for signal)
  searchRipple?: boolean; // Trigger ripple effect when search is submitted
  onNodeClick?: (user: UserPublic) => void;
  onNodeHover?: (user: UserPublic | null) => void;
  onBeaconClick?: (beacon: BeaconPublic) => void;
  onBeaconHover?: (beacon: BeaconPublic | null) => void;
}

interface NodeUserData {
  id: number;
  baseScale: number;
  phase: number;
  user?: UserPublic;
}

interface BeaconUserData {
  id: string;
  baseScale: number;
  phase: number;
  beacon: BeaconPublic;
  isNew?: boolean; // For airdrop animation
  createdAt: number; // Timestamp for animation timing
}

// -------------------------------------------
// Globe Component
// -------------------------------------------

export function Globe({
  users = [],
  beacons = [],
  newBeaconId = null,
  isSearchActive = false,
  earthOffsetX = 0,
  bloomStrength,
  searchRipple = false,
  onNodeClick,
  onNodeHover,
  onBeaconClick,
  onBeaconHover,
}: GlobeProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Store callbacks in refs to avoid re-initialization when they change
  const onNodeClickRef = useRef(onNodeClick);
  const onNodeHoverRef = useRef(onNodeHover);
  const onBeaconClickRef = useRef(onBeaconClick);
  const onBeaconHoverRef = useRef(onBeaconHover);

  // Keep refs in sync with props
  useEffect(() => { onNodeClickRef.current = onNodeClick; }, [onNodeClick]);
  useEffect(() => { onNodeHoverRef.current = onNodeHover; }, [onNodeHover]);
  useEffect(() => { onBeaconClickRef.current = onBeaconClick; }, [onBeaconClick]);
  useEffect(() => { onBeaconHoverRef.current = onBeaconHover; }, [onBeaconHover]);

  // Store isSearchActive in a ref so animation loop can access latest value
  const isSearchActiveRef = useRef(isSearchActive);
  useEffect(() => { isSearchActiveRef.current = isSearchActive; }, [isSearchActive]);

  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    controls: OrbitControls;
    composer: EffectComposer;
    bloomPass: UnrealBloomPass;
    earthGroup: THREE.Group;
    nodesGroup: THREE.Group;
    beaconsGroup: THREE.Group;
    starsGroup: THREE.Group;
    linesMesh: THREE.LineSegments | null;
    rippleMesh: THREE.Mesh;
    rippleStartTime: number;
    raycaster: THREE.Raycaster;
    mouse: THREE.Vector2;
    intersectedNode: THREE.Sprite | null;
    intersectedBeacon: THREE.Group | null;
    animationId: number;
    targetEarthX: number;
    currentBloomStrength: number;
    targetRotationY: number | null; // Target Y rotation for auto-rotate to beacon
  } | null>(null);

  // Create glow texture for nodes
  const createGlowTexture = useCallback((size: number, r: number, g: number, b: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);

    gradient.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`);
    gradient.addColorStop(0.4, `rgba(${r}, ${g}, ${b}, 0.5)`);
    gradient.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
  }, []);

  // Create enhanced starfield with multiple layers and twinkling
  const createStars = useCallback((scene: THREE.Scene) => {
    const starsGroup = new THREE.Group();
    starsGroup.name = 'starsGroup';

    // Layer 1: Distant dim stars (many, small)
    const farStarsGeo = new THREE.BufferGeometry();
    const farVertices: number[] = [];
    const farSizes: number[] = [];
    for (let i = 0; i < 8000; i++) {  // Increased from 3000
      farVertices.push(
        THREE.MathUtils.randFloatSpread(800),
        THREE.MathUtils.randFloatSpread(800),
        THREE.MathUtils.randFloatSpread(800)
      );
      farSizes.push(0.3 + Math.random() * 0.4);
    }
    farStarsGeo.setAttribute('position', new THREE.Float32BufferAttribute(farVertices, 3));
    farStarsGeo.setAttribute('size', new THREE.Float32BufferAttribute(farSizes, 1));

    const farStarsMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0xaabbcc) }, // Brighter color
      },
      vertexShader: `
        attribute float size;
        varying float vSize;
        void main() {
          vSize = size;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * (400.0 / -mvPosition.z); // Larger size
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vSize;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float alpha = smoothstep(0.5, 0.0, dist) * 0.6; // More visible
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const farStars = new THREE.Points(farStarsGeo, farStarsMat);
    farStars.name = 'farStars';
    starsGroup.add(farStars);

    // Layer 2: Medium bright stars with twinkling
    const midStarsGeo = new THREE.BufferGeometry();
    const midVertices: number[] = [];
    const midPhases: number[] = [];
    const midSizes: number[] = [];
    for (let i = 0; i < 2000; i++) {  // Increased from 800
      midVertices.push(
        THREE.MathUtils.randFloatSpread(600),
        THREE.MathUtils.randFloatSpread(600),
        THREE.MathUtils.randFloatSpread(600)
      );
      midPhases.push(Math.random() * Math.PI * 2);
      midSizes.push(0.6 + Math.random() * 0.8);
    }
    midStarsGeo.setAttribute('position', new THREE.Float32BufferAttribute(midVertices, 3));
    midStarsGeo.setAttribute('phase', new THREE.Float32BufferAttribute(midPhases, 1));
    midStarsGeo.setAttribute('size', new THREE.Float32BufferAttribute(midSizes, 1));

    const midStarsMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(0xccddee) }, // Brighter
      },
      vertexShader: `
        attribute float phase;
        attribute float size;
        uniform float uTime;
        varying float vTwinkle;
        varying float vSize;
        void main() {
          vSize = size;
          // Twinkling effect
          vTwinkle = 0.5 + 0.5 * sin(uTime * 1.5 + phase);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * (400.0 / -mvPosition.z) * (0.8 + vTwinkle * 0.4); // Larger
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vTwinkle;
        varying float vSize;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          // Soft glow with twinkle - more visible
          float alpha = smoothstep(0.5, 0.0, dist) * (0.5 + vTwinkle * 0.5);
          vec3 color = uColor * (0.9 + vTwinkle * 0.3);
          gl_FragColor = vec4(color, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const midStars = new THREE.Points(midStarsGeo, midStarsMat);
    midStars.name = 'midStars';
    starsGroup.add(midStars);

    // Layer 3: Bright prominent stars with strong twinkle
    const brightStarsGeo = new THREE.BufferGeometry();
    const brightVertices: number[] = [];
    const brightPhases: number[] = [];
    const brightSizes: number[] = [];
    const brightColors: number[] = [];

    // Color palette for bright stars (warm to cool)
    const starColors = [
      new THREE.Color(0xffeedd), // Warm white
      new THREE.Color(0xddeeFF), // Cool white
      new THREE.Color(0xaaccff), // Blue-white
      new THREE.Color(0xffd4aa), // Orange-white
    ];

    for (let i = 0; i < 400; i++) {  // Increased from 150
      brightVertices.push(
        THREE.MathUtils.randFloatSpread(500),
        THREE.MathUtils.randFloatSpread(500),
        THREE.MathUtils.randFloatSpread(500)
      );
      brightPhases.push(Math.random() * Math.PI * 2);
      brightSizes.push(1.2 + Math.random() * 1.5);

      const colorIdx = Math.floor(Math.random() * starColors.length);
      brightColors.push(starColors[colorIdx].r, starColors[colorIdx].g, starColors[colorIdx].b);
    }
    brightStarsGeo.setAttribute('position', new THREE.Float32BufferAttribute(brightVertices, 3));
    brightStarsGeo.setAttribute('phase', new THREE.Float32BufferAttribute(brightPhases, 1));
    brightStarsGeo.setAttribute('size', new THREE.Float32BufferAttribute(brightSizes, 1));
    brightStarsGeo.setAttribute('color', new THREE.Float32BufferAttribute(brightColors, 3));

    const brightStarsMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        attribute float phase;
        attribute float size;
        attribute vec3 color;
        uniform float uTime;
        varying float vTwinkle;
        varying vec3 vColor;
        void main() {
          vColor = color;
          // Strong twinkling with multiple frequencies
          float t1 = sin(uTime * 2.0 + phase);
          float t2 = sin(uTime * 3.7 + phase * 1.3);
          vTwinkle = 0.5 + 0.3 * t1 + 0.2 * t2;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = size * (500.0 / -mvPosition.z) * (0.8 + vTwinkle * 0.5); // Larger, brighter
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying float vTwinkle;
        varying vec3 vColor;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;

          // Create star shape with cross flare
          vec2 uv = gl_PointCoord - vec2(0.5);
          float cross = max(
            exp(-abs(uv.x) * 8.0) * exp(-abs(uv.y) * 40.0),
            exp(-abs(uv.y) * 8.0) * exp(-abs(uv.x) * 40.0)
          );

          // Core glow
          float core = smoothstep(0.5, 0.0, dist);
          float glow = core + cross * 0.6;

          float alpha = glow * (0.7 + vTwinkle * 0.5); // Brighter
          vec3 finalColor = vColor * (1.0 + vTwinkle * 0.3);
          gl_FragColor = vec4(finalColor, alpha);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const brightStars = new THREE.Points(brightStarsGeo, brightStarsMat);
    brightStars.name = 'brightStars';
    starsGroup.add(brightStars);

    scene.add(starsGroup);
    return starsGroup;
  }, []);

  // Create earth
  const createEarth = useCallback((scene: THREE.Scene, camera: THREE.PerspectiveCamera) => {
    const earthGroup = new THREE.Group();
    earthGroup.position.y = -12;
    earthGroup.rotation.z = 0.2;

    // Core (Black)
    const coreGeo = new THREE.SphereGeometry(CONFIG.earthRadius - 0.05, 64, 64);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const core = new THREE.Mesh(coreGeo, coreMat);
    earthGroup.add(core);

    // Continental outline
    const textureLoader = new THREE.TextureLoader();
    const earthTexture = textureLoader.load(
      'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/planets/earth_specular_2048.jpg'
    );

    const outlineMaterial = new THREE.ShaderMaterial({
      uniforms: {
        map: { value: earthTexture },
        color: { value: new THREE.Color(CONFIG.colors.earthContinents) },
        uTime: { value: 0 },
        opacity: { value: 0.7 },
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vUv = uv;
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D map;
        uniform vec3 color;
        uniform float uTime;
        uniform float opacity;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vViewPosition;

        void main() {
          vec2 offset = vec2(0.0006, 0.0006);
          float center = texture2D(map, vUv).r;
          float top = texture2D(map, vUv + vec2(0.0, offset.y)).r;
          float right = texture2D(map, vUv + vec2(offset.x, 0.0)).r;
          float diff = abs(center - top) + abs(center - right);
          float edge = smoothstep(0.02, 0.15, diff);
          float scan = smoothstep(0.4, 0.6, sin(vUv.y * 12.0 - uTime * 0.4));
          float scanBrightness = 1.0 + scan * 0.5;
          vec3 normal = normalize(vNormal);
          vec3 viewDir = normalize(vViewPosition);
          float fresnel = pow(1.0 - dot(normal, viewDir), 3.0);
          float finalAlpha = (edge + center * 0.05) * opacity * scanBrightness;
          finalAlpha += fresnel * 0.1;
          if (finalAlpha < 0.01) discard;
          vec3 finalColor = color;
          finalColor += vec3(1.0) * scan * edge;
          finalColor += vec3(0.5) * fresnel;
          gl_FragColor = vec4(finalColor, finalAlpha);
        }
      `,
      transparent: true,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const continentGeo = new THREE.SphereGeometry(CONFIG.earthRadius - 0.02, 128, 128);
    const continentMesh = new THREE.Mesh(continentGeo, outlineMaterial);
    continentMesh.name = 'earthContinents';
    earthGroup.add(continentMesh);

    // Atmosphere - soft glow around the globe
    const atmosGeo = new THREE.SphereGeometry(CONFIG.earthRadius + 2.0, 64, 64);
    const atmosMat = new THREE.ShaderMaterial({
      uniforms: {
        viewVector: { value: camera.position },
        color: { value: new THREE.Color(CONFIG.colors.atmosphere) },
      },
      vertexShader: `
        uniform vec3 viewVector;
        varying float intensity;
        void main() {
          vec3 vNormal = normalize(normalMatrix * normal);
          vec3 vNormel = normalize(normalMatrix * viewVector);
          // Clamp to avoid negative values causing hard edges
          float rim = max(0.0, 0.6 - dot(vNormal, vNormel));
          intensity = pow(rim, 3.0); // Reduced power for softer falloff
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 color;
        varying float intensity;
        void main() {
          // Smooth fade to prevent hard edges
          if (intensity < 0.001) discard;
          gl_FragColor = vec4(color, intensity * 0.12);
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });

    const atmosphere = new THREE.Mesh(atmosGeo, atmosMat);
    earthGroup.add(atmosphere);

    scene.add(earthGroup);
    return earthGroup;
  }, []);

  // Create organic ripple effect for search (water-like, no hard borders)
  const createRippleEffect = useCallback((earthGroup: THREE.Group) => {
    // Single sphere with organic ripple shader
    const rippleGeo = new THREE.SphereGeometry(CONFIG.earthRadius + 0.3, 128, 128);

    const rippleMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uActive: { value: 0.0 },
        // Subtle, desaturated color matching globe aesthetic
        uColor: { value: new THREE.Color(0x8ab4c4) }, // Muted steel blue
      },
      vertexShader: `
        uniform float uTime;
        uniform float uProgress;
        uniform float uActive;
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying float vNoise;

        // Simplex noise functions for organic movement
        vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
        vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

        float snoise(vec3 v) {
          const vec2 C = vec2(1.0/6.0, 1.0/3.0);
          const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

          vec3 i  = floor(v + dot(v, C.yyy));
          vec3 x0 = v - i + dot(i, C.xxx);

          vec3 g = step(x0.yzx, x0.xyz);
          vec3 l = 1.0 - g;
          vec3 i1 = min(g.xyz, l.zxy);
          vec3 i2 = max(g.xyz, l.zxy);

          vec3 x1 = x0 - i1 + C.xxx;
          vec3 x2 = x0 - i2 + C.yyy;
          vec3 x3 = x0 - D.yyy;

          i = mod289(i);
          vec4 p = permute(permute(permute(
                    i.z + vec4(0.0, i1.z, i2.z, 1.0))
                  + i.y + vec4(0.0, i1.y, i2.y, 1.0))
                  + i.x + vec4(0.0, i1.x, i2.x, 1.0));

          float n_ = 0.142857142857;
          vec3 ns = n_ * D.wyz - D.xzx;

          vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

          vec4 x_ = floor(j * ns.z);
          vec4 y_ = floor(j - 7.0 * x_);

          vec4 x = x_ *ns.x + ns.yyyy;
          vec4 y = y_ *ns.x + ns.yyyy;
          vec4 h = 1.0 - abs(x) - abs(y);

          vec4 b0 = vec4(x.xy, y.xy);
          vec4 b1 = vec4(x.zw, y.zw);

          vec4 s0 = floor(b0)*2.0 + 1.0;
          vec4 s1 = floor(b1)*2.0 + 1.0;
          vec4 sh = -step(h, vec4(0.0));

          vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
          vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;

          vec3 p0 = vec3(a0.xy, h.x);
          vec3 p1 = vec3(a0.zw, h.y);
          vec3 p2 = vec3(a1.xy, h.z);
          vec3 p3 = vec3(a1.zw, h.w);

          vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
          p0 *= norm.x;
          p1 *= norm.y;
          p2 *= norm.z;
          p3 *= norm.w;

          vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
          m = m * m;
          return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
        }

        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;

          // Create organic noise-based displacement
          float noise = snoise(position * 0.5 + uTime * 0.3);
          vNoise = noise;

          // Ripple wave displacement - organic, not perfect circles
          float wave = sin(length(position) * 2.0 - uProgress * 15.0 + noise * 2.0);
          wave *= (1.0 - uProgress) * uActive;

          vec3 displaced = position + normal * wave * 0.15;

          gl_Position = projectionMatrix * modelViewMatrix * vec4(displaced, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uProgress;
        uniform float uActive;
        uniform vec3 uColor;
        varying vec3 vNormal;
        varying vec3 vPosition;
        varying float vNoise;

        void main() {
          // Fresnel effect for edge glow
          vec3 viewDir = normalize(cameraPosition - vPosition);
          float fresnel = pow(1.0 - abs(dot(viewDir, vNormal)), 3.0);

          // Organic ripple pattern
          float ripple = sin(length(vPosition) * 3.0 - uProgress * 20.0 + vNoise * 3.0);
          ripple = smoothstep(-0.5, 0.5, ripple);

          // Multiple wave layers for organic feel
          float wave2 = sin(length(vPosition) * 5.0 - uProgress * 25.0 + vNoise * 2.0);
          wave2 = smoothstep(-0.3, 0.3, wave2) * 0.5;

          float combinedWave = ripple + wave2;

          // Fade based on progress and fresnel - slower fade for longer visibility
          float fade = (1.0 - uProgress * 0.7) * (1.0 - uProgress * 0.5);
          float alpha = combinedWave * fresnel * fade * uActive * 0.8;

          // Soft color with slight variation
          vec3 finalColor = uColor + vNoise * 0.1;

          if (alpha < 0.01) discard;
          gl_FragColor = vec4(finalColor, alpha);
        }
      `,
      transparent: true,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const rippleMesh = new THREE.Mesh(rippleGeo, rippleMat);
    rippleMesh.visible = false;
    rippleMesh.name = 'organicRipple';
    earthGroup.add(rippleMesh);

    return rippleMesh;
  }, []);

  // Create beacon markers on the globe
  const createBeaconMarkers = useCallback(
    (earthGroup: THREE.Group, beaconsData: BeaconPublic[], newId: string | null) => {
      const beaconsGroup = new THREE.Group();
      beaconsGroup.name = 'beaconsGroup';


      beaconsData.forEach((beacon) => {
        if (!beacon.location_lat || !beacon.location_lng) return;

        const beaconGroup = new THREE.Group();
        beaconGroup.name = `beacon-${beacon.id}`;

        // Convert lat/lng to 3D position (same formula as user nodes)
        const lat = beacon.location_lat;
        const lng = beacon.location_lng;
        const phi = ((90 - lat) * Math.PI) / 180;
        const theta = ((lng + 180) * Math.PI) / 180; // Fixed: add 180 to match globe texture
        const r = CONFIG.earthRadius + 0.2; // Slightly above surface

        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.cos(phi);
        const z = r * Math.sin(phi) * Math.sin(theta);

        beaconGroup.position.set(x, y, z);


        const color = BEACON_COLORS[beacon.type];
        const isNew = beacon.id === newId;

        // Brighter color for better visibility
        const brighterColor = new THREE.Color(color.hex).multiplyScalar(1.5);

        // Core glow sprite - larger and much brighter
        const coreTexture = createGlowTexture(128, color.r * 1.3, color.g * 1.3, color.b * 1.3);
        const coreMaterial = new THREE.SpriteMaterial({
          map: coreTexture,
          color: brighterColor,
          transparent: true,
          opacity: 1.0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const coreSprite = new THREE.Sprite(coreMaterial);
        coreSprite.scale.set(1.5, 1.5, 1); // Even larger core
        beaconGroup.add(coreSprite);

        // Outer pulse ring (for animation) - brighter
        const pulseTexture = createGlowTexture(128, color.r * 1.2, color.g * 1.2, color.b * 1.2);
        const pulseMaterial = new THREE.SpriteMaterial({
          map: pulseTexture,
          color: brighterColor,
          transparent: true,
          opacity: 0.7,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const pulseSprite = new THREE.Sprite(pulseMaterial);
        pulseSprite.scale.set(2.0, 2.0, 1); // Larger pulse
        pulseSprite.name = 'pulse';
        beaconGroup.add(pulseSprite);

        // Vertical beam (light pillar rising from beacon) - brighter and taller
        const beamGeo = new THREE.CylinderGeometry(0.04, 0.12, 3.5, 8);
        const beamMat = new THREE.MeshBasicMaterial({
          color: brighterColor,
          transparent: true,
          opacity: 0.6,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const beam = new THREE.Mesh(beamGeo, beamMat);
        // Orient beam to point outward from globe center
        const normal = new THREE.Vector3(x, y, z).normalize();
        beam.position.copy(normal.clone().multiplyScalar(1.8)); // Position along normal
        beam.lookAt(new THREE.Vector3(x * 2, y * 2, z * 2)); // Point outward
        beam.rotateX(Math.PI / 2); // Align cylinder
        beam.name = 'beam';
        beaconGroup.add(beam);

        // Store beacon data
        const userData: BeaconUserData = {
          id: beacon.id,
          baseScale: 1.5, // Match the larger core
          phase: Math.random() * Math.PI * 2,
          beacon,
          isNew,
          createdAt: isNew ? Date.now() : 0,
        };
        beaconGroup.userData = userData;

        beaconsGroup.add(beaconGroup);
      });

      earthGroup.add(beaconsGroup);
      return beaconsGroup;
    },
    [createGlowTexture]
  );

  // Create nodes and connections
  const createNodesAndConnections = useCallback(
    (earthGroup: THREE.Group, usersData: UserPublic[]) => {
      const nodesGroup = new THREE.Group();
      const positions: THREE.Vector3[] = [];

      const map = createGlowTexture(128, 255, 255, 255);
      const material = new THREE.SpriteMaterial({
        map: map,
        color: CONFIG.colors.nodeBase,
        transparent: true,
        opacity: 1.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      // Use real users if available, otherwise generate random nodes
      // IMPORTANT: When we have real users, only show those users (not random nodes)
      const hasRealUsers = usersData.length > 0;
      const nodeCount = hasRealUsers ? usersData.length : CONFIG.nodeCount;

      // Debug: Log all users being rendered
      console.log('[Globe] Rendering nodes for', nodeCount, 'users, hasRealUsers:', hasRealUsers);
      console.log('[Globe] Users data:', usersData.map(u => ({
        call_sign: u.call_sign,
        city: u.location_city,
        lat: u.location_lat,
        lng: u.location_lng
      })));

      for (let i = 0; i < nodeCount; i++) {
        let x: number, y: number, z: number;

        // Check for valid coordinates (use typeof to handle 0 values correctly)
        const hasValidCoords = hasRealUsers && usersData[i] &&
          typeof usersData[i].location_lat === 'number' &&
          typeof usersData[i].location_lng === 'number';

        if (hasValidCoords) {
          // Convert lat/lng to 3D position on sphere
          const lat = usersData[i].location_lat;
          const lng = usersData[i].location_lng;

          // phi = polar angle from Y-axis (north pole)
          // theta = azimuthal angle (longitude) - use lng + 180, NOT 90 - lng
          const phi = ((90 - lat) * Math.PI) / 180;
          const theta = ((lng + 180) * Math.PI) / 180;  // FIXED: was 90 - lng
          const r = CONFIG.earthRadius + 0.1;

          // Spherical to Cartesian (Y-up coordinate system)
          const sinPhi = Math.sin(phi);
          x = r * sinPhi * Math.cos(theta);
          y = r * Math.cos(phi);
          z = r * sinPhi * Math.sin(theta);

          // Debug: Log each user's position
          console.log(`[Globe] User ${i}: ${usersData[i].call_sign} @ ${usersData[i].location_city}`);
          console.log(`  Lat/Lng: ${lat}, ${lng} → phi: ${(90-lat).toFixed(1)}°, theta: ${(lng+180).toFixed(1)}°`);
          console.log(`  3D Position: x=${x.toFixed(2)}, y=${y.toFixed(2)}, z=${z.toFixed(2)}`);
        } else if (!hasRealUsers) {
          // Random distribution - only when no real users exist
          const phi = Math.acos(-1 + (2 * i) / nodeCount);
          const theta = Math.sqrt(nodeCount * Math.PI) * phi;
          const r = CONFIG.earthRadius + 0.1;

          const jitterPhi = phi + (Math.random() - 0.5) * 0.8;
          const jitterTheta = theta + (Math.random() - 0.5) * 0.8;

          x = r * Math.sin(jitterPhi) * Math.cos(jitterTheta);
          y = r * Math.sin(jitterPhi) * Math.sin(jitterTheta);
          z = r * Math.cos(jitterPhi);
        } else {
          // Skip this user if they don't have valid coordinates
          console.log(`[Globe] User ${i}: skipped - no valid coordinates`);
          continue;
        }

        const vec = new THREE.Vector3(x, y, z);
        positions.push(vec);

        const sprite = new THREE.Sprite(material.clone());
        sprite.position.copy(vec);
        const scale = 0.28 + Math.random() * 0.25;
        sprite.scale.set(scale, scale, 1);

        const userData: NodeUserData = {
          id: i,
          baseScale: scale,
          phase: Math.random() * Math.PI * 2,
          user: usersData[i],
        };
        sprite.userData = userData;

        nodesGroup.add(sprite);
      }

      // Create connection lines
      const lineGeo = new THREE.BufferGeometry();
      const linePos: number[] = [];

      for (let i = 0; i < positions.length; i++) {
        for (let j = i + 1; j < positions.length; j++) {
          const dist = positions[i].distanceTo(positions[j]);
          if (dist < CONFIG.connectionDistance) {
            linePos.push(positions[i].x, positions[i].y, positions[i].z);
            linePos.push(positions[j].x, positions[j].y, positions[j].z);
          }
        }
      }

      lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3));
      const lineMat = new THREE.LineBasicMaterial({
        color: CONFIG.colors.lineColor,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const linesMesh = new THREE.LineSegments(lineGeo, lineMat);
      nodesGroup.add(linesMesh);

      earthGroup.add(nodesGroup);
      return { nodesGroup, linesMesh };
    },
    [createGlowTexture]
  );

  // Initialize scene - only runs once on mount
  useEffect(() => {
    if (!containerRef.current) return;

    // Prevent re-initialization if already set up
    if (sceneRef.current) return;

    const container = containerRef.current;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(CONFIG.colors.bg);
    // Reduced fog density to allow stars to be visible (was 0.02)
    scene.fog = new THREE.FogExp2(CONFIG.colors.bg, 0.003);

    // Camera
    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 4, 38);

    // Renderer - with WebGL context error handling
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (e) {
      console.error('Failed to create WebGL context:', e);
      return;
    }
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ReinhardToneMapping;
    container.appendChild(renderer.domElement);

    // Post Processing
    const renderScene = new RenderPass(scene, camera);
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      1.5,
      0.4,
      0.85
    );
    bloomPass.threshold = 0.3;
    bloomPass.strength = 0.4;
    bloomPass.radius = 0.5;

    const composer = new EffectComposer(renderer);
    composer.addPass(renderScene);
    composer.addPass(bloomPass);

    // Controls - target the globe center (which is at y = -12)
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, -12, 0); // Match earthGroup.position.y
    controls.enableDamping = true;
    controls.dampingFactor = 0.03;
    controls.enablePan = false;
    controls.minDistance = 25;
    controls.maxDistance = 50;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.2;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x444444, 1.5);
    scene.add(ambientLight);
    const sunLight = new THREE.DirectionalLight(0xffffff, 1.0);
    sunLight.position.set(30, 20, 30);
    scene.add(sunLight);

    // Create objects
    const starsGroup = createStars(scene);
    const earthGroup = createEarth(scene, camera);
    const { nodesGroup, linesMesh } = createNodesAndConnections(earthGroup, users);
    const rippleMesh = createRippleEffect(earthGroup);
    const beaconsGroup = createBeaconMarkers(earthGroup, beacons, newBeaconId);

    // Interaction
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    // Store refs
    sceneRef.current = {
      scene,
      camera,
      renderer,
      controls,
      composer,
      bloomPass,
      earthGroup,
      nodesGroup,
      beaconsGroup,
      starsGroup,
      linesMesh,
      rippleMesh,
      rippleStartTime: 0,
      raycaster,
      mouse,
      intersectedNode: null,
      intersectedBeacon: null,
      animationId: 0,
      targetEarthX: 0,
      currentBloomStrength: 0.4,
      targetRotationY: null,
    };

    // Event handlers
    const onMouseMove = (event: MouseEvent) => {
      if (sceneRef.current) {
        sceneRef.current.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        sceneRef.current.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
      }
    };

    const onWindowResize = () => {
      if (sceneRef.current) {
        const { camera, renderer, composer } = sceneRef.current;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        composer.setSize(window.innerWidth, window.innerHeight);
      }
    };

    const onClick = () => {
      if (sceneRef.current && sceneRef.current.intersectedBeacon && onBeaconClickRef.current) {
        const userData = sceneRef.current.intersectedBeacon.userData as BeaconUserData;
        if (userData.beacon) {
          onBeaconClickRef.current(userData.beacon);
        }
      }
    };

    window.addEventListener('resize', onWindowResize);
    document.addEventListener('mousemove', onMouseMove);
    renderer.domElement.addEventListener('click', onClick);

    // Animation loop
    const animate = () => {
      if (!sceneRef.current) return;

      const {
        controls,
        composer,
        bloomPass,
        earthGroup,
        nodesGroup,
        beaconsGroup,
        starsGroup,
        raycaster,
        mouse,
        camera,
      } = sceneRef.current;

      sceneRef.current.animationId = requestAnimationFrame(animate);
      const time = Date.now() * 0.001;

      controls.update();

      // Smooth Earth Position Transition (Parallax effect)
      const targetX = sceneRef.current.targetEarthX;
      earthGroup.position.x = THREE.MathUtils.lerp(earthGroup.position.x, targetX, 0.05);

      // Auto-rotate to beacon location
      const targetRotY = sceneRef.current.targetRotationY;
      if (targetRotY !== null) {
        // Smoothly rotate earth to show the beacon
        const currentY = earthGroup.rotation.y;
        const diff = targetRotY - currentY;
        // Normalize angle difference to [-PI, PI]
        const normalizedDiff = ((diff + Math.PI) % (Math.PI * 2)) - Math.PI;
        earthGroup.rotation.y += normalizedDiff * 0.03; // Smooth rotation

        // Clear target when close enough
        if (Math.abs(normalizedDiff) < 0.01) {
          sceneRef.current.targetRotationY = null;
        }
      }

      // Dynamic Bloom Strength (smooth transition)
      const targetBloom = sceneRef.current.currentBloomStrength;
      bloomPass.strength = THREE.MathUtils.lerp(bloomPass.strength, targetBloom, 0.1);

      // Animate organic ripple effect
      const { rippleMesh, rippleStartTime } = sceneRef.current;
      if (rippleStartTime > 0 && rippleMesh) {
        const elapsed = time - rippleStartTime;
        const duration = 6.0; // Total ripple duration in seconds - longer for more prominent effect

        if (elapsed < duration) {
          rippleMesh.visible = true;
          const progress = elapsed / duration;

          // Update shader uniforms
          const mat = rippleMesh.material as THREE.ShaderMaterial;
          mat.uniforms.uProgress.value = progress;
          mat.uniforms.uTime.value = time;
          mat.uniforms.uActive.value = 1.0;
        } else {
          // Reset after animation completes
          rippleMesh.visible = false;
          const mat = rippleMesh.material as THREE.ShaderMaterial;
          mat.uniforms.uActive.value = 0.0;
          mat.uniforms.uProgress.value = 0;
          sceneRef.current.rippleStartTime = 0;
        }
      }

      // Update earth shader
      const continents = earthGroup.getObjectByName('earthContinents') as THREE.Mesh | undefined;
      if (continents && (continents.material as THREE.ShaderMaterial).uniforms) {
        (continents.material as THREE.ShaderMaterial).uniforms.uTime.value = time;
      }

      // Rotate stars and update twinkling
      starsGroup.rotation.y = time * 0.003;

      // Update star shader uniforms for twinkling effect
      starsGroup.children.forEach((child) => {
        if ((child as THREE.Points).isPoints) {
          const points = child as THREE.Points;
          const mat = points.material as THREE.ShaderMaterial;
          if (mat.uniforms && mat.uniforms.uTime) {
            mat.uniforms.uTime.value = time;
          }
        }
      });

      // Animate nodes - search results are displayed as separate nodes now
      // When isSearchActive, these ARE the search results (displayUsers filtered)
      const searchActive = isSearchActiveRef.current;
      nodesGroup.children.forEach((child) => {
        if ((child as THREE.Sprite).isSprite) {
          const sprite = child as THREE.Sprite;
          const userData = sprite.userData as NodeUserData;
          const pulse = Math.sin(time * 2.0 + userData.phase);

          if (searchActive && userData.user) {
            // Search results: subtle pulsing with muted color
            const twinkle = 1.0 + pulse * 0.3;
            sprite.scale.setScalar(userData.baseScale * twinkle * 1.3);
            sprite.material.opacity = 0.7 + pulse * 0.25;
            // Muted steel blue to match the ripple effect
            sprite.material.color.setHex(0x8ab4c4);
          } else {
            // Normal mode: subtle animation
            const twinkle = pulse > 0.8 ? 1.3 : 1.0;
            sprite.scale.setScalar(userData.baseScale * twinkle);
            sprite.material.opacity = 0.6 + pulse * 0.4;
            sprite.material.color.setHex(CONFIG.colors.nodeBase);
          }
        }
      });

      // Animate beacon markers
      beaconsGroup.children.forEach((beaconGroup) => {
        const userData = beaconGroup.userData as BeaconUserData;
        if (!userData.beacon) return;

        const pulse = Math.sin(time * 1.5 + userData.phase);
        const slowPulse = Math.sin(time * 0.8 + userData.phase);

        // Airdrop animation for new beacons
        if (userData.isNew && userData.createdAt > 0) {
          const elapsed = (Date.now() - userData.createdAt) / 1000;
          const airdropDuration = 2.0;

          if (elapsed < airdropDuration) {
            // Scale up from 0 with bounce
            const progress = elapsed / airdropDuration;
            const bounce = Math.sin(progress * Math.PI * 2) * (1 - progress) * 0.3;
            const scale = Math.min(1, progress * 1.5) + bounce;
            beaconGroup.scale.setScalar(scale);

            // Fade in
            beaconGroup.children.forEach((child) => {
              if ((child as THREE.Sprite).isSprite) {
                (child as THREE.Sprite).material.opacity = Math.min(0.9, progress * 1.5);
              } else if ((child as THREE.Mesh).isMesh) {
                ((child as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = Math.min(0.25, progress * 0.4);
              }
            });
          } else {
            // Animation complete
            userData.isNew = false;
            beaconGroup.scale.setScalar(1);
          }
        } else {
          // Normal beacon animation
          // Core glow pulsing - brighter and more visible
          const coreSprite = beaconGroup.children[0] as THREE.Sprite;
          if (coreSprite && coreSprite.isSprite) {
            const coreScale = userData.baseScale * (1 + pulse * 0.2);
            coreSprite.scale.set(coreScale, coreScale, 1);
            coreSprite.material.opacity = 0.85 + pulse * 0.15;
          }

          // Outer pulse ring expanding
          const pulseSprite = beaconGroup.getObjectByName('pulse') as THREE.Sprite | undefined;
          if (pulseSprite) {
            const pulseScale = userData.baseScale * (1.3 + slowPulse * 0.5);
            pulseSprite.scale.set(pulseScale, pulseScale, 1);
            pulseSprite.material.opacity = 0.4 * (1 - (slowPulse + 1) / 2);
          }

          // Beam subtle flicker
          const beam = beaconGroup.getObjectByName('beam') as THREE.Mesh | undefined;
          if (beam) {
            (beam.material as THREE.MeshBasicMaterial).opacity = 0.3 + pulse * 0.15;
          }
        }
      });

      // Check intersection with nodes
      raycaster.setFromCamera(mouse, camera);
      const nodeIntersects = raycaster.intersectObjects(nodesGroup.children);

      if (nodeIntersects.length > 0 && (nodeIntersects[0].object as THREE.Sprite).isSprite) {
        const newIntersected = nodeIntersects[0].object as THREE.Sprite;
        if (sceneRef.current.intersectedNode !== newIntersected) {
          // Reset previous
          if (sceneRef.current.intersectedNode) {
            sceneRef.current.intersectedNode.material.color.setHex(CONFIG.colors.nodeBase);
            const prevData = sceneRef.current.intersectedNode.userData as NodeUserData;
            sceneRef.current.intersectedNode.scale.setScalar(prevData.baseScale);
          }
          // Set new
          sceneRef.current.intersectedNode = newIntersected;
          newIntersected.material.color.setHex(CONFIG.colors.nodeActive);
          const newData = newIntersected.userData as NodeUserData;
          newIntersected.scale.setScalar(newData.baseScale * 2.0);

          if (onNodeHoverRef.current && newData.user) {
            onNodeHoverRef.current(newData.user);
          }
        }
      } else {
        if (sceneRef.current.intersectedNode) {
          sceneRef.current.intersectedNode.material.color.setHex(CONFIG.colors.nodeBase);
          const prevData = sceneRef.current.intersectedNode.userData as NodeUserData;
          sceneRef.current.intersectedNode.scale.setScalar(prevData.baseScale);
          sceneRef.current.intersectedNode = null;
          if (onNodeHoverRef.current) {
            onNodeHoverRef.current(null);
          }
        }
      }

      // Check intersection with beacons (recursive to catch children)
      const beaconIntersects = raycaster.intersectObjects(beaconsGroup.children, true);
      if (beaconIntersects.length > 0) {
        // Find the parent beacon group
        let beaconGroup = beaconIntersects[0].object as THREE.Object3D;
        while (beaconGroup.parent && beaconGroup.parent !== beaconsGroup) {
          beaconGroup = beaconGroup.parent;
        }

        if (beaconGroup && beaconGroup.userData && (beaconGroup.userData as BeaconUserData).beacon) {
          if (sceneRef.current.intersectedBeacon !== beaconGroup) {
            // Reset previous beacon
            if (sceneRef.current.intersectedBeacon) {
              sceneRef.current.intersectedBeacon.scale.setScalar(1);
            }
            // Set new beacon (highlight by scaling up)
            sceneRef.current.intersectedBeacon = beaconGroup as THREE.Group;
            beaconGroup.scale.setScalar(1.4);

            if (onBeaconHoverRef.current) {
              onBeaconHoverRef.current((beaconGroup.userData as BeaconUserData).beacon);
            }
          }
        }
      } else {
        if (sceneRef.current.intersectedBeacon) {
          sceneRef.current.intersectedBeacon.scale.setScalar(1);
          sceneRef.current.intersectedBeacon = null;
          if (onBeaconHoverRef.current) {
            onBeaconHoverRef.current(null);
          }
        }
      }

      composer.render();
    };

    animate();

    // Cleanup
    return () => {
      if (sceneRef.current) {
        cancelAnimationFrame(sceneRef.current.animationId);
        sceneRef.current.renderer.domElement.removeEventListener('click', onClick);
        sceneRef.current.renderer.dispose();
        sceneRef.current.composer.dispose();
        container.removeChild(sceneRef.current.renderer.domElement);
      }
      window.removeEventListener('resize', onWindowResize);
      document.removeEventListener('mousemove', onMouseMove);
      sceneRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount - updates handled by separate effects

  // Update earth position when earthOffsetX prop changes
  // ALSO update OrbitControls target to match so rotation stays centered
  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.targetEarthX = earthOffsetX;
      // Update controls target to match earth position for proper rotation
      sceneRef.current.controls.target.set(earthOffsetX, -12, 0);
    }
  }, [earthOffsetX]);

  // Update bloom strength when bloomStrength prop changes
  useEffect(() => {
    if (sceneRef.current && bloomStrength !== undefined) {
      sceneRef.current.currentBloomStrength = bloomStrength;
    }
  }, [bloomStrength]);

  // Trigger ripple effect when searchRipple changes to true
  useEffect(() => {
    if (sceneRef.current && searchRipple) {
      // Start the ripple animation
      sceneRef.current.rippleStartTime = Date.now() * 0.001;
      // Also add a subtle bloom pulse
      sceneRef.current.currentBloomStrength = 0.7;
      setTimeout(() => {
        if (sceneRef.current) {
          sceneRef.current.currentBloomStrength = 0.4;
        }
      }, 1500);
    }
  }, [searchRipple]);

  // Update nodes when users change (search results)
  useEffect(() => {
    console.log('[Globe] Users prop changed, updating nodes. User count:', users.length);
    if (!sceneRef.current) {
      console.log('[Globe] ERROR: sceneRef.current is null, cannot update nodes');
      return;
    }

    const { earthGroup, nodesGroup } = sceneRef.current;

    // Remove old nodes group (includes linesMesh as child)
    if (nodesGroup) {
      earthGroup.remove(nodesGroup);
      nodesGroup.traverse((obj) => {
        if ((obj as THREE.Sprite).isSprite) {
          const sprite = obj as THREE.Sprite;
          if (sprite.material.map) sprite.material.map.dispose();
          sprite.material.dispose();
        } else if ((obj as THREE.LineSegments).isLineSegments) {
          const lines = obj as THREE.LineSegments;
          lines.geometry.dispose();
          (lines.material as THREE.Material).dispose();
        }
      });
    }

    // Create new nodes group with updated users
    console.log('[Globe] Creating new nodes for users:', users.map(u => u.call_sign));
    const { nodesGroup: newNodesGroup, linesMesh: newLinesMesh } = createNodesAndConnections(earthGroup, users);
    console.log('[Globe] New nodesGroup created with', newNodesGroup.children.length, 'children');
    console.log('[Globe] earthGroup now has', earthGroup.children.length, 'children');
    console.log('[Globe] earthGroup children:', earthGroup.children.map(c => c.name || c.type));
    sceneRef.current.nodesGroup = newNodesGroup;
    sceneRef.current.linesMesh = newLinesMesh;
  }, [users, createNodesAndConnections]);

  // Update beacons when they change (without re-creating the whole scene)
  useEffect(() => {
    if (!sceneRef.current) return;

    const { earthGroup, beaconsGroup } = sceneRef.current;

    // Remove old beacons group
    if (beaconsGroup) {
      earthGroup.remove(beaconsGroup);
      // Dispose of old beacon materials
      beaconsGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          if (mesh.geometry) mesh.geometry.dispose();
          if (mesh.material) {
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach(m => m.dispose());
            } else {
              mesh.material.dispose();
            }
          }
        }
        if ((obj as THREE.Sprite).isSprite) {
          const sprite = obj as THREE.Sprite;
          if (sprite.material.map) sprite.material.map.dispose();
          sprite.material.dispose();
        }
      });
    }

    // Create new beacons group
    const newBeaconsGroup = createBeaconMarkers(earthGroup, beacons, newBeaconId);
    sceneRef.current.beaconsGroup = newBeaconsGroup;

    // Auto-rotate to show new beacon
    if (newBeaconId) {
      const newBeacon = beacons.find(b => b.id === newBeaconId);
      if (newBeacon && newBeacon.location_lng) {
        // Calculate target rotation to face the beacon
        // The formula: we need to rotate the earth so the beacon's longitude faces the camera
        // Camera is at z=38, so longitude 0 faces camera when rotation.y = 0
        // To show longitude L, we rotate by: -L * PI/180 (convert to radians, negative because we rotate earth)
        const targetRotY = -((newBeacon.location_lng + 180) * Math.PI) / 180 + Math.PI;
        sceneRef.current.targetRotationY = targetRotY;
      }
    }
  }, [beacons, newBeaconId, createBeaconMarkers]);

  return <div ref={containerRef} className="absolute top-0 left-0 w-full h-full z-0 cursor-move" />;
}

export default Globe;
