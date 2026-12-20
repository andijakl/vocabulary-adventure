import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type {
  ActiveMonster,
  MarketStallDef,
  MarketStallId,
  MonsterSpeciesId,
  ShopItemDef,
  VocabSpotDef,
  WorldEnvId,
} from './types';
import { MARKET_STALLS, MONSTER_SPECIES, SHOP_ITEMS, VOCAB_SPOTS } from './vocabData';
import { warmupShaders } from './shaderWarmup';
import { ModelPreviewRenderer } from './previewRenderer';

interface StallRuntime {
  def: MarketStallDef;
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  beaconOrb: THREE.Mesh;
  orbMat: THREE.MeshStandardMaterial;
  interactWorldPos: THREE.Vector3;
  highlightAlpha: number;
  previewMonsters: THREE.Object3D[];
}

interface SpotRuntime {
  def: VocabSpotDef;
  furnitureGroup: THREE.Object3D;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  beaconOrb: THREE.Mesh;
  orbMat: THREE.MeshStandardMaterial;
  highlightAlpha: number;
  monsterAnchor: THREE.Group;
  activeMonsterMesh: THREE.Object3D | null;
  activeSpecies: MonsterSpeciesId | null;
  upgraded: boolean;
  crownGroup: THREE.Group | null;
  revealedByLight: boolean;
  deliveredPresentMesh: THREE.Object3D | null;
  presentDelivered: boolean;
  happyAnimTimer: number;
}

interface FlyingPresent {
  mesh: THREE.Object3D;
  spotId: string;
  start: THREE.Vector3;
  end: THREE.Vector3;
  arcHeight: number;
  life: number;
  duration: number;
  sparkleAccum: number;
}

type ParticleKind = 'crystal' | 'star' | 'dust' | 'swirl';

interface BurstParticle {
  obj: THREE.Object3D;
  kind: ParticleKind;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  baseScale: number;
  twinklePhase: number;
  twinkleSpeed: number;
  gravity: number;
  drag: number;
  // Optional vortex orbit parameters for swirling sparkles
  orbitCenter?: THREE.Vector3;
  orbitRadius?: number;
  orbitAngle?: number;
  orbitSpeed?: number;
}

interface ExpandingRing {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  active: boolean;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
  riseSpeed: number;
  spinSpeed: number;
}

interface FlashHalo {
  sprite: THREE.Sprite;
  mat: THREE.SpriteMaterial;
  active: boolean;
  life: number;
  maxLife: number;
  startScale: number;
  endScale: number;
}

interface SpellBolt {
  sprite: THREE.Sprite;
  start: THREE.Vector3;
  end: THREE.Vector3;
  arcHeight: number;
  life: number;
  duration: number;
  trailAccum: number;
}

interface BanishingMonster {
  mesh: THREE.Object3D;
  origin: THREE.Vector3;
  baseScale: THREE.Vector3;
  elapsed: number;
  delay: number;
  duration: number;
  impactTriggered: boolean;
  finaleTriggered: boolean;
  sparkleAccum: number;
}

export class GameWorld {
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  public readonly renderer: THREE.WebGLRenderer;

  public currentEnv: WorldEnvId = 'home';
  private homeEnvGroup = new THREE.Group();
  private schoolEnvGroup = new THREE.Group();
  private castleEnvGroup = new THREE.Group();
  private marketEnvGroup = new THREE.Group();
  private christmasEnvGroup = new THREE.Group();

  private skyMat!: THREE.ShaderMaterial;
  private hemiLight!: THREE.HemisphereLight;
  private sunLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;

  // Witch's Level 2 Nighttime School flashlight (always in scene, intensity modulated to avoid shader recompiles)
  private flashlightGroup = new THREE.Group();
  private flashlightSpotLight!: THREE.SpotLight;
  private flashlightTarget = new THREE.Object3D();
  private flashlightNozzle = new THREE.Object3D();

  // Christmas Party snowfall, fireplace hearth glow, & flying presents
  private snowPoints: THREE.Points | null = null;
  private snowSpeeds: Float32Array | null = null;
  private xmasHearthLight!: THREE.PointLight;
  private xmasTreeMesh: THREE.Object3D | null = null;
  private flyingPresents: FlyingPresent[] = [];

  public witchRoot = new THREE.Group();
  private witchModel: THREE.Object3D | null = null;
  private wandArmPivot: THREE.Object3D | null = null;
  private wandTipNode: THREE.Object3D | null = null;
  private hatPivot: THREE.Object3D | null = null;
  private witchFacingAngle = 0;
  private castAnimTimer = 0;
  private readonly castAnimDuration = 1.25;
  private castWandSparkleAccum = 0;
  private walkAnimTime = 0;

  private floorPlane: THREE.Mesh | null = null;
  private furnitureTemplates = new Map<string, THREE.Object3D>();
  private monsterTemplates = new Map<MonsterSpeciesId, THREE.Object3D>();
  private previewRenderer = new ModelPreviewRenderer();
  private spots = new Map<string, SpotRuntime>();
  private marketStalls = new Map<MarketStallId, StallRuntime>();
  private highlightedStallId: MarketStallId | null = null;
  private gardenShopMeshes = new Map<string, THREE.Object3D>();
  private schoolShopMeshes = new Map<string, THREE.Object3D>();
  private castleShopMeshes = new Map<string, THREE.Object3D>();

  // Castle King & Queen NPC runtime
  private kingMesh: THREE.Object3D | null = null;
  private queenMesh: THREE.Object3D | null = null;
  private royaltyRingMesh: THREE.Mesh | null = null;
  private royaltyRingMat: THREE.MeshBasicMaterial | null = null;
  private royaltyBeaconOrb: THREE.Mesh | null = null;
  private royaltyHighlighted = false;
  private royaltyHighlightAlpha = 0;
  private readonly royaltyInteractPos = new THREE.Vector3(0, 0, -2.55);

  // Rich sparkling 3D magic VFX pools & shared assets
  private burstParticles: BurstParticle[] = [];
  private readonly maxParticles = 180;
  private burstGeo = new THREE.OctahedronGeometry(0.11, 0);
  private magicColors = [0xffe066, 0xd088ff, 0x62f2c8, 0xff77bb, 0x6ce5ff, 0xffffff];
  private crystalMaterials: THREE.MeshBasicMaterial[] = [];
  private starSpriteMaterials: THREE.SpriteMaterial[] = [];
  private glowSpriteMaterials: THREE.SpriteMaterial[] = [];
  private sparkleTex: THREE.CanvasTexture;
  private glowTex: THREE.CanvasTexture;
  private ringTex: THREE.CanvasTexture;

  private expandingRings: ExpandingRing[] = [];
  private flashHalos: FlashHalo[] = [];
  private spellBolts: SpellBolt[] = [];
  private banishingMonsters: BanishingMonster[] = [];

  private wandAuraSprite: THREE.Sprite;
  private wandAuraMat: THREE.SpriteMaterial;
  private wandGlowLight: THREE.PointLight;
  private spellBurstLight: THREE.PointLight;
  private spellBurstLightTimer = 0;
  private readonly tmpVec = new THREE.Vector3();
  private readonly tmpFlashPos = new THREE.Vector3();

  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private clickableObjects: THREE.Object3D[] = [];

  private time = 0;
  private cameraTarget = new THREE.Vector3(-1, 0.8, 0.5);
  private readonly texturesToWarm: THREE.Texture[] = [];
  private onMonsterReveal: ((spotId: string, speciesId: MonsterSpeciesId) => void) | null = null;

  public setMonsterRevealCallback(
    cb: ((spotId: string, speciesId: MonsterSpeciesId) => void) | null
  ): void {
    this.onMonsterReveal = cb;
  }

  // Playable bounds: home X [-7.3..14.1], school X [-7.7..7.7], castle X [-7.8..7.8], market X [-8.4..8.4], christmas X [-7.6..7.6]
  public readonly bounds = { minX: -7.3, maxX: 14.1, minZ: -5.6, maxZ: 5.5 };
  public readonly schoolBounds = { minX: -7.7, maxX: 7.7, minZ: -5.5, maxZ: 5.4 };
  public readonly castleBounds = { minX: -7.8, maxX: 7.8, minZ: -5.5, maxZ: 5.4 };
  public readonly marketBounds = { minX: -8.4, maxX: 8.4, minZ: -5.3, maxZ: 5.3 };
  public readonly christmasBounds = { minX: -7.6, maxX: 7.6, minZ: -5.0, maxZ: 5.2 };

  constructor(private canvas: HTMLCanvasElement) {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0xdaf0ff, 26, 62);

    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 120);
    this.camera.position.set(-1.5, 11.2, 11.5);
    this.camera.lookAt(-1.5, 0.5, 0);

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.AgXToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    // Create procedural magical sparkle/glow/ring textures once
    this.sparkleTex = this.createSparkleTexture();
    this.glowTex = this.createGlowTexture();
    this.ringTex = this.createMagicRingTexture();
    this.texturesToWarm.push(this.sparkleTex, this.glowTex, this.ringTex);

    for (let i = 0; i < this.magicColors.length; i++) {
      const c = this.magicColors[i];
      this.crystalMaterials.push(
        new THREE.MeshBasicMaterial({
          color: c,
          transparent: true,
          opacity: 0.94,
          blending: i % 2 === 0 ? THREE.NormalBlending : THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      this.starSpriteMaterials.push(
        new THREE.SpriteMaterial({
          map: this.sparkleTex,
          color: c,
          transparent: true,
          opacity: 0.94,
          blending: i % 2 === 0 ? THREE.NormalBlending : THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      this.glowSpriteMaterials.push(
        new THREE.SpriteMaterial({
          map: this.glowTex,
          color: c,
          transparent: true,
          opacity: 0.68,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
    }

    // Permanent pooled magic lights (always visible = true; modulate intensity only to avoid shader recompiles)
    this.wandGlowLight = new THREE.PointLight(0xffe066, 0, 6.5, 2);
    this.scene.add(this.wandGlowLight);

    this.spellBurstLight = new THREE.PointLight(0xd28cff, 0, 10, 2);
    this.scene.add(this.spellBurstLight);

    // Wand-tip glowing aura sprite
    this.wandAuraMat = new THREE.SpriteMaterial({
      map: this.sparkleTex,
      color: 0xffe880,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.wandAuraSprite = new THREE.Sprite(this.wandAuraMat);
    this.wandAuraSprite.visible = false;
    this.scene.add(this.wandAuraSprite);

    // Pre-allocate pools for expanding magic rings and impact flash halos
    this.initVfxPools();

    this.homeEnvGroup.name = 'HomeEnvGroup';
    this.schoolEnvGroup.name = 'SchoolEnvGroup';
    this.castleEnvGroup.name = 'CastleEnvGroup';
    this.marketEnvGroup.name = 'MarketEnvGroup';
    this.christmasEnvGroup.name = 'ChristmasEnvGroup';
    this.schoolEnvGroup.visible = false;
    this.castleEnvGroup.visible = false;
    this.marketEnvGroup.visible = false;
    this.christmasEnvGroup.visible = false;
    this.scene.add(this.homeEnvGroup);
    this.scene.add(this.schoolEnvGroup);
    this.scene.add(this.castleEnvGroup);
    this.scene.add(this.marketEnvGroup);
    this.scene.add(this.christmasEnvGroup);

    // Permanent warm hearth light (intensity modulated so shader light counts stay constant)
    this.xmasHearthLight = new THREE.PointLight(0xff9c42, 0, 14, 1.8);
    this.xmasHearthLight.position.set(0, 1.35, -4.7);
    this.scene.add(this.xmasHearthLight);

    this.setupSkyAndLights();
    this.setupEnvironmentShell();
    this.setupSchoolEnvironmentShell();
    this.setupCastleEnvironmentShell();
    this.setupMarketEnvironmentShell();
    this.setupChristmasEnvironmentShell();

    this.witchRoot.position.set(-1.2, 0, 2.2);
    this.scene.add(this.witchRoot);

    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }

  private createSparkleTexture(): THREE.CanvasTexture {
    const size = 64;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;
    const cx = size / 2;
    const cy = size / 2;

    // Soft outer halo
    const grad = ctx.createRadialGradient(cx, cy, 1, cx, cy, cx);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.22, 'rgba(255,255,255,0.85)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.22)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Crisp 4-point star rays
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    const outer = size * 0.48;
    const inner = size * 0.09;
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / 4;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();

    // Subtle diagonal secondary rays
    ctx.globalAlpha = 0.65;
    ctx.beginPath();
    const outer2 = size * 0.28;
    const inner2 = size * 0.06;
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? outer2 : inner2;
      const a = (i * Math.PI) / 4 + Math.PI / 4;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createGlowTexture(): THREE.CanvasTexture {
    const size = 64;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;
    const cx = size / 2;
    const grad = ctx.createRadialGradient(cx, cx, 0, cx, cx, cx);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.28, 'rgba(255,255,255,0.75)');
    grad.addColorStop(0.65, 'rgba(255,255,255,0.18)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private createMagicRingTexture(): THREE.CanvasTexture {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;
    const cx = size / 2;

    // Outer luminous ring band
    const grad = ctx.createRadialGradient(cx, cx, cx * 0.56, cx, cx, cx * 0.98);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.35)');
    grad.addColorStop(0.62, 'rgba(255,255,255,1)');
    grad.addColorStop(0.78, 'rgba(255,255,255,0.65)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Delicate inner dashed rune ring + sparkle nodes
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(cx, cx, cx * 0.64, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const sx = cx + Math.cos(a) * (cx * 0.8);
      const sy = cx + Math.sin(a) * (cx * 0.8);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  private initVfxPools(): void {
    const ringPlaneGeo = new THREE.PlaneGeometry(2.2, 2.2);
    ringPlaneGeo.rotateX(-Math.PI / 2);

    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.ringTex,
        color: this.magicColors[i % this.magicColors.length],
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(ringPlaneGeo, mat);
      mesh.visible = false;
      this.scene.add(mesh);
      this.expandingRings.push({
        mesh,
        mat,
        active: false,
        life: 0,
        maxLife: 0.7,
        startScale: 0.3,
        endScale: 2.6,
        riseSpeed: 0,
        spinSpeed: 2.5,
      });
    }

    for (let i = 0; i < 6; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.glowTex,
        color: 0xffe89c,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      this.scene.add(sprite);
      this.flashHalos.push({
        sprite,
        mat,
        active: false,
        life: 0,
        maxLife: 0.45,
        startScale: 0.4,
        endScale: 3.2,
      });
    }
  }

  private setupSkyAndLights(): void {
    // Storybook sky dome (uniforms swap smoothly between Daylight Home & Nighttime School)
    const skyGeo = new THREE.SphereGeometry(55, 24, 16);
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenith: { value: new THREE.Color('#6ec6ff') },
        uHorizon: { value: new THREE.Color('#fff1d6') },
        uGround: { value: new THREE.Color('#a6d99c') },
      },
      vertexShader: `
        varying vec3 vWorldDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldDir = normalize(mat3(modelMatrix) * position);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uGround;
        varying vec3 vWorldDir;
        void main() {
          float h = clamp(vWorldDir.y, -1.0, 1.0);
          vec3 col = h >= 0.0
            ? mix(uHorizon, uZenith, pow(max(h, 1e-4), 0.58))
            : mix(uHorizon, uGround, pow(max(-h, 1e-4), 0.45));
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });
    this.scene.add(new THREE.Mesh(skyGeo, this.skyMat));

    // Warm 3-point cozy storybook light rig (modulated for Nighttime School without adding/removing lights)
    this.hemiLight = new THREE.HemisphereLight(0xfff6e5, 0x8fa8d6, 1.45);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff4dd, 2.25);
    this.sunLight.position.set(9, 16, 10);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 42;
    this.sunLight.shadow.camera.left = -16;
    this.sunLight.shadow.camera.right = 18;
    this.sunLight.shadow.camera.top = 14;
    this.sunLight.shadow.camera.bottom = -14;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight(0xc2d8ff, 0.65);
    this.rimLight.position.set(-10, 8, -9);
    this.scene.add(this.rimLight);

    // Witch's flashlight SpotLight (always visible = true in scene; intensity = 0 in Home, bright cone in School)
    this.flashlightSpotLight = new THREE.SpotLight(0xfff0b8, 0, 18, Math.PI / 4.6, 0.58, 1.45);
    this.flashlightSpotLight.position.set(0, 1.1, 2.2);
    this.flashlightTarget.position.set(0, 0.35, -3.5);
    this.flashlightSpotLight.target = this.flashlightTarget;
    this.scene.add(this.flashlightSpotLight);
    this.scene.add(this.flashlightTarget);
  }

  private loadRepeatingTexture(url: string, rx: number, ry: number): THREE.Texture {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(rx, ry);
    this.texturesToWarm.push(tex);
    return tex;
  }

  private createSchoolTileTexture(): THREE.CanvasTexture {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;
    const half = size / 2;

    // Warm classroom linoleum / checkerboard tiles
    ctx.fillStyle = '#c8bda8';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#9aa8ba';
    ctx.fillRect(0, 0, half, half);
    ctx.fillRect(half, half, half, half);

    // Subtle tile grout lines & soft sheen
    ctx.strokeStyle = 'rgba(42, 48, 66, 0.25)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, half - 4, half - 4);
    ctx.strokeRect(half + 2, 2, half - 4, half - 4);
    ctx.strokeRect(2, half + 2, half - 4, half - 4);
    ctx.strokeRect(half + 2, half + 2, half - 4, half - 4);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 5);
    this.texturesToWarm.push(tex);
    return tex;
  }

  private createContactShadow(radius: number): THREE.Mesh {
    const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      uniforms: { uOpacity: { value: 0.36 } },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float d = length(vUv - 0.5) * 2.0;
          float alpha = (1.0 - smoothstep(0.15, 1.0, d)) * uOpacity;
          gl_FragColor = vec4(0.08, 0.04, 0.16, alpha);
        }
      `,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.y = 0.025;
    return m;
  }

  private setupEnvironmentShell(): void {
    const woodTex = this.loadRepeatingTexture('assets/textures/wood_floor.jpg', 6, 5);
    const wallTex = this.loadRepeatingTexture('assets/textures/wall_plaster.jpg', 5, 1.4);
    const grassTex = this.loadRepeatingTexture('assets/textures/garden_grass.jpg', 4, 5);

    // Invisible click-to-walk plane spanning both environments
    const walkPlaneGeo = new THREE.PlaneGeometry(28, 16);
    walkPlaneGeo.rotateX(-Math.PI / 2);
    const walkPlaneMat = new THREE.MeshBasicMaterial({ visible: false });
    this.floorPlane = new THREE.Mesh(walkPlaneGeo, walkPlaneMat);
    this.floorPlane.position.set(2.5, 0.01, 0);
    this.scene.add(this.floorPlane);

    // Apartment wooden floor (X: -8..+8, Z: -6.2..+6.2)
    const aptFloor = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.24, 12.4),
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72 })
    );
    aptFloor.position.set(0, -0.12, 0);
    aptFloor.receiveShadow = true;
    this.homeEnvGroup.add(aptFloor);

    // Bathroom light blue tile corner overlay (X: 3.0..7.9, Z: -6.0..-2.6)
    const bathTile = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.02, 3.4),
      new THREE.MeshStandardMaterial({ color: 0xdff5ff, roughness: 0.35 })
    );
    bathTile.position.set(5.45, 0.01, -4.3);
    bathTile.receiveShadow = true;
    this.homeEnvGroup.add(bathTile);

    // Sunlit Garden Grass Terrace (X: +8..+15.2, Z: -6.2..+6.2)
    const gardenFloor = new THREE.Mesh(
      new THREE.BoxGeometry(7.4, 0.24, 12.4),
      new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.85 })
    );
    gardenFloor.position.set(11.6, -0.12, 0);
    gardenFloor.receiveShadow = true;
    this.homeEnvGroup.add(gardenFloor);

    // Warm stepping stone path leading into the garden
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.8 });
    for (let i = 0; i < 4; i++) {
      const step = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.45, 0.05, 12), stoneMat);
      step.position.set(8.2 + i * 1.15, 0.02, 0.5 + (i % 2 === 0 ? -0.25 : 0.25));
      step.receiveShadow = true;
      this.homeEnvGroup.add(step);
    }

    // Cozy pastel cutaway walls
    const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.82 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x8f5b34, roughness: 0.55 });

    const addWall = (w: number, h: number, d: number, x: number, z: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      m.position.set(x, h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.homeEnvGroup.add(m);

      const baseboard = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.16, d + 0.04), trimMat);
      baseboard.position.set(x, 0.08, z);
      this.homeEnvGroup.add(baseboard);
    };

    addWall(16.2, 2.8, 0.28, 0, -6.2);
    addWall(0.28, 2.8, 12.6, -8.0, 0);
    addWall(16.2, 0.28, 0.22, 0, 6.2);
    addWall(0.28, 2.8, 4.4, 8.0, -4.0);
    addWall(0.28, 2.8, 3.6, 8.0, 4.4);

    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 4.7), trimMat);
    lintel.position.set(8.0, 2.63, 0.4);
    lintel.castShadow = true;
    this.homeEnvGroup.add(lintel);

    addWall(0.22, 1.15, 2.8, -3.9, -4.7);
    addWall(0.22, 1.25, 2.8, 3.0, -4.7);

    const railMat = new THREE.MeshStandardMaterial({ color: 0xf7f0e1, roughness: 0.65 });
    const addBorder = (w: number, d: number, x: number, z: number) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.52, d), railMat);
      b.position.set(x, 0.26, z);
      b.castShadow = true;
      b.receiveShadow = true;
      this.homeEnvGroup.add(b);
    };
    addBorder(7.4, 0.18, 11.6, -6.15);
    addBorder(7.4, 0.18, 11.6, 6.15);
    addBorder(0.18, 12.4, 15.2, 0);

    const outerGrass = new THREE.Mesh(
      new THREE.CircleGeometry(48, 32),
      new THREE.MeshStandardMaterial({ color: 0x8cc978, roughness: 0.95 })
    );
    outerGrass.rotation.x = -Math.PI / 2;
    outerGrass.position.y = -0.26;
    outerGrass.receiveShadow = true;
    this.homeEnvGroup.add(outerGrass);
  }

  private setupSchoolEnvironmentShell(): void {
    const woodTex = this.loadRepeatingTexture('assets/textures/wood_floor.jpg', 5, 5);
    const tileTex = this.createSchoolTileTexture();

    // Main Classroom Wooden Floor (X: -8.4..+3.6, Z: -6.2..+6.2)
    const classroomFloor = new THREE.Mesh(
      new THREE.BoxGeometry(12.0, 0.24, 12.4),
      new THREE.MeshStandardMaterial({ map: woodTex, color: 0xd6c7b2, roughness: 0.68 })
    );
    classroomFloor.position.set(-2.4, -0.12, 0);
    classroomFloor.receiveShadow = true;
    this.schoolEnvGroup.add(classroomFloor);

    // Computer Nook / School Hallway Checkered Tile Floor (X: +3.6..+8.4, Z: -6.2..+6.2)
    const hallwayFloor = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.24, 12.4),
      new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.45 })
    );
    hallwayFloor.position.set(6.0, -0.12, 0);
    hallwayFloor.receiveShadow = true;
    this.schoolEnvGroup.add(hallwayFloor);

    // Cozy classroom center rug strip
    const runner = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.02, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x453573, roughness: 0.9 })
    );
    runner.position.set(-1.0, 0.01, 1.2);
    runner.receiveShadow = true;
    this.schoolEnvGroup.add(runner);

    // Nighttime school cutaway walls with warm wooden wainscot paneling
    const upperWallMat = new THREE.MeshStandardMaterial({ color: 0x3b4a70, roughness: 0.82 });
    const wainscotMat = new THREE.MeshStandardMaterial({ color: 0x6b4428, roughness: 0.58 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.5 });

    const addSchoolWall = (w: number, h: number, d: number, x: number, z: number, withWainscot = true) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), upperWallMat);
      m.position.set(x, h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.schoolEnvGroup.add(m);

      if (withWainscot && h > 1.2) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 1.05, d + 0.04), wainscotMat);
        panel.position.set(x, 0.525, z);
        panel.receiveShadow = true;
        this.schoolEnvGroup.add(panel);

        const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.09, d + 0.08), trimMat);
        rail.position.set(x, 1.06, z);
        this.schoolEnvGroup.add(rail);
      } else {
        const baseboard = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.16, d + 0.04), trimMat);
        baseboard.position.set(x, 0.08, z);
        this.schoolEnvGroup.add(baseboard);
      }
    };

    // Back wall, left wall, right wall, and low front cutaway sill
    addSchoolWall(17.0, 3.1, 0.28, 0, -6.2, true);
    addSchoolWall(0.28, 3.1, 12.6, -8.4, 0, true);
    addSchoolWall(0.28, 3.1, 12.6, 8.4, 0, true);
    addSchoolWall(17.0, 0.26, 0.22, 0, 6.2, false);

    // Low divider post between main classroom and computer/hallway wing
    addSchoolWall(0.24, 1.2, 2.2, 3.6, -5.0, false);

    // Tall Nighttime Classroom Windows showing starry midnight sky & glowing crescent moon
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xe6dac4, roughness: 0.55 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x16295c,
      emissive: 0x26489c,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    });
    const moonMat = new THREE.MeshBasicMaterial({ color: 0xfff3b8 });
    const starMat = new THREE.MeshBasicMaterial({ color: 0xeaf4ff });
    const moonPoolMat = new THREE.MeshBasicMaterial({
      color: 0x7da8ff,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });

    const addNightWindow = (x: number, z: number, rotY: number, hasMoon: boolean) => {
      const win = new THREE.Group();
      win.position.set(x, 1.98, z);
      win.rotation.y = rotY;

      const outer = new THREE.Mesh(new THREE.BoxGeometry(2.15, 1.52, 0.14), frameMat);
      win.add(outer);

      const pane = new THREE.Mesh(new THREE.BoxGeometry(1.92, 1.30, 0.16), glassMat);
      win.add(pane);

      // Mullion crossbars
      const barV = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.34, 0.18), frameMat);
      const barH = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.08, 0.18), frameMat);
      win.add(barV, barH);

      // Twinkling stars in window sky
      const starOffsets = [
        [-0.55, 0.35],
        [-0.25, -0.28],
        [0.45, 0.38],
        [0.62, -0.18],
        [-0.65, -0.35],
      ];
      for (const [sx, sy] of starOffsets) {
        const st = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), starMat);
        st.position.set(sx, sy, 0.09);
        win.add(st);
      }

      if (hasMoon) {
        const moon = new THREE.Mesh(new THREE.CircleGeometry(0.22, 18), moonMat);
        moon.position.set(0.38, 0.26, 0.092);
        win.add(moon);
      }

      this.schoolEnvGroup.add(win);

      // Soft moonlight patch cast onto the classroom floor below the window
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.6), moonPoolMat);
      pool.rotation.x = -Math.PI / 2;
      if (Math.abs(rotY) < 0.1) {
        pool.position.set(x, 0.02, z + 1.55);
      } else {
        pool.rotation.z = rotY;
        pool.position.set(x + 1.55, 0.02, z);
      }
      this.schoolEnvGroup.add(pool);
    };

    // Back wall windows (left & right of the chalkboard) + left wall windows
    addNightWindow(-5.8, -6.04, 0, false);
    addNightWindow(5.6, -6.04, 0, true);
    addNightWindow(-8.24, -2.0, Math.PI / 2, true);
    addNightWindow(-8.24, 2.4, Math.PI / 2, false);

    // Outer night schoolyard ground plane
    const outerNightGround = new THREE.Mesh(
      new THREE.CircleGeometry(48, 32),
      new THREE.MeshStandardMaterial({ color: 0x162238, roughness: 0.95 })
    );
    outerNightGround.rotation.x = -Math.PI / 2;
    outerNightGround.position.y = -0.26;
    outerNightGround.receiveShadow = true;
    this.schoolEnvGroup.add(outerNightGround);
  }

  private createCobblestoneTexture(): THREE.CanvasTexture {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;

    // Warm mortar base
    ctx.fillStyle = '#8b7e6d';
    ctx.fillRect(0, 0, size, size);

    const stonePalette = ['#d8ccb8', '#cfc1aa', '#dfd5c3', '#c6b79f', '#d4c7b2', '#cbbba3'];
    const rows = 6;
    const cols = 4;
    const rowH = size / rows;
    const colW = size / cols;

    for (let r = 0; r < rows; r++) {
      const offsetX = r % 2 === 1 ? colW * 0.5 : 0;
      for (let col = -1; col <= cols; col++) {
        const x = col * colW + offsetX + 3;
        const y = r * rowH + 3;
        const w = colW - 6;
        const h = rowH - 6;
        const colorIdx = Math.abs(r * 7 + col * 13) % stonePalette.length;
        ctx.fillStyle = stonePalette[colorIdx];

        const rad = 8;
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, rad);
        ctx.fill();

        // Subtle warm top highlight
        ctx.strokeStyle = 'rgba(255, 250, 238, 0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(7, 5);
    this.texturesToWarm.push(tex);
    return tex;
  }

  private createStallSignTexture(signText: string, icon: string, accentHex: number): THREE.CanvasTexture {
    const w = 512;
    const h = 128;
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d')!;

    const accent = `#${accentHex.toString(16).padStart(6, '0')}`;

    // Warm wooden signboard plaque with colorful border
    ctx.fillStyle = '#3c2112';
    ctx.beginPath();
    ctx.roundRect(4, 4, w - 8, h - 8, 20);
    ctx.fill();

    ctx.fillStyle = '#fff9ec';
    ctx.beginPath();
    ctx.roundRect(14, 14, w - 28, h - 28, 14);
    ctx.fill();

    ctx.strokeStyle = accent;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(18, 18, w - 36, h - 36, 12);
    ctx.stroke();

    ctx.fillStyle = '#2c1847';
    ctx.font = 'bold 42px "LilitaOne", "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${icon} ${signText}`, w / 2, h / 2 + 2);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.texturesToWarm.push(tex);
    return tex;
  }

  private setupMarketEnvironmentShell(): void {
    const cobbleTex = this.createCobblestoneTexture();
    const grassTex = this.loadRepeatingTexture('assets/textures/garden_grass.jpg', 9, 9);

    // Lush surrounding meadow grass around the market plaza
    const outerGrass = new THREE.Mesh(
      new THREE.CircleGeometry(48, 36),
      new THREE.MeshStandardMaterial({ map: grassTex, color: 0xa2d689, roughness: 0.92 })
    );
    outerGrass.rotation.x = -Math.PI / 2;
    outerGrass.position.y = -0.18;
    outerGrass.receiveShadow = true;
    this.marketEnvGroup.add(outerGrass);

    // Main cobblestone town-square plaza (X: -9.4..+9.4, Z: -6.4..+6.4)
    const plazaFloor = new THREE.Mesh(
      new THREE.BoxGeometry(18.8, 0.24, 12.8),
      new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.78 })
    );
    plazaFloor.position.set(0, -0.12, 0);
    plazaFloor.receiveShadow = true;
    this.marketEnvGroup.add(plazaFloor);

    // Decorative central circular stone mosaic medallion around the plaza center
    const medallionOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(2.65, 2.72, 0.03, 32),
      new THREE.MeshStandardMaterial({ color: 0xe6dac4, roughness: 0.72 })
    );
    medallionOuter.position.set(0, 0.012, -0.35);
    medallionOuter.receiveShadow = true;
    this.marketEnvGroup.add(medallionOuter);

    const medallionInner = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.15, 0.035, 32),
      new THREE.MeshStandardMaterial({ color: 0xd5c4a6, roughness: 0.75 })
    );
    medallionInner.position.set(0, 0.016, -0.35);
    medallionInner.receiveShadow = true;
    this.marketEnvGroup.add(medallionInner);

    // Warm stone curb border framing the market square
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xbba98f, roughness: 0.78 });
    const addCurb = (w: number, h: number, d: number, x: number, z: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), curbMat);
      m.position.set(x, h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.marketEnvGroup.add(m);
    };
    addCurb(19.2, 0.34, 0.38, 0, -6.4);
    addCurb(0.38, 0.34, 13.0, -9.4, 0);
    addCurb(0.38, 0.34, 13.0, 9.4, 0);
    // Low south entrance curbs with open welcoming walkway in center
    addCurb(6.2, 0.30, 0.34, -6.3, 6.35);
    addCurb(6.2, 0.30, 0.34, 6.3, 6.35);

    // Festive pennant bunting strings criss-crossing high over the town square
    const flagColors = [0xffcf48, 0xff6b6b, 0x38d39f, 0x9d5cff, 0x55b8ff];
    const flagMats = flagColors.map(
      (hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.55, side: THREE.DoubleSide })
    );
    const ropeMat = new THREE.MeshBasicMaterial({ color: 0x5c3a21 });
    const addBuntingSpan = (p1: THREE.Vector3, p2: THREE.Vector3, sag = 0.55, flags = 9) => {
      const curvePts: THREE.Vector3[] = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const pt = new THREE.Vector3().lerpVectors(p1, p2, t);
        pt.y -= Math.sin(t * Math.PI) * sag;
        curvePts.push(pt);
      }
      const curve = new THREE.CatmullRomCurve3(curvePts);
      const ropeGeo = new THREE.TubeGeometry(curve, 16, 0.02, 5, false);
      this.marketEnvGroup.add(new THREE.Mesh(ropeGeo, ropeMat));

      const flagGeo = new THREE.ConeGeometry(0.16, 0.28, 3);
      flagGeo.rotateX(Math.PI);
      for (let i = 1; i <= flags; i++) {
        const t = i / (flags + 1);
        const pos = curve.getPoint(t);
        const f = new THREE.Mesh(flagGeo, flagMats[i % flagMats.length]);
        f.position.set(pos.x, pos.y - 0.14, pos.z);
        this.marketEnvGroup.add(f);
      }
    };

    // Connect corner lantern posts with colorful bunting along the back & sides
    addBuntingSpan(new THREE.Vector3(-8.4, 2.72, -5.4), new THREE.Vector3(0.0, 2.9, -5.8), 0.42, 9);
    addBuntingSpan(new THREE.Vector3(0.0, 2.9, -5.8), new THREE.Vector3(8.4, 2.72, -5.4), 0.42, 9);
    addBuntingSpan(new THREE.Vector3(-8.4, 2.72, -5.4), new THREE.Vector3(-8.4, 2.72, 4.6), 0.52, 8);
    addBuntingSpan(new THREE.Vector3(8.4, 2.72, -5.4), new THREE.Vector3(8.4, 2.72, 4.6), 0.52, 8);
  }

  private createCastleMarbleTexture(): THREE.CanvasTexture {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d')!;
    const half = size / 2;

    // Rich royal cream-gold marble alternated with deep polished royal plum-slate marble
    ctx.fillStyle = '#efe0be';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#3b264a';
    ctx.fillRect(0, 0, half, half);
    ctx.fillRect(half, half, half, half);

    // Rich dark-and-gold marble veining on cream tiles
    ctx.strokeStyle = 'rgba(138, 102, 54, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(half + 10, 22);
    ctx.quadraticCurveTo(half + 64, 54, size - 8, 18);
    ctx.moveTo(14, half + 40);
    ctx.quadraticCurveTo(64, half + 92, half - 10, size - 24);
    ctx.stroke();

    // Subtle golden veining on deep royal marble tiles
    ctx.strokeStyle = 'rgba(228, 184, 72, 0.24)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(12, 28);
    ctx.quadraticCurveTo(58, 66, half - 14, 24);
    ctx.moveTo(half + 18, half + 32);
    ctx.quadraticCurveTo(half + 76, half + 84, size - 12, size - 28);
    ctx.stroke();

    // Burnished golden tile borders & double filigree trim
    ctx.strokeStyle = '#d4a12c';
    ctx.lineWidth = 3.5;
    ctx.strokeRect(2, 2, half - 4, half - 4);
    ctx.strokeRect(half + 2, 2, half - 4, half - 4);
    ctx.strokeRect(2, half + 2, half - 4, half - 4);
    ctx.strokeRect(half + 2, half + 2, half - 4, half - 4);

    // Ornate golden corner diamonds & rosette accents
    ctx.fillStyle = '#f2c144';
    const drawDiamond = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - r);
      ctx.lineTo(cx + r, cy);
      ctx.lineTo(cx, cy + r);
      ctx.lineTo(cx - r, cy);
      ctx.closePath();
      ctx.fill();
    };
    drawDiamond(half, half, 11);
    drawDiamond(0, 0, 9);
    drawDiamond(size, 0, 9);
    drawDiamond(0, size, 9);
    drawDiamond(size, size, 9);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(7, 5);
    this.texturesToWarm.push(tex);
    return tex;
  }

  private setupCastleEnvironmentShell(): void {
    const marbleTex = this.createCastleMarbleTexture();

    // Grand Polished Royal Marble Floor (X: -8.6..+8.6, Z: -6.3..+6.3)
    const castleFloor = new THREE.Mesh(
      new THREE.BoxGeometry(17.2, 0.24, 12.6),
      new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.26, metalness: 0.14 })
    );
    castleFloor.position.set(0, -0.12, 0);
    castleFloor.receiveShadow = true;
    this.castleEnvGroup.add(castleFloor);

    // Rich Saturated Royal Materials
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xeeb832,
      roughness: 0.24,
      metalness: 0.72,
    });
    const deepGoldMat = new THREE.MeshStandardMaterial({
      color: 0xc98f1e,
      roughness: 0.3,
      metalness: 0.65,
    });
    const crimsonVelvetMat = new THREE.MeshStandardMaterial({
      color: 0x8f0d22,
      roughness: 0.82,
    });
    const royalBurgundyMat = new THREE.MeshStandardMaterial({
      color: 0x5c0c20,
      roughness: 0.75,
    });
    const royalPurpleVelvetMat = new THREE.MeshStandardMaterial({
      color: 0x3f126b,
      roughness: 0.74,
    });
    const royalNavyMat = new THREE.MeshStandardMaterial({
      color: 0x162b6b,
      roughness: 0.68,
    });
    const creamMarbleMat = new THREE.MeshStandardMaterial({
      color: 0xecdcb9,
      roughness: 0.3,
      metalness: 0.08,
    });
    const darkMarbleMat = new THREE.MeshStandardMaterial({
      color: 0x352242,
      roughness: 0.3,
      metalness: 0.12,
    });
    const flameGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffe484,
      emissive: 0xffa824,
      emissiveIntensity: 1.9,
      roughness: 0.2,
    });
    const crystalGlowMat = new THREE.MeshStandardMaterial({
      color: 0xfff5d6,
      emissive: 0xffd778,
      emissiveIntensity: 1.45,
      roughness: 0.12,
      metalness: 0.2,
    });
    const candleWaxMat = new THREE.MeshStandardMaterial({
      color: 0xfff6e0,
      roughness: 0.65,
    });
    const rubyGemMat = new THREE.MeshStandardMaterial({
      color: 0xd91438,
      emissive: 0xb80d2c,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.25,
    });
    const sapphireGemMat = new THREE.MeshStandardMaterial({
      color: 0x1856d9,
      emissive: 0x1448b8,
      emissiveIntensity: 0.85,
      roughness: 0.15,
      metalness: 0.25,
    });

    // Deep Crimson-Burgundy Royal Carpet Runner with Double Gold Brocade Trim & Medallions
    const carpetOuterGold = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.022, 10.7), goldMat);
    carpetOuterGold.position.set(0, 0.011, 0.2);
    carpetOuterGold.receiveShadow = true;
    this.castleEnvGroup.add(carpetOuterGold);

    const carpetCore = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.028, 10.5), crimsonVelvetMat);
    carpetCore.position.set(0, 0.014, 0.2);
    carpetCore.receiveShadow = true;
    this.castleEnvGroup.add(carpetCore);

    // Inner gold runner stripes + golden diamond medallions along the carpet
    for (const sx of [-1.02, 1.02]) {
      const innerStripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.032, 10.35), goldMat);
      innerStripe.position.set(sx, 0.016, 0.2);
      this.castleEnvGroup.add(innerStripe);
    }
    for (let mz = -2.2; mz <= 4.6; mz += 1.7) {
      const med = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.033, 4), goldMat);
      med.position.set(0, 0.017, mz);
      this.castleEnvGroup.add(med);
      const medInner = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 4), royalBurgundyMat);
      medInner.position.set(0, 0.018, mz);
      this.castleEnvGroup.add(medInner);
    }

    // Grand Raised 3-Step Royal Throne Dais at the back-center (X: -2.4..+2.4, Z: -6.0..-3.45)
    const daisStep1 = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.12, 2.75), darkMarbleMat);
    daisStep1.position.set(0, 0.06, -4.68);
    daisStep1.receiveShadow = true;
    daisStep1.castShadow = true;
    this.castleEnvGroup.add(daisStep1);
    const step1Trim = new THREE.Mesh(new THREE.BoxGeometry(4.98, 0.035, 2.81), goldMat);
    step1Trim.position.set(0, 0.12, -4.68);
    this.castleEnvGroup.add(step1Trim);

    const daisStep2 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.11, 2.38), creamMarbleMat);
    daisStep2.position.set(0, 0.175, -4.84);
    daisStep2.receiveShadow = true;
    daisStep2.castShadow = true;
    this.castleEnvGroup.add(daisStep2);
    const step2Trim = new THREE.Mesh(new THREE.BoxGeometry(4.48, 0.035, 2.44), goldMat);
    step2Trim.position.set(0, 0.23, -4.84);
    this.castleEnvGroup.add(step2Trim);

    const daisStep3 = new THREE.Mesh(new THREE.BoxGeometry(3.96, 0.1, 2.02), darkMarbleMat);
    daisStep3.position.set(0, 0.28, -4.96);
    daisStep3.receiveShadow = true;
    daisStep3.castShadow = true;
    this.castleEnvGroup.add(daisStep3);

    const daisGoldEdge = new THREE.Mesh(new THREE.BoxGeometry(3.84, 0.024, 1.92), goldMat);
    daisGoldEdge.position.set(0, 0.332, -4.96);
    this.castleEnvGroup.add(daisGoldEdge);

    const daisCarpet = new THREE.Mesh(new THREE.BoxGeometry(3.58, 0.03, 1.72), crimsonVelvetMat);
    daisCarpet.position.set(0, 0.336, -4.96);
    daisCarpet.receiveShadow = true;
    this.castleEnvGroup.add(daisCarpet);

    // Carpet stair runner draping over the front dais steps
    const stairCarpet1 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.032, 0.42), crimsonVelvetMat);
    stairCarpet1.position.set(0, 0.135, -3.5);
    this.castleEnvGroup.add(stairCarpet1);
    const stairCarpet2 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.032, 0.38), crimsonVelvetMat);
    stairCarpet2.position.set(0, 0.245, -3.82);
    this.castleEnvGroup.add(stairCarpet2);

    // Rich Majestic Palace Walls: warm gilded stone upper wall + deep burgundy paneled wainscot + gold moldings
    const castleWallMat = new THREE.MeshStandardMaterial({ color: 0xcab084, roughness: 0.56 });
    const wainscotMat = new THREE.MeshStandardMaterial({ color: 0x4c1428, roughness: 0.52 });

    const addCastleWall = (w: number, h: number, d: number, x: number, z: number, ornate = true) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), castleWallMat);
      m.position.set(x, h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.castleEnvGroup.add(m);

      const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.2, d + 0.06), goldMat);
      base.position.set(x, 0.1, z);
      this.castleEnvGroup.add(base);

      if (ornate && h > 1.2) {
        // Deep royal burgundy wainscot paneling along lower wall
        const panel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 1.05, d + 0.04), wainscotMat);
        panel.position.set(x, 0.62, z);
        panel.receiveShadow = true;
        this.castleEnvGroup.add(panel);

        // Burnished gold chair rail & top crown molding
        const chairRail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.09, 0.11, d + 0.09), goldMat);
        chairRail.position.set(x, 1.16, z);
        this.castleEnvGroup.add(chairRail);

        const crownMold = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.2, d + 0.12), goldMat);
        crownMold.position.set(x, h - 0.1, z);
        this.castleEnvGroup.add(crownMold);

        const frieze = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.16, d + 0.06), royalPurpleVelvetMat);
        frieze.position.set(x, h - 0.28, z);
        this.castleEnvGroup.add(frieze);
      }
    };

    // Back, left, right walls & low front cutaway sill
    addCastleWall(17.4, 3.6, 0.32, 0, -6.3, true);
    addCastleWall(0.32, 3.6, 12.8, -8.6, 0, true);
    addCastleWall(0.32, 3.6, 12.8, 8.6, 0, true);
    addCastleWall(17.4, 0.28, 0.24, 0, 6.3, false);

    // Grand Velvet & Gold Canopy Arch behind the King & Queen Thrones
    const canopyBack = new THREE.Mesh(new THREE.BoxGeometry(4.1, 3.2, 0.18), royalPurpleVelvetMat);
    canopyBack.position.set(0, 1.9, -6.08);
    this.castleEnvGroup.add(canopyBack);

    const canopyCenterStripe = new THREE.Mesh(new THREE.BoxGeometry(1.75, 3.05, 0.22), crimsonVelvetMat);
    canopyCenterStripe.position.set(0, 1.88, -6.06);
    this.castleEnvGroup.add(canopyCenterStripe);

    // Pleated crimson velvet drapery curtains framing the canopy
    for (const side of [-1, 1]) {
      const drape = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 3.15, 10), crimsonVelvetMat);
      drape.position.set(side * 1.98, 1.85, -5.92);
      this.castleEnvGroup.add(drape);

      const tieBack = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.045, 8, 16), goldMat);
      tieBack.rotation.x = Math.PI / 2;
      tieBack.position.set(side * 1.98, 1.45, -5.92);
      this.castleEnvGroup.add(tieBack);

      // Fluted golden canopy pillars
      const cPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.3, 12), goldMat);
      cPillar.position.set(side * 2.22, 1.8, -5.85);
      cPillar.castShadow = true;
      this.castleEnvGroup.add(cPillar);

      const cCap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.16, 0.24, 12), deepGoldMat);
      cCap.position.set(side * 2.22, 3.45, -5.85);
      this.castleEnvGroup.add(cCap);
    }

    // Ornate golden canopy cornice, arched pediment & royal crown emblem
    const canopyHeader = new THREE.Mesh(new THREE.BoxGeometry(4.75, 0.28, 0.55), goldMat);
    canopyHeader.position.set(0, 3.55, -5.86);
    this.castleEnvGroup.add(canopyHeader);

    const canopyArch = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.14, 10, 24, Math.PI),
      goldMat
    );
    canopyArch.position.set(0, 3.55, -5.72);
    this.castleEnvGroup.add(canopyArch);

    // Royal crest medallion with ruby & sapphire jewels centered on canopy
    const crestDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 18), goldMat);
    crestDisc.rotation.x = Math.PI / 2;
    crestDisc.position.set(0, 2.82, -5.92);
    this.castleEnvGroup.add(crestDisc);
    const crestInner = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 18), royalNavyMat);
    crestInner.rotation.x = Math.PI / 2;
    crestInner.position.set(0, 2.82, -5.91);
    this.castleEnvGroup.add(crestInner);
    const crestRuby = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), rubyGemMat);
    crestRuby.position.set(0, 2.82, -5.84);
    this.castleEnvGroup.add(crestRuby);
    const topCrownOrb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), goldMat);
    topCrownOrb.position.set(0, 4.92, -5.72);
    this.castleEnvGroup.add(topCrownOrb);
    const topCrownGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), sapphireGemMat);
    topCrownGem.position.set(0, 4.92, -5.52);
    this.castleEnvGroup.add(topCrownGem);

    // Ornate Golden & Dark-Marble Columns with Tiered Capitals & Wall Torch Sconces
    const addOrnatePillar = (cx: number, cz: number, torchDir: [number, number] | null) => {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.62), darkMarbleMat);
      plinth.position.set(cx, 0.12, cz);
      this.castleEnvGroup.add(plinth);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.22, 14), goldMat);
      base.position.set(cx, 0.34, cz);
      this.castleEnvGroup.add(base);

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 2.75, 16), creamMarbleMat);
      shaft.position.set(cx, 1.82, cz);
      shaft.castShadow = true;
      this.castleEnvGroup.add(shaft);

      // Decorative gilded collar rings along the shaft
      for (const ry of [0.85, 2.78]) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.04, 8, 16), goldMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.set(cx, ry, cz);
        this.castleEnvGroup.add(ring);
      }

      // Stepped Corinthian-style ornate golden capital
      const cap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.23, 0.26, 14), goldMat);
      cap1.position.set(cx, 3.3, cz);
      this.castleEnvGroup.add(cap1);
      const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.68), deepGoldMat);
      abacus.position.set(cx, 3.49, cz);
      this.castleEnvGroup.add(abacus);

      // Mounted golden torch sconce with warm flame
      if (torchDir) {
        const tx = cx + torchDir[0] * 0.36;
        const tz = cz + torchDir[1] * 0.36;
        const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.24), goldMat);
        bracket.position.set(cx + torchDir[0] * 0.24, 2.15, cz + torchDir[1] * 0.24);
        this.castleEnvGroup.add(bracket);

        const sconceCup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.05, 0.22, 10), goldMat);
        sconceCup.position.set(tx, 2.26, tz);
        this.castleEnvGroup.add(sconceCup);

        const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), flameGlowMat);
        flame.scale.set(0.85, 1.45, 0.85);
        flame.position.set(tx, 2.46, tz);
        this.castleEnvGroup.add(flame);
      }
    };

    const colSpecs: Array<[number, number, [number, number] | null]> = [
      [-8.25, -5.85, [0.7, 0.7]],
      [-4.25, -5.95, [0, 1]],
      [4.25, -5.95, [0, 1]],
      [8.25, -5.85, [-0.7, 0.7]],
      [-8.25, -1.5, [1, 0]],
      [-8.25, 2.8, [1, 0]],
      [8.25, -1.5, [-1, 0]],
      [8.25, 2.8, [-1, 0]],
    ];
    for (const [cx, cz, dir] of colSpecs) {
      addOrnatePillar(cx, cz, dir);
    }

    // Tall Standing Golden 5-Arm Royal Candelabras flanking the Dais & Center Carpet
    const addStandingCandelabra = (x: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);

      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 0.16, 12), goldMat);
      foot.position.y = 0.08;
      g.add(foot);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 1.72, 10), goldMat);
      stem.position.y = 1.0;
      stem.castShadow = true;
      g.add(stem);
      const knop = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), deepGoldMat);
      knop.position.y = 1.05;
      g.add(knop);

      // Center candle + 4 ornate side arms
      const offsets: Array<[number, number, number]> = [
        [0, 1.98, 0],
        [-0.24, 1.88, 0],
        [0.24, 1.88, 0],
        [0, 1.88, -0.24],
        [0, 1.88, 0.24],
      ];
      const armX = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.045, 0.045), goldMat);
      armX.position.y = 1.76;
      g.add(armX);
      const armZ = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 0.52), goldMat);
      armZ.position.y = 1.76;
      g.add(armZ);

      for (const [ox, oy, oz] of offsets) {
        const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.045, 0.05, 8), goldMat);
        cup.position.set(ox, oy - 0.1, oz);
        g.add(cup);
        const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.18, 8), candleWaxMat);
        wax.position.set(ox, oy, oz);
        g.add(wax);
        const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), flameGlowMat);
        flame.scale.set(0.8, 1.45, 0.8);
        flame.position.set(ox, oy + 0.14, oz);
        g.add(flame);
      }
      this.castleEnvGroup.add(g);
    };

    // Place 4 candelabras cleanly flanking the dais corners & south carpet entrance (outside walkable lanes)
    addStandingCandelabra(-2.75, -3.55);
    addStandingCandelabra(2.75, -3.55);
    addStandingCandelabra(-1.85, 5.25);
    addStandingCandelabra(1.85, 5.25);

    // 2 Grand Hanging Golden & Crystal Chandeliers framing the upper hall wings
    const addHangingChandelier = (x: number, y: number, z: number) => {
      const ch = new THREE.Group();
      ch.position.set(x, y, z);

      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8), goldMat);
      chain.position.y = 0.65;
      ch.add(chain);

      const mainRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.055, 8, 22), goldMat);
      mainRing.rotation.x = Math.PI / 2;
      ch.add(mainRing);

      const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.04, 8, 18), deepGoldMat);
      innerRing.rotation.x = Math.PI / 2;
      innerRing.position.y = 0.24;
      ch.add(innerRing);

      const centerCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), crystalGlowMat);
      centerCrystal.scale.set(1, 1.4, 1);
      centerCrystal.position.y = -0.15;
      ch.add(centerCrystal);

      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const cx = Math.cos(ang) * 0.72;
        const cz = Math.sin(ang) * 0.72;
        const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.16, 6), candleWaxMat);
        wax.position.set(cx, 0.1, cz);
        ch.add(wax);
        const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), flameGlowMat);
        flame.scale.set(0.8, 1.4, 0.8);
        flame.position.set(cx, 0.23, cz);
        ch.add(flame);
        const drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), crystalGlowMat);
        drop.scale.set(0.7, 1.5, 0.7);
        drop.position.set(cx * 0.88, -0.14, cz * 0.88);
        ch.add(drop);
      }
      this.castleEnvGroup.add(ch);
    };
    addHangingChandelier(-4.35, 3.25, -2.55);
    addHangingChandelier(4.35, 3.25, -2.55);

    // Rich Jewel-Toned Gothic Stained-Glass Windows with Ornate Golden Arches & Rose Medallions
    const stainedColors = [0xd9163a, 0x1652d9, 0x0e9c54, 0x7e22ce, 0xeab308];
    const leadMat = new THREE.MeshStandardMaterial({ color: 0x261a2e, roughness: 0.45, metalness: 0.5 });
    const addStainedWindow = (x: number, z: number, rotY: number, colorOffset: number) => {
      const win = new THREE.Group();
      win.position.set(x, 2.1, z);
      win.rotation.y = rotY;

      // Ornate gilded outer frame + Gothic crown arch
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.08, 0.16), goldMat);
      win.add(frame);
      const archTop = new THREE.Mesh(
        new THREE.TorusGeometry(0.86, 0.09, 8, 18, Math.PI),
        goldMat
      );
      archTop.position.set(0, 1.0, 0.02);
      win.add(archTop);

      // Rose window medallion in the arch
      const roseHex = stainedColors[(colorOffset + 2) % stainedColors.length];
      const rosePane = new THREE.Mesh(
        new THREE.CircleGeometry(0.32, 14),
        new THREE.MeshStandardMaterial({
          color: roseHex,
          emissive: roseHex,
          emissiveIntensity: 1.25,
          roughness: 0.15,
        })
      );
      rosePane.position.set(0, 1.28, 0.09);
      win.add(rosePane);

      for (let i = 0; i < 3; i++) {
        const hex = stainedColors[(colorOffset + i) % stainedColors.length];
        const paneMat = new THREE.MeshStandardMaterial({
          color: hex,
          emissive: hex,
          emissiveIntensity: 1.15,
          roughness: 0.18,
        });
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.82, 0.19), paneMat);
        pane.position.set((i - 1) * 0.54, 0, 0);
        win.add(pane);
      }

      // Dark gothic lead transom bars
      for (const ty of [-0.4, 0.35]) {
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.055, 0.21), leadMat);
        mullion.position.set(0, ty, 0);
        win.add(mullion);
      }

      this.castleEnvGroup.add(win);

      // Jewel-toned stained-glass light pool cast onto the marble floor
      const poolHex = stainedColors[colorOffset % stainedColors.length];
      const poolMat = new THREE.MeshBasicMaterial({
        color: poolHex,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      });
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 2.3), poolMat);
      pool.rotation.x = -Math.PI / 2;
      if (Math.abs(rotY) < 0.1) {
        pool.position.set(x, 0.025, z + 1.45);
      } else if (rotY > 0) {
        pool.rotation.z = rotY;
        pool.position.set(x + 1.45, 0.025, z);
      } else {
        pool.rotation.z = rotY;
        pool.position.set(x - 1.45, 0.025, z);
      }
      this.castleEnvGroup.add(pool);
    };

    addStainedWindow(-6.2, -6.12, 0, 0);
    addStainedWindow(6.2, -6.12, 0, 2);
    addStainedWindow(-8.42, -3.5, Math.PI / 2, 1);
    addStainedWindow(-8.42, 0.8, Math.PI / 2, 3);
    addStainedWindow(8.42, -3.5, -Math.PI / 2, 4);
    addStainedWindow(8.42, 0.8, -Math.PI / 2, 0);

    // Rich Saturated Royal Heraldic Wall Banners with Gold Fringe, Finials & Crests
    const bannerColors = [0x8c1129, 0x173282, 0x0e6e3e, 0x4e148c, 0x8c1129, 0x173282];
    const addWallBanner = (x: number, z: number, rotY: number, hex: number) => {
      const b = new THREE.Group();
      b.position.set(x, 2.38, z);
      b.rotation.y = rotY;

      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.08), goldMat);
      bar.position.y = 0.78;
      b.add(bar);
      for (const fx of [-0.55, 0.55]) {
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), goldMat);
        finial.position.set(fx, 0.78, 0);
        b.add(finial);
      }

      const goldBacking = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.56, 0.04), goldMat);
      b.add(goldBacking);

      const cloth = new THREE.Mesh(
        new THREE.BoxGeometry(0.76, 1.44, 0.06),
        new THREE.MeshStandardMaterial({ color: hex, roughness: 0.58 })
      );
      b.add(cloth);

      // Pointed swallowtail banner tip + gold fringe
      const tip = new THREE.Mesh(
        new THREE.ConeGeometry(0.38, 0.34, 4),
        new THREE.MeshStandardMaterial({ color: hex, roughness: 0.58 })
      );
      tip.rotation.z = Math.PI;
      tip.rotation.y = Math.PI / 4;
      tip.scale.set(1.0, 1.0, 0.14);
      tip.position.set(0, -0.88, 0);
      b.add(tip);

      // Sculpted golden royal crest shield + star in center
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.06, 6), goldMat);
      shield.rotation.x = Math.PI / 2;
      shield.position.set(0, 0.12, 0.04);
      b.add(shield);
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), rubyGemMat);
      star.position.set(0, 0.12, 0.08);
      b.add(star);

      this.castleEnvGroup.add(b);
    };
    addWallBanner(-3.05, -6.08, 0, bannerColors[0]);
    addWallBanner(3.05, -6.08, 0, bannerColors[1]);
    addWallBanner(-8.4, 4.4, Math.PI / 2, bannerColors[2]);
    addWallBanner(8.4, 4.4, -Math.PI / 2, bannerColors[3]);
    addWallBanner(-8.4, -5.0, Math.PI / 2, bannerColors[4]);
    addWallBanner(8.4, -5.0, -Math.PI / 2, bannerColors[5]);

    // Deep Emerald Royal Courtyard Grounds outside the castle walls
    const outerCourtyard = new THREE.Mesh(
      new THREE.CircleGeometry(48, 36),
      new THREE.MeshStandardMaterial({ color: 0x3b7a46, roughness: 0.9 })
    );
    outerCourtyard.rotation.x = -Math.PI / 2;
    outerCourtyard.position.y = -0.26;
    outerCourtyard.receiveShadow = true;
    this.castleEnvGroup.add(outerCourtyard);
  }

  private setupChristmasEnvironmentShell(): void {
    const woodTex = this.loadRepeatingTexture('assets/textures/wood_floor.jpg', 6, 5);

    // Cozy warm walnut parlor wooden floor (X: -8.4..+8.4, Z: -6.2..+6.2)
    const parlorFloor = new THREE.Mesh(
      new THREE.BoxGeometry(16.8, 0.24, 12.4),
      new THREE.MeshStandardMaterial({ map: woodTex, color: 0xe6c39c, roughness: 0.62 })
    );
    parlorFloor.position.set(0, -0.12, 0);
    parlorFloor.receiveShadow = true;
    this.christmasEnvGroup.add(parlorFloor);

    // Grand circular crimson & gold Christmas rug under the tree
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf0be44,
      metalness: 0.55,
      roughness: 0.32,
    });
    const rugOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(3.25, 3.25, 0.024, 36),
      goldMat
    );
    rugOuter.position.set(0, 0.012, -1.25);
    rugOuter.receiveShadow = true;
    this.christmasEnvGroup.add(rugOuter);

    const rugInner = new THREE.Mesh(
      new THREE.CylinderGeometry(3.05, 3.05, 0.028, 36),
      new THREE.MeshStandardMaterial({ color: 0x9e1b28, roughness: 0.88 })
    );
    rugInner.position.set(0, 0.014, -1.25);
    rugInner.receiveShadow = true;
    this.christmasEnvGroup.add(rugInner);

    // Cozy emerald hearth rug in front of the fireplace
    const hearthRug = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.025, 1.55),
      new THREE.MeshStandardMaterial({ color: 0x1a5c36, roughness: 0.88 })
    );
    hearthRug.position.set(0, 0.013, -4.45);
    hearthRug.receiveShadow = true;
    this.christmasEnvGroup.add(hearthRug);

    // Festive holiday cutaway walls: warm cream upper plaster + deep evergreen wainscot + walnut trim
    const upperWallMat = new THREE.MeshStandardMaterial({ color: 0xf7ecd8, roughness: 0.78 });
    const wainscotMat = new THREE.MeshStandardMaterial({ color: 0x1d4d32, roughness: 0.68 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x5c341a, roughness: 0.52 });

    const addXmasWall = (w: number, h: number, d: number, x: number, z: number, tall = true) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), upperWallMat);
      m.position.set(x, h / 2, z);
      m.castShadow = true;
      m.receiveShadow = true;
      this.christmasEnvGroup.add(m);

      if (tall) {
        const panel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 1.05, d + 0.04), wainscotMat);
        panel.position.set(x, 0.525, z);
        panel.receiveShadow = true;
        this.christmasEnvGroup.add(panel);

        const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.1, d + 0.08), trimMat);
        rail.position.set(x, 1.06, z);
        this.christmasEnvGroup.add(rail);

        const crown = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.12, d + 0.1), trimMat);
        crown.position.set(x, h - 0.06, z);
        this.christmasEnvGroup.add(crown);
      } else {
        const baseboard = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.16, d + 0.04), trimMat);
        baseboard.position.set(x, 0.08, z);
        this.christmasEnvGroup.add(baseboard);
      }
    };

    addXmasWall(17.0, 3.2, 0.28, 0, -6.2, true);
    addXmasWall(0.28, 3.2, 12.6, -8.4, 0, true);
    addXmasWall(0.28, 3.2, 12.6, 8.4, 0, true);
    addXmasWall(17.0, 0.26, 0.22, 0, 6.2, false);

    // Tall frosted Winter Windows showing snowy starlit night sky outside
    const winFrameMat = new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.5 });
    const winGlassMat = new THREE.MeshStandardMaterial({
      color: 0x1c3568,
      emissive: 0x2a5196,
      emissiveIntensity: 0.72,
      roughness: 0.18,
    });
    const snowSillMat = new THREE.MeshStandardMaterial({ color: 0xf0f7ff, roughness: 0.45 });

    const addWinterWindow = (x: number, z: number, rotY: number) => {
      const wg = new THREE.Group();
      wg.position.set(x, 2.02, z);
      wg.rotation.y = rotY;

      const frame = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.65, 0.16), winFrameMat);
      wg.add(frame);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.82, 1.42, 0.19), winGlassMat);
      wg.add(glass);
      // Crossed window panes
      wg.add(new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.07, 0.22), winFrameMat));
      wg.add(new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.45, 0.22), winFrameMat));
      // Snow-frosted window sill
      const sill = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 0.28), snowSillMat);
      sill.position.set(0, -0.82, 0.06);
      wg.add(sill);

      this.christmasEnvGroup.add(wg);
    };

    addWinterWindow(-4.8, -6.08, 0);
    addWinterWindow(4.8, -6.08, 0);
    addWinterWindow(-8.28, -2.2, Math.PI / 2);
    addWinterWindow(-8.28, 2.2, Math.PI / 2);
    addWinterWindow(8.28, -2.2, -Math.PI / 2);
    addWinterWindow(8.28, 2.2, -Math.PI / 2);

    // Festive Evergreen Garlands with Glowing Fairy Lights along the upper walls
    const garlandMat = new THREE.MeshStandardMaterial({ color: 0x165e2d, roughness: 0.72 });
    const bulbMats = [
      new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffc833, emissiveIntensity: 1.8, roughness: 0.2 }),
      new THREE.MeshStandardMaterial({ color: 0xff4455, emissive: 0xff2233, emissiveIntensity: 1.6, roughness: 0.2 }),
      new THREE.MeshStandardMaterial({ color: 0x4ce0ff, emissive: 0x22bbff, emissiveIntensity: 1.5, roughness: 0.2 }),
      new THREE.MeshStandardMaterial({ color: 0x55f088, emissive: 0x22d066, emissiveIntensity: 1.5, roughness: 0.2 }),
    ];
    const bulbGeo = new THREE.SphereGeometry(0.075, 8, 6);

    const addGarlandSpan = (x1: number, z1: number, x2: number, z2: number, segments = 12) => {
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const gx = x1 + (x2 - x1) * t;
        const gz = z1 + (z2 - z1) * t;
        const droop = Math.sin(t * Math.PI) * 0.26;
        const gy = 3.04 - droop;
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), garlandMat);
        puff.position.set(gx, gy, gz);
        this.christmasEnvGroup.add(puff);
        if (i % 2 === 1) {
          const bulb = new THREE.Mesh(bulbGeo, bulbMats[i % bulbMats.length]);
          bulb.position.set(gx, gy - 0.12, gz + (Math.abs(z1 - z2) < 0.1 ? 0.1 : 0));
          this.christmasEnvGroup.add(bulb);
        }
      }
    };

    addGarlandSpan(-8.1, -6.0, -1.6, -6.0, 12);
    addGarlandSpan(1.6, -6.0, 8.1, -6.0, 12);
    addGarlandSpan(-8.2, -5.8, -8.2, 5.4, 16);
    addGarlandSpan(8.2, -5.8, 8.2, 5.4, 16);

    // Snowy winter wonderland ground outside the cozy parlor walls
    const outerSnow = new THREE.Mesh(
      new THREE.CircleGeometry(48, 36),
      new THREE.MeshStandardMaterial({ color: 0xdceafa, roughness: 0.85 })
    );
    outerSnow.rotation.x = -Math.PI / 2;
    outerSnow.position.y = -0.26;
    outerSnow.receiveShadow = true;
    this.christmasEnvGroup.add(outerSnow);

    // Gentle 3D falling snowflakes drifting around the winter scene
    const snowCount = 220;
    const snowPositions = new Float32Array(snowCount * 3);
    const snowSpeeds = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i++) {
      // Spread across the snowy yard & softly around the edges/windows of the party room
      const angle = Math.random() * Math.PI * 2;
      const rad = 4.5 + Math.random() * 14.5;
      snowPositions[i * 3] = Math.cos(angle) * rad;
      snowPositions[i * 3 + 1] = 0.5 + Math.random() * 11.0;
      snowPositions[i * 3 + 2] = Math.sin(angle) * rad;
      snowSpeeds[i] = 0.65 + Math.random() * 0.85;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snowMat = new THREE.PointsMaterial({
      map: this.glowTex,
      color: 0xffffff,
      size: 0.28,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.snowPoints = new THREE.Points(snowGeo, snowMat);
    this.snowSpeeds = snowSpeeds;
    this.christmasEnvGroup.add(this.snowPoints);
  }

  public setEnvironment(env: WorldEnvId): void {
    this.currentEnv = env;
    const isSchool = env === 'school';
    const isCastle = env === 'castle';
    const isMarket = env === 'market';
    const isChristmas = env === 'christmas';
    this.homeEnvGroup.visible = env === 'home';
    this.schoolEnvGroup.visible = isSchool;
    this.castleEnvGroup.visible = isCastle;
    this.marketEnvGroup.visible = isMarket;
    this.christmasEnvGroup.visible = isChristmas;
    this.xmasHearthLight.intensity = isChristmas ? 3.2 : 0;

    if (isChristmas) {
      // Cozy snowy winter twilight sky & warm golden holiday parlor lighting
      this.skyMat.uniforms.uZenith.value.set('#0e1a3d');
      this.skyMat.uniforms.uHorizon.value.set('#3d5488');
      this.skyMat.uniforms.uGround.value.set('#cfe2f5');
      if (this.scene.fog instanceof THREE.Fog) {
        this.scene.fog.color.setHex(0x2d3f6b);
        this.scene.fog.near = 26;
        this.scene.fog.far = 62;
      }
      this.hemiLight.color.setHex(0xfff0d4);
      this.hemiLight.groundColor.setHex(0x6b4b5c);
      this.hemiLight.intensity = 1.55;
      this.sunLight.color.setHex(0xffe0a8);
      this.sunLight.intensity = 2.3;
      this.rimLight.color.setHex(0xa8ccff);
      this.rimLight.intensity = 0.78;

      this.flashlightGroup.visible = false;
      this.flashlightSpotLight.intensity = 0;

      // Spawn witch at the festive entrance looking straight at the glowing Christmas tree & family!
      this.witchRoot.position.set(0.0, 0, 3.6);
      this.witchFacingAngle = Math.PI;
      this.witchRoot.rotation.y = this.witchFacingAngle;
      this.cameraTarget.set(0.0, 0.7, 1.0);
    } else if (isSchool) {
      this.skyMat.uniforms.uZenith.value.set('#070d24');
      this.skyMat.uniforms.uHorizon.value.set('#1a2852');
      this.skyMat.uniforms.uGround.value.set('#0e162a');
      if (this.scene.fog instanceof THREE.Fog) {
        this.scene.fog.color.setHex(0x101936);
        this.scene.fog.near = 20;
        this.scene.fog.far = 50;
      }
      // Moonlit school ambient: clearly navigable for an 8-year-old while making the flashlight beam pop!
      this.hemiLight.color.setHex(0x6c8ee0);
      this.hemiLight.groundColor.setHex(0x2a2448);
      this.hemiLight.intensity = 0.86;
      this.sunLight.color.setHex(0x98beff);
      this.sunLight.intensity = 0.52;
      this.rimLight.color.setHex(0x7082e0);
      this.rimLight.intensity = 0.34;

      this.flashlightGroup.visible = true;
      this.flashlightSpotLight.intensity = 46;

      // Spawn witch in open center-front of classroom facing the chalkboard & desks (-Z)
      this.witchRoot.position.set(0.0, 0, 2.2);
      this.witchFacingAngle = Math.PI;
      this.witchRoot.rotation.y = this.witchFacingAngle;
      this.cameraTarget.set(0.0, 0.7, 1.5);
    } else if (isCastle) {
      // Majestic golden-hour royal twilight sky & rich warm palace candlelight/sunlight
      this.skyMat.uniforms.uZenith.value.set('#231854');
      this.skyMat.uniforms.uHorizon.value.set('#e6a255');
      this.skyMat.uniforms.uGround.value.set('#315e38');
      if (this.scene.fog instanceof THREE.Fog) {
        this.scene.fog.color.setHex(0xdcb994);
        this.scene.fog.near = 28;
        this.scene.fog.far = 65;
      }
      this.hemiLight.color.setHex(0xffefc9);
      this.hemiLight.groundColor.setHex(0x5c3a75);
      this.hemiLight.intensity = 1.55;
      this.sunLight.color.setHex(0xffe1a4);
      this.sunLight.intensity = 2.38;
      this.rimLight.color.setHex(0xffbc63);
      this.rimLight.intensity = 0.82;

      this.flashlightGroup.visible = false;
      this.flashlightSpotLight.intensity = 0;

      // Spawn witch on the grand crimson carpet looking straight toward the King & Queen!
      this.witchRoot.position.set(0.0, 0, 3.4);
      this.witchFacingAngle = Math.PI;
      this.witchRoot.rotation.y = this.witchFacingAngle;
      this.cameraTarget.set(0.0, 0.7, 1.2);
    } else if (isMarket) {
      // Cozy golden-afternoon magical town-square lighting
      this.skyMat.uniforms.uZenith.value.set('#59b4ff');
      this.skyMat.uniforms.uHorizon.value.set('#ffe7c2');
      this.skyMat.uniforms.uGround.value.set('#96cf84');
      if (this.scene.fog instanceof THREE.Fog) {
        this.scene.fog.color.setHex(0xffeeda);
        this.scene.fog.near = 26;
        this.scene.fog.far = 62;
      }
      this.hemiLight.color.setHex(0xfff5de);
      this.hemiLight.groundColor.setHex(0x9c8eb8);
      this.hemiLight.intensity = 1.5;
      this.sunLight.color.setHex(0xffebc8);
      this.sunLight.intensity = 2.35;
      this.rimLight.color.setHex(0xd4dcff);
      this.rimLight.intensity = 0.68;

      this.flashlightGroup.visible = false;
      this.flashlightSpotLight.intensity = 0;

      // Spawn witch at the welcoming south cobblestone entrance looking into all 4 market stalls (-Z)
      this.witchRoot.position.set(0.0, 0, 2.75);
      this.witchFacingAngle = Math.PI;
      this.witchRoot.rotation.y = this.witchFacingAngle;
      this.cameraTarget.set(0.0, 0.7, 1.0);
    } else {
      this.skyMat.uniforms.uZenith.value.set('#6ec6ff');
      this.skyMat.uniforms.uHorizon.value.set('#fff1d6');
      this.skyMat.uniforms.uGround.value.set('#a6d99c');
      if (this.scene.fog instanceof THREE.Fog) {
        this.scene.fog.color.setHex(0xdaf0ff);
        this.scene.fog.near = 26;
        this.scene.fog.far = 62;
      }
      this.hemiLight.color.setHex(0xfff6e5);
      this.hemiLight.groundColor.setHex(0x8fa8d6);
      this.hemiLight.intensity = 1.45;
      this.sunLight.color.setHex(0xfff4dd);
      this.sunLight.intensity = 2.25;
      this.rimLight.color.setHex(0xc2d8ff);
      this.rimLight.intensity = 0.65;

      this.flashlightGroup.visible = false;
      this.flashlightSpotLight.intensity = 0;

      this.witchRoot.position.set(-1.2, 0, 2.2);
      this.witchFacingAngle = 0;
      this.witchRoot.rotation.y = 0;
      this.cameraTarget.set(-1.0, 0.8, 0.5);
    }
  }

  public async loadAssets(): Promise<void> {
    const loader = new GLTFLoader();
    const [witchGltf, monstersGltf, furnGltf, schoolGltf, marketGltf, castleGltf, christmasGltf] = await Promise.all([
      loader.loadAsync('assets/models/witch.glb'),
      loader.loadAsync('assets/models/monsters.glb'),
      loader.loadAsync('assets/models/furniture_pack.glb'),
      loader.loadAsync('assets/models/school_pack.glb'),
      loader.loadAsync('assets/models/market_pack.glb'),
      loader.loadAsync('assets/models/castle_pack.glb'),
      loader.loadAsync('assets/models/christmas_pack.glb'),
    ]);

    // 1. Setup Witch
    this.witchModel = witchGltf.scene;
    this.witchModel.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    this.wandArmPivot = this.witchModel.getObjectByName('WandArmPivot') ?? null;
    this.wandTipNode = this.witchModel.getObjectByName('WandStarCore') ?? null;
    this.hatPivot = this.witchModel.getObjectByName('HatPivot') ?? null;
    this.witchRoot.add(this.witchModel);
    this.witchRoot.add(this.createContactShadow(0.48));

    // Attach 3D Flashlight + subtle volumetric light cone to Witch's left hand (shown in Level 2 School!)
    const flashlightSrc = schoolGltf.scene.getObjectByName('Witch_flashlight');
    this.flashlightGroup.position.set(-0.34, 0.72, 0.16);
    if (flashlightSrc) {
      const flMesh = flashlightSrc.clone(true);
      flMesh.position.set(0, 0, 0);
      flMesh.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.castShadow = false;
          o.receiveShadow = false;
        }
      });
      this.flashlightGroup.add(flMesh);
    }
    this.flashlightNozzle.position.set(0, 0, 0.25);
    this.flashlightGroup.add(this.flashlightNozzle);

    // Soft additive volumetric beam cone streaming from the flashlight lens
    const beamLen = 5.4;
    const beamGeo = new THREE.ConeGeometry(1.55, beamLen, 20, 1, true);
    beamGeo.translate(0, -beamLen / 2, 0);
    beamGeo.rotateX(-Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfff0b0,
      transparent: true,
      opacity: 0.11,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.set(0, 0, 0.24);
    this.flashlightGroup.add(beamMesh);

    this.flashlightGroup.visible = this.currentEnv === 'school';
    this.witchModel.add(this.flashlightGroup);

    // 2. Extract Monster Templates
    for (const species of Object.values(MONSTER_SPECIES)) {
      const node = monstersGltf.scene.getObjectByName(species.nodeName);
      if (node) {
        const template = node.clone(true);
        template.position.set(0, 0, 0);
        template.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        this.monsterTemplates.set(species.id, template);
      }
    }

    // 3. Extract Furniture, School, Market, Castle, and Christmas Templates
    const extractTemplates = (rootScene: THREE.Group) => {
      for (const child of rootScene.children) {
        if (child.name === 'Witch_flashlight') continue;
        const tpl = child.clone(true);
        tpl.position.set(0, 0, 0);
        tpl.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
          }
        });
        this.furnitureTemplates.set(child.name, tpl);
      }
    };
    extractTemplates(furnGltf.scene);
    extractTemplates(schoolGltf.scene);
    extractTemplates(marketGltf.scene);
    extractTemplates(castleGltf.scene);
    extractTemplates(christmasGltf.scene);

    // 4. Place all Vocabulary Spots (Home, School, Castle, Christmas), Castle Royalty NPCs, Christmas Decor, and 3D Market Stalls
    this.populateVocabularySpots();
    this.populateCastleRoyalty();
    this.populateChristmasDecor();
    this.populateMarketStalls();

    // 5. Pre-render 3D monster, royalty, & Christmas family thumbnails so UI modals open instantaneously
    for (const [speciesId, tpl] of this.monsterTemplates) {
      this.previewRenderer.renderPreview(tpl, `monster_${speciesId}`, { isMonster: true });
    }
    const kingTpl = this.furnitureTemplates.get('Castle_king');
    if (kingTpl) this.previewRenderer.renderPreview(kingTpl, 'furn_Castle_king', { isMonster: true });
    const queenTpl = this.furnitureTemplates.get('Castle_queen');
    if (queenTpl) this.previewRenderer.renderPreview(queenTpl, 'furn_Castle_queen', { isMonster: true });
    for (const def of VOCAB_SPOTS) {
      if (def.env === 'christmas') {
        const tpl = this.furnitureTemplates.get(def.modelName);
        if (tpl) {
          this.previewRenderer.renderPreview(tpl, `furn_${def.modelName}`, { isMonster: true });
        }
      }
    }

    // 6. Warm up WebGL2 shaders (including pooled magic rings, halos, flashlight spotlight, castle, and christmas models)
    await warmupShaders({
      renderer: this.renderer,
      scene: this.scene,
      camera: this.camera,
      textures: this.texturesToWarm,
    });
  }

  public getMonsterPreview(speciesId: MonsterSpeciesId): string | null {
    const key = `monster_${speciesId}`;
    const cached = this.previewRenderer.getCached(key);
    if (cached) return cached;
    const tpl = this.monsterTemplates.get(speciesId);
    if (!tpl) return null;
    return this.previewRenderer.renderPreview(tpl, key, { isMonster: true });
  }

  public getFurniturePreview(
    modelName: string,
    colorTint?: number,
    colorMetallic?: boolean
  ): string | null {
    const key =
      colorTint !== undefined
        ? `furn_${modelName}_c${colorTint.toString(16)}${colorMetallic ? 'm' : ''}`
        : `furn_${modelName}`;
    const cached = this.previewRenderer.getCached(key);
    if (cached) return cached;
    const tpl = this.furnitureTemplates.get(modelName);
    if (!tpl) return null;
    return this.previewRenderer.renderPreview(tpl, key, {
      isMonster:
        modelName === 'Castle_king' ||
        modelName === 'Castle_queen' ||
        modelName.startsWith('Xmas_'),
      colorTint,
      colorMetallic,
    });
  }

  private applyColorTintToObject(root: THREE.Object3D, colorTint: number, metallic = false): void {
    const tint = new THREE.Color(colorTint);
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        const mat = obj.material.clone();
        mat.color.copy(tint);
        if (metallic) {
          mat.metalness = 0.32;
          mat.roughness = 0.26;
          mat.emissive.copy(tint);
          mat.emissiveIntensity = 0.22;
        } else {
          mat.roughness = Math.min(mat.roughness, 0.52);
          mat.emissive.copy(tint);
          mat.emissiveIntensity = colorTint === 0xffffff ? 0.14 : 0.08;
        }
        obj.material = mat;
      }
    });
  }

  private populateVocabularySpots(): void {
    const ringGeo = new THREE.RingGeometry(0.85, 1.12, 28);
    ringGeo.rotateX(-Math.PI / 2);
    const orbGeo = new THREE.OctahedronGeometry(0.16, 0);

    for (const def of VOCAB_SPOTS) {
      const parentGroup =
        def.env === 'school'
          ? this.schoolEnvGroup
          : def.env === 'castle'
            ? this.castleEnvGroup
            : def.env === 'christmas'
              ? this.christmasEnvGroup
              : this.homeEnvGroup;
      const tpl = this.furnitureTemplates.get(def.modelName);
      const furnGroup = tpl ? tpl.clone(true) : new THREE.Group();
      if (def.colorTint !== undefined) {
        this.applyColorTintToObject(furnGroup, def.colorTint, Boolean(def.colorMetallic));
      }
      if (def.env === 'christmas') {
        furnGroup.scale.setScalar(1.06);
        furnGroup.add(this.createContactShadow(0.46));
      }
      furnGroup.position.set(def.position[0], def.position[1], def.position[2]);
      furnGroup.rotation.y = def.rotationY;
      furnGroup.userData.spotId = def.id;
      furnGroup.traverse((o) => {
        o.userData.spotId = def.id;
      });
      parentGroup.add(furnGroup);
      this.clickableObjects.push(furnGroup);

      // Glowing magic indicator ring (visible when a monster hides here; or when a family member awaits a present)
      const ringMat = new THREE.MeshBasicMaterial({
        color:
          def.env === 'christmas'
            ? 0xffcf48
            : def.env === 'castle'
              ? (def.colorTint ?? 0xffcf48)
              : def.env === 'school'
                ? 0xffe066
                : 0xffcf48,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.set(def.position[0], 0.05, def.position[2]);
      ringMesh.visible = def.env === 'christmas';
      parentGroup.add(ringMesh);

      // Floating glowing magic diamond above active hiding spots / awaiting family members
      const orbMat = new THREE.MeshStandardMaterial({
        color: 0xffcf48,
        emissive: 0xffae00,
        emissiveIntensity: def.env === 'school' ? 2.0 : 1.5,
        roughness: 0.2,
        transparent: true,
        opacity: 1.0,
      });
      const beaconOrb = new THREE.Mesh(orbGeo, orbMat);
      beaconOrb.position.set(
        def.env === 'christmas' ? def.position[0] : def.position[0] + def.peekOffset[0],
        def.env === 'christmas' ? 1.88 : 1.55 + def.peekOffset[1],
        def.env === 'christmas' ? def.position[2] : def.position[2] + def.peekOffset[2]
      );
      beaconOrb.visible = def.env === 'christmas';
      parentGroup.add(beaconOrb);

      // Monster peek anchor
      const monsterAnchor = new THREE.Group();
      monsterAnchor.position.set(
        def.position[0] + def.peekOffset[0],
        def.position[1] + def.peekOffset[1],
        def.position[2] + def.peekOffset[2]
      );
      monsterAnchor.userData.spotId = def.id;
      parentGroup.add(monsterAnchor);

      // Delivered wrapped 3D present beside each Christmas family member (revealed once gifted!)
      let deliveredPresentMesh: THREE.Object3D | null = null;
      if (def.env === 'christmas') {
        const presentKey =
          def.presentColor === 'blue'
            ? 'Xmas_present_blue'
            : def.presentColor === 'gold'
              ? 'Xmas_present_gold'
              : 'Xmas_present_red';
        const pTpl = this.furnitureTemplates.get(presentKey);
        if (pTpl) {
          const pMesh = pTpl.clone(true);
          pMesh.position.set(
            def.position[0] + def.peekOffset[0] * 0.85,
            0.0,
            def.position[2] + def.peekOffset[2] * 0.72
          );
          pMesh.rotation.y = def.rotationY + 0.35;
          pMesh.scale.setScalar(0.92);
          pMesh.visible = false;
          parentGroup.add(pMesh);
          deliveredPresentMesh = pMesh;
        }
      }

      this.spots.set(def.id, {
        def,
        furnitureGroup: furnGroup,
        ringMesh,
        ringMat,
        beaconOrb,
        orbMat,
        highlightAlpha: def.env === 'christmas' ? 1 : 0,
        monsterAnchor,
        activeMonsterMesh: null,
        activeSpecies: null,
        upgraded: false,
        crownGroup: null,
        revealedByLight: false,
        deliveredPresentMesh,
        presentDelivered: false,
        happyAnimTimer: 0,
      });
    }
  }

  private populateChristmasDecor(): void {
    // 1. Grand Decorated Christmas Tree centerpiece in front of the fireplace
    const treeTpl = this.furnitureTemplates.get('Xmas_tree');
    if (treeTpl) {
      const tree = treeTpl.clone(true);
      tree.position.set(0, 0.02, -1.25);
      tree.scale.setScalar(1.06);
      this.christmasEnvGroup.add(tree);
      this.xmasTreeMesh = tree;
    }

    // 2. Cozy Stone Fireplace with glowing embers & hanging stockings on back wall
    const fpTpl = this.furnitureTemplates.get('Xmas_fireplace');
    if (fpTpl) {
      const fp = fpTpl.clone(true);
      fp.position.set(0, 0, -5.68);
      fp.scale.setScalar(1.04);
      this.christmasEnvGroup.add(fp);
    }

    // 3. Wrapped Presents clustered around the Christmas Tree base
    const treePresents: Array<[string, number, number, number, number]> = [
      ['Xmas_present_red', -0.92, -0.45, 0.9, 0.3],
      ['Xmas_present_blue', 0.95, -0.52, 0.85, -0.4],
      ['Xmas_present_gold', -0.42, -0.12, 0.78, 0.75],
      ['Xmas_present_red', 0.45, -0.15, 0.74, -0.25],
      ['Xmas_present_gold', 0.02, -0.04, 0.84, 0.15],
    ];
    for (const [key, px, pz, sc, ry] of treePresents) {
      const tpl = this.furnitureTemplates.get(key);
      if (tpl) {
        const p = tpl.clone(true);
        p.position.set(px, 0.02, pz);
        p.scale.setScalar(sc);
        p.rotation.y = ry;
        this.christmasEnvGroup.add(p);
      }
    }

    // 4. Festive Evergreen Wreaths mounted on the parlor walls
    const wreathTpl = this.furnitureTemplates.get('Xmas_wreath');
    if (wreathTpl) {
      const wreathCoords: Array<[number, number, number, number]> = [
        [-2.35, 1.88, -6.02, 0],
        [2.35, 1.88, -6.02, 0],
        [-8.2, 1.88, 0.0, Math.PI / 2],
        [8.2, 1.88, 0.0, -Math.PI / 2],
      ];
      for (const [wx, wy, wz, ry] of wreathCoords) {
        const w = wreathTpl.clone(true);
        w.position.set(wx, wy, wz);
        w.rotation.y = ry;
        w.scale.setScalar(0.95);
        this.christmasEnvGroup.add(w);
      }
    }

    // 5. Snow-dusted pine trees outside the winter parlor walls for scenic depth
    const outerTreeTpl = this.furnitureTemplates.get('Furn_tree');
    if (outerTreeTpl) {
      const placements: Array<[number, number, number]> = [
        [-11.0, -7.8, 1.25],
        [-5.2, -9.2, 1.3],
        [5.2, -9.2, 1.3],
        [11.0, -7.8, 1.25],
        [-11.5, 0.5, 1.15],
        [11.5, 0.5, 1.15],
      ];
      for (const [tx, tz, sc] of placements) {
        const t = outerTreeTpl.clone(true);
        t.position.set(tx, -0.2, tz);
        t.scale.setScalar(sc);
        this.christmasEnvGroup.add(t);
      }
    }
  }

  private populateCastleRoyalty(): void {
    const throneTpl = this.furnitureTemplates.get('Castle_throne');
    if (throneTpl) {
      for (const tx of [-1.05, 1.05]) {
        const throne = throneTpl.clone(true);
        throne.position.set(tx, 0.34, -5.25);
        throne.scale.setScalar(0.95);
        throne.userData.royalty = true;
        throne.traverse((o) => {
          o.userData.royalty = true;
        });
        this.castleEnvGroup.add(throne);
        this.clickableObjects.push(throne);
      }
    }

    const kingTpl = this.furnitureTemplates.get('Castle_king');
    if (kingTpl) {
      const king = kingTpl.clone(true);
      king.position.set(-1.05, 0.34, -4.45);
      king.scale.setScalar(1.08);
      king.userData.royalty = true;
      king.traverse((o) => {
        o.userData.royalty = true;
      });
      king.add(this.createContactShadow(0.45));
      this.castleEnvGroup.add(king);
      this.clickableObjects.push(king);
      this.kingMesh = king;
    }

    const queenTpl = this.furnitureTemplates.get('Castle_queen');
    if (queenTpl) {
      const queen = queenTpl.clone(true);
      queen.position.set(1.05, 0.34, -4.45);
      queen.scale.setScalar(1.08);
      queen.userData.royalty = true;
      queen.traverse((o) => {
        o.userData.royalty = true;
      });
      queen.add(this.createContactShadow(0.45));
      this.castleEnvGroup.add(queen);
      this.clickableObjects.push(queen);
      this.queenMesh = queen;
    }

    // Glowing golden interaction ring right in front of the royal dais
    const ringGeo = new THREE.RingGeometry(0.75, 1.05, 32);
    ringGeo.rotateX(-Math.PI / 2);
    this.royaltyRingMat = new THREE.MeshBasicMaterial({
      color: 0xffd24c,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.royaltyRingMesh = new THREE.Mesh(ringGeo, this.royaltyRingMat);
    this.royaltyRingMesh.position.set(this.royaltyInteractPos.x, 0.055, this.royaltyInteractPos.z);
    this.royaltyRingMesh.userData.royalty = true;
    this.castleEnvGroup.add(this.royaltyRingMesh);
    this.clickableObjects.push(this.royaltyRingMesh);

    // Floating golden royal diamond beacon between King & Queen
    const orbGeo = new THREE.OctahedronGeometry(0.2, 0);
    const orbMat = new THREE.MeshStandardMaterial({
      color: 0xffe066,
      emissive: 0xffb700,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });
    this.royaltyBeaconOrb = new THREE.Mesh(orbGeo, orbMat);
    this.royaltyBeaconOrb.position.set(0, 2.35, -4.45);
    this.castleEnvGroup.add(this.royaltyBeaconOrb);
  }

  private populateMarketStalls(): void {
    const ringGeo = new THREE.RingGeometry(0.68, 0.96, 30);
    ringGeo.rotateX(-Math.PI / 2);
    const orbGeo = new THREE.OctahedronGeometry(0.18, 0);

    const addSampleProp = (
      parent: THREE.Object3D,
      modelName: string,
      pos: [number, number, number],
      scale: number,
      rotY = 0
    ): THREE.Object3D | null => {
      const tpl = this.furnitureTemplates.get(modelName);
      if (!tpl) return null;
      const clone = tpl.clone(true);
      clone.position.set(pos[0], pos[1], pos[2]);
      clone.scale.setScalar(scale);
      clone.rotation.y = rotY;
      parent.add(clone);
      return clone;
    };

    for (const def of MARKET_STALLS) {
      const stallRoot = new THREE.Group();
      stallRoot.position.set(def.position[0], def.position[1], def.position[2]);
      stallRoot.rotation.y = def.rotationY;

      const tpl = this.furnitureTemplates.get(def.modelName);
      if (tpl) {
        const meshGroup = tpl.clone(true);
        stallRoot.add(meshGroup);
      }

      // Crisp painted wooden signboard mounted on the front canopy header
      const signTex = this.createStallSignTexture(def.signText, def.icon, def.accentColor);
      const signMat = new THREE.MeshBasicMaterial({ map: signTex });
      const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 0.54), signMat);
      signMesh.position.set(0, 2.38, 0.89);
      stallRoot.add(signMesh);

      // Decorative 3D sample props unique to each stall
      const previewMonsters: THREE.Object3D[] = [];
      if (def.id === 'monsters') {
        const slimeTpl = this.monsterTemplates.get('slime');
        if (slimeTpl) {
          const s = slimeTpl.clone(true);
          s.position.set(-0.22, 0.96, 0.08);
          s.scale.setScalar(0.56);
          stallRoot.add(s);
          previewMonsters.push(s);
        }
        const fluffTpl = this.monsterTemplates.get('fluff');
        if (fluffTpl) {
          const f = fluffTpl.clone(true);
          f.position.set(0.28, 0.96, 0.04);
          f.scale.setScalar(0.50);
          stallRoot.add(f);
          previewMonsters.push(f);
        }
      } else if (def.id === 'home') {
        addSampleProp(stallRoot, 'Furn_armchair', [-0.25, 0.95, 0.02], 0.42, 0.25);
        addSampleProp(stallRoot, 'Furn_lamp', [0.32, 0.95, -0.04], 0.38, 0);
        addSampleProp(stallRoot, 'Furn_clock', [-1.52, 0, -0.1], 0.58, 0.2);
      } else if (def.id === 'garden') {
        addSampleProp(stallRoot, 'Furn_flower', [0.0, 0.95, 0.04], 0.44, 0.1);
        addSampleProp(stallRoot, 'Furn_bench', [1.56, 0, 0.05], 0.48, -0.35);
        addSampleProp(stallRoot, 'Furn_lantern', [-1.52, 0, -0.05], 0.55, 0);
      } else if (def.id === 'school') {
        addSampleProp(stallRoot, 'Decor_trophy_case', [0.08, 0.95, 0.04], 0.46, 0);
        addSampleProp(stallRoot, 'Decor_school_plant', [1.52, 0, 0.08], 0.62, -0.2);
        addSampleProp(stallRoot, 'Decor_poster_easel', [-1.55, 0, -0.05], 0.52, 0.35);
      } else if (def.id === 'castle') {
        addSampleProp(stallRoot, 'Castle_crown', [0.0, 0.95, 0.04], 0.52, 0.2);
        addSampleProp(stallRoot, 'Decor_castle_statues', [1.52, 0, 0.05], 0.52, -0.3);
      }

      stallRoot.userData.stallId = def.id;
      stallRoot.traverse((o) => {
        o.userData.stallId = def.id;
      });
      this.marketEnvGroup.add(stallRoot);
      this.clickableObjects.push(stallRoot);

      // Compute world-space interaction point right in front of the stall counter
      const interactWorldPos = new THREE.Vector3(
        def.position[0] + def.interactOffset[0],
        0,
        def.position[2] + def.interactOffset[2]
      );

      // Glowing floor interaction ring in front of the counter
      const ringMat = new THREE.MeshBasicMaterial({
        color: def.accentColor,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.set(interactWorldPos.x, 0.045, interactWorldPos.z);
      ringMesh.userData.stallId = def.id;
      this.marketEnvGroup.add(ringMesh);
      this.clickableObjects.push(ringMesh);

      // Floating glowing diamond beacon above the stall sign
      const orbMat = new THREE.MeshStandardMaterial({
        color: def.accentColor,
        emissive: def.accentColor,
        emissiveIntensity: 0.9,
        roughness: 0.2,
        transparent: true,
        opacity: 0.85,
      });
      const beaconOrb = new THREE.Mesh(orbGeo, orbMat);
      beaconOrb.position.set(def.position[0], 3.05, def.position[2] + 0.35);
      this.marketEnvGroup.add(beaconOrb);

      this.marketStalls.set(def.id, {
        def,
        group: stallRoot,
        ringMesh,
        ringMat,
        beaconOrb,
        orbMat,
        interactWorldPos,
        highlightAlpha: 0,
        previewMonsters,
      });
    }

    // Central Town-Square Fountain centerpiece (sitting cleanly in the middle medallion)
    const fountainTpl = this.furnitureTemplates.get('Furn_fountain');
    if (fountainTpl) {
      const fountain = fountainTpl.clone(true);
      fountain.position.set(0, 0.02, -0.35);
      fountain.scale.setScalar(0.84);
      this.marketEnvGroup.add(fountain);
    }

    // Perimeter trimmed hedges framing the cobblestone market square
    const hedgeTpl = this.furnitureTemplates.get('Market_hedge');
    if (hedgeTpl) {
      const hedgePlacements: Array<[number, number, number]> = [
        [-7.2, -5.85, 0],
        [-4.2, -5.95, 0],
        [4.2, -5.95, 0],
        [7.2, -5.85, 0],
        [-8.85, -3.0, Math.PI / 2],
        [-8.85, 0.6, Math.PI / 2],
        [-8.85, 3.8, Math.PI / 2],
        [8.85, -3.0, Math.PI / 2],
        [8.85, 0.6, Math.PI / 2],
        [8.85, 3.8, Math.PI / 2],
        [-5.2, 5.85, 0],
        [5.2, 5.85, 0],
      ];
      for (const [hx, hz, rotY] of hedgePlacements) {
        const h = hedgeTpl.clone(true);
        h.position.set(hx, 0, hz);
        h.rotation.y = rotY;
        this.marketEnvGroup.add(h);
      }
    }

    // Warm glowing storybook lantern posts around the market square
    const postTpl = this.furnitureTemplates.get('Market_lantern_post');
    if (postTpl) {
      const postCoords: Array<[number, number]> = [
        [-8.4, -5.4],
        [0.0, -5.8],
        [8.4, -5.4],
        [-8.4, 4.6],
        [8.4, 4.6],
        [-2.7, 5.75],
        [2.7, 5.75],
      ];
      for (const [px, pz] of postCoords) {
        const p = postTpl.clone(true);
        p.position.set(px, 0, pz);
        this.marketEnvGroup.add(p);
      }
    }

    // Lush storybook trees framing the outer meadow around the town square
    const treeTpl = this.furnitureTemplates.get('Furn_tree');
    if (treeTpl) {
      const treePlacements: Array<[number, number, number, number]> = [
        [-11.2, -6.5, 1.15, 0.3],
        [-6.0, -8.2, 1.25, 1.1],
        [0.0, -8.8, 1.3, 2.0],
        [6.2, -8.2, 1.2, 0.8],
        [11.2, -6.5, 1.15, 1.6],
        [-11.4, 1.2, 1.1, 2.5],
        [11.4, 1.2, 1.1, 0.4],
        [-10.5, 6.2, 1.0, 1.4],
        [10.5, 6.2, 1.0, 2.2],
      ];
      for (const [tx, tz, sc, rotY] of treePlacements) {
        const t = treeTpl.clone(true);
        t.position.set(tx, -0.15, tz);
        t.scale.setScalar(sc);
        t.rotation.y = rotY;
        this.marketEnvGroup.add(t);
      }
    }

    // Cozy flowerbeds by the south entrance pillars
    addSampleProp(this.marketEnvGroup, 'Furn_flower', [-3.6, 0, 5.4], 0.82, 0.2);
    addSampleProp(this.marketEnvGroup, 'Furn_flower', [3.6, 0, 5.4], 0.82, -0.2);
  }

  private isSpotInFlashlight(spot: SpotRuntime): boolean {
    const wx = this.witchRoot.position.x;
    const wz = this.witchRoot.position.z;
    const yaw = this.witchRoot.rotation.y;
    const fx = Math.sin(yaw);
    const fz = Math.cos(yaw);

    const maxRange = 9.5;
    const baseHalfAngle = 0.6; // ~34.4 deg generous cone half-angle matching flashlight beam

    const checkPoint = (tx: number, tz: number): boolean => {
      const dx = tx - wx;
      const dz = tz - wz;
      const dist = Math.hypot(dx, dz);
      if (dist > maxRange) return false;
      if (dist < 0.001) return true;
      const dot = (dx * fx + dz * fz) / dist;
      const angle = Math.acos(Math.max(-1, Math.min(1, dot)));
      const angularPad = Math.min(0.45, Math.atan2(0.85, Math.max(dist, 0.75)));
      return angle <= baseHalfAngle + angularPad;
    };

    return (
      checkPoint(spot.def.position[0], spot.def.position[2]) ||
      checkPoint(spot.monsterAnchor.position.x, spot.monsterAnchor.position.z)
    );
  }

  private applySpotHighlight(spot: SpotRuntime, alpha: number): void {
    const clamped = Math.max(0, Math.min(1, alpha));
    spot.highlightAlpha = clamped;
    const visible = clamped > 0.015;
    spot.ringMesh.visible = visible;
    spot.beaconOrb.visible = visible;
    spot.ringMat.opacity = 0.9 * clamped;
    spot.orbMat.opacity = clamped;
    spot.orbMat.emissiveIntensity = (spot.def.env === 'school' ? 2.0 : 1.5) * clamped;
    spot.beaconOrb.scale.setScalar(0.35 + 0.65 * clamped);
  }

  public syncActiveMonsters(activeList: ActiveMonster[]): void {
    const activeMap = new Map<string, MonsterSpeciesId>();
    for (const a of activeList) activeMap.set(a.spotId, a.speciesId);

    for (const [spotId, spot] of this.spots) {
      if (spot.def.env === 'christmas') continue;
      const targetSpecies = activeMap.get(spotId) ?? null;
      if (spot.activeSpecies === targetSpecies) continue;

      if (spot.activeMonsterMesh) {
        spot.monsterAnchor.remove(spot.activeMonsterMesh);
        spot.activeMonsterMesh = null;
      }

      spot.activeSpecies = targetSpecies;
      if (targetSpecies) {
        const tpl = this.monsterTemplates.get(targetSpecies);
        if (tpl) {
          const m = tpl.clone(true);
          m.scale.setScalar(1.08);
          m.traverse((o) => {
            o.userData.spotId = spotId;
          });
          m.add(this.createContactShadow(0.36));
          spot.monsterAnchor.add(m);
          spot.activeMonsterMesh = m;
          this.clickableObjects.push(m);
        }
        const initialAlpha =
          spot.def.env === 'school' ? (this.isSpotInFlashlight(spot) ? 1 : 0) : 1;
        spot.revealedByLight = initialAlpha > 0.5;
        this.applySpotHighlight(spot, initialAlpha);
      } else {
        spot.revealedByLight = false;
        this.applySpotHighlight(spot, 0);
      }
    }
  }

  public syncChristmasDelivered(masteredIds: string[], deferPresentSpotId?: string): void {
    const masteredSet = new Set(masteredIds);
    for (const spot of this.spots.values()) {
      if (spot.def.env !== 'christmas') continue;
      const delivered = masteredSet.has(spot.def.id);
      spot.presentDelivered = delivered;
      if (spot.deliveredPresentMesh) {
        spot.deliveredPresentMesh.visible = delivered && spot.def.id !== deferPresentSpotId;
      }
      if (delivered) {
        spot.ringMat.color.setHex(0x38d39f);
        spot.ringMat.opacity = 0.34;
        spot.ringMesh.visible = true;
        spot.beaconOrb.visible = false;
      } else {
        spot.ringMat.color.setHex(0xffcf48);
        spot.ringMat.opacity = 0.85;
        spot.ringMesh.visible = true;
        spot.beaconOrb.visible = true;
      }
    }
  }

  public applyOwnedShopItems(ownedIds: string[]): void {
    const ownedSet = new Set(ownedIds);

    // Remove garden shop meshes that are no longer owned (e.g. after loading an earlier save code)
    for (const [itemId, mesh] of this.gardenShopMeshes) {
      if (!ownedSet.has(itemId)) {
        this.homeEnvGroup.remove(mesh);
        this.gardenShopMeshes.delete(itemId);
      }
    }

    // Remove school shop meshes that are no longer owned
    for (const [itemId, mesh] of this.schoolShopMeshes) {
      if (!ownedSet.has(itemId)) {
        this.schoolEnvGroup.remove(mesh);
        this.schoolShopMeshes.delete(itemId);
      }
    }

    // Remove castle shop meshes that are no longer owned
    for (const [itemId, mesh] of this.castleShopMeshes) {
      if (!ownedSet.has(itemId)) {
        this.castleEnvGroup.remove(mesh);
        this.castleShopMeshes.delete(itemId);
      }
    }

    // Revert upgraded home furniture if no longer owned
    for (const item of SHOP_ITEMS) {
      if (item.category === 'home' && item.targetSpotId && !ownedSet.has(item.id)) {
        const spot = this.spots.get(item.targetSpotId);
        if (spot && spot.upgraded) {
          spot.upgraded = false;
          if (spot.crownGroup) {
            spot.furnitureGroup.remove(spot.crownGroup);
            spot.crownGroup = null;
          }
          // Restore original template appearance
          const tpl = this.furnitureTemplates.get(spot.def.modelName);
          if (tpl) {
            const idx = this.clickableObjects.indexOf(spot.furnitureGroup);
            if (idx >= 0) this.clickableObjects.splice(idx, 1);
            this.homeEnvGroup.remove(spot.furnitureGroup);

            const fresh = tpl.clone(true);
            fresh.position.set(spot.def.position[0], spot.def.position[1], spot.def.position[2]);
            fresh.rotation.y = spot.def.rotationY;
            fresh.userData.spotId = spot.def.id;
            fresh.traverse((o) => {
              o.userData.spotId = spot.def.id;
            });
            this.homeEnvGroup.add(fresh);
            this.clickableObjects.push(fresh);
            spot.furnitureGroup = fresh;
          }
        }
      }
    }

    for (const item of SHOP_ITEMS) {
      if (!ownedSet.has(item.id)) continue;

      if (item.category === 'home' && item.targetSpotId) {
        const spot = this.spots.get(item.targetSpotId);
        if (spot && !spot.upgraded) {
          spot.upgraded = true;
          this.decorateUpgradedFurniture(spot, item);
        }
      } else if (item.category === 'garden' && item.gardenModelName && item.gardenPosition) {
        if (!this.gardenShopMeshes.has(item.id)) {
          const tpl = this.furnitureTemplates.get(item.gardenModelName);
          if (tpl) {
            const clone = tpl.clone(true);
            clone.position.set(item.gardenPosition[0], item.gardenPosition[1], item.gardenPosition[2]);
            clone.rotation.y = item.gardenRotationY ?? 0;
            clone.scale.setScalar(1.08);
            this.homeEnvGroup.add(clone);
            this.gardenShopMeshes.set(item.id, clone);
          }
        }
      } else if (item.category === 'school' && item.schoolModelName && item.schoolPosition) {
        if (!this.schoolShopMeshes.has(item.id)) {
          const tpl = this.furnitureTemplates.get(item.schoolModelName);
          if (tpl) {
            const clone = tpl.clone(true);
            clone.position.set(item.schoolPosition[0], item.schoolPosition[1], item.schoolPosition[2]);
            clone.rotation.y = item.schoolRotationY ?? 0;
            clone.scale.setScalar(1.08);
            this.schoolEnvGroup.add(clone);
            this.schoolShopMeshes.set(item.id, clone);
          }
        }
      } else if (item.category === 'castle' && item.castleModelName && item.castlePosition) {
        if (!this.castleShopMeshes.has(item.id)) {
          const tpl = this.furnitureTemplates.get(item.castleModelName);
          if (tpl) {
            const clone = tpl.clone(true);
            clone.position.set(item.castlePosition[0], item.castlePosition[1], item.castlePosition[2]);
            clone.rotation.y = item.castleRotationY ?? 0;
            clone.scale.setScalar(1.06);
            this.castleEnvGroup.add(clone);
            this.castleShopMeshes.set(item.id, clone);
          }
        }
      }
    }
  }

  private decorateUpgradedFurniture(spot: SpotRuntime, item: ShopItemDef): void {
    const tint = new THREE.Color(item.upgradeColor ?? 0x9b5de5);
    let tintedCount = 0;
    spot.furnitureGroup.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
        if (tintedCount < 3) {
          const cloned = obj.material.clone();
          cloned.color.lerp(tint, 0.72);
          cloned.emissive.setHex(item.upgradeColor ?? 0x9b5de5);
          cloned.emissiveIntensity = 0.14;
          obj.material = cloned;
          tintedCount++;
        }
      }
    });

    const crown = new THREE.Group();
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshStandardMaterial({
        color: 0xffd74a,
        emissive: 0xffb700,
        emissiveIntensity: 0.9,
        metalness: 0.6,
        roughness: 0.2,
      })
    );
    star.position.set(0, 1.35, 0);
    crown.add(star);
    spot.furnitureGroup.add(crown);
    spot.crownGroup = crown;
  }

  // --- Rich 3D Magical Particle & Animation Helpers ---

  private getWandTipWorldPos(out: THREE.Vector3): THREE.Vector3 {
    if (this.wandTipNode) {
      this.witchRoot.updateMatrixWorld(true);
      this.wandTipNode.getWorldPosition(out);
      return out;
    }
    return out.set(
      this.witchRoot.position.x + Math.sin(this.witchFacingAngle) * 0.55,
      this.witchRoot.position.y + 1.05,
      this.witchRoot.position.z + Math.cos(this.witchFacingAngle) * 0.55
    );
  }

  private pushParticle(p: BurstParticle): void {
    if (this.burstParticles.length >= this.maxParticles) {
      const oldest = this.burstParticles.shift();
      if (oldest) this.scene.remove(oldest.obj);
    }
    this.scene.add(p.obj);
    this.burstParticles.push(p);
  }

  private spawnExpandingRing(
    pos: THREE.Vector3,
    colorHex: number,
    startScale: number,
    endScale: number,
    maxLife: number,
    tiltX = 0,
    riseSpeed = 0,
    spinSpeed = 2.6
  ): void {
    const slot = this.expandingRings.find((r) => !r.active) ?? this.expandingRings[0];
    slot.active = true;
    slot.life = 0;
    slot.maxLife = maxLife;
    slot.startScale = startScale;
    slot.endScale = endScale;
    slot.riseSpeed = riseSpeed;
    slot.spinSpeed = spinSpeed;
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.78;
    slot.mesh.position.copy(pos);
    slot.mesh.rotation.set(tiltX, Math.random() * Math.PI * 2, 0);
    slot.mesh.scale.setScalar(startScale);
    slot.mesh.visible = true;
  }

  private spawnFlashHalo(
    pos: THREE.Vector3,
    colorHex: number,
    startScale: number,
    endScale: number,
    maxLife: number
  ): void {
    const slot = this.flashHalos.find((h) => !h.active) ?? this.flashHalos[0];
    slot.active = true;
    slot.life = 0;
    slot.maxLife = maxLife;
    slot.startScale = startScale;
    slot.endScale = endScale;
    slot.mat.color.setHex(colorHex);
    slot.mat.opacity = 0.56;
    slot.sprite.position.copy(pos);
    slot.sprite.scale.setScalar(startScale);
    slot.sprite.visible = true;
  }

  private spawnSparkleSprite(
    pos: THREE.Vector3,
    vel: THREE.Vector3,
    baseScale: number,
    maxLife: number,
    kind: 'star' | 'dust' | 'swirl',
    gravity = -1.2,
    drag = 0.96,
    orbitCenter?: THREE.Vector3,
    orbitRadius?: number,
    orbitAngle?: number,
    orbitSpeed?: number
  ): void {
    const mats = kind === 'dust' ? this.glowSpriteMaterials : this.starSpriteMaterials;
    const mat = mats[Math.floor(Math.random() * mats.length)];
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(pos);
    sprite.scale.setScalar(baseScale);

    this.pushParticle({
      obj: sprite,
      kind,
      vel,
      life: 0,
      maxLife,
      baseScale,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: kind === 'dust' ? 12 + Math.random() * 10 : 18 + Math.random() * 14,
      gravity,
      drag,
      orbitCenter,
      orbitRadius,
      orbitAngle,
      orbitSpeed,
    });
  }

  public spawnMagicBurst(pos: THREE.Vector3, count = 28): void {
    const center = pos.clone();
    center.y += 0.65;

    // Expanding glowing magic ring + flash halo
    this.spawnExpandingRing(
      new THREE.Vector3(pos.x, pos.y + 0.08, pos.z),
      0xffe066,
      0.35,
      2.3,
      0.65,
      0,
      0.15,
      2.4
    );
    this.spawnFlashHalo(center, 0xffe89c, 0.5, 2.8, 0.42);

    // Mix of glowing 4-point star sprites + faceted additive crystals + drifting fairy dust
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 1.6 + Math.random() * 3.0;
      const upSpeed = 1.8 + Math.random() * 3.2;

      if (i % 3 === 0) {
        const mat = this.crystalMaterials[i % this.crystalMaterials.length];
        const mesh = new THREE.Mesh(this.burstGeo, mat);
        mesh.position.copy(center);
        const vel = new THREE.Vector3(Math.cos(angle) * speed, upSpeed, Math.sin(angle) * speed);
        this.pushParticle({
          obj: mesh,
          kind: 'crystal',
          vel,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.45,
          baseScale: 0.85 + Math.random() * 0.65,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 16,
          gravity: 5.5,
          drag: 0.97,
        });
      } else {
        const isDust = i % 3 === 2;
        const vel = new THREE.Vector3(
          Math.cos(angle) * speed * (isDust ? 0.65 : 1.05),
          upSpeed * (isDust ? 0.55 : 0.9),
          Math.sin(angle) * speed * (isDust ? 0.65 : 1.05)
        );
        this.spawnSparkleSprite(
          center.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.35)),
          vel,
          isDust ? 0.28 + Math.random() * 0.22 : 0.42 + Math.random() * 0.38,
          isDust ? 1.1 + Math.random() * 0.55 : 0.8 + Math.random() * 0.5,
          isDust ? 'dust' : 'star',
          isDust ? 0.6 : 2.6,
          0.95
        );
      }
    }
  }

  private spawnVortexRingBurst(origin: THREE.Vector3, count = 24): void {
    // Swirling vortex sparkles spiraling upward around the banished monster
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const r = 0.45 + Math.random() * 0.65;
      const startPos = new THREE.Vector3(
        origin.x + Math.cos(a) * r,
        origin.y + 0.15 + Math.random() * 0.6,
        origin.z + Math.sin(a) * r
      );
      this.spawnSparkleSprite(
        startPos,
        new THREE.Vector3(0, 1.8 + Math.random() * 1.9, 0),
        0.38 + Math.random() * 0.34,
        0.9 + Math.random() * 0.45,
        'swirl',
        -0.4,
        0.99,
        origin.clone(),
        r,
        a,
        (Math.random() > 0.5 ? 1 : -1) * (4.8 + Math.random() * 3.5)
      );
    }
  }

  public triggerSpellCastAnim(targetSpotId: string): void {
    this.castAnimTimer = this.castAnimDuration;
    this.castWandSparkleAccum = 0;

    // Ground magic circle under the witch's feet
    this.spawnExpandingRing(
      new THREE.Vector3(this.witchRoot.position.x, 0.08, this.witchRoot.position.z),
      0xd088ff,
      0.35,
      1.75,
      0.75,
      0,
      0.08,
      -3.2
    );

    const spot = this.spots.get(targetSpotId);
    if (!spot) return;

    // Turn witch smoothly toward the banished monster
    const dx = spot.def.position[0] - this.witchRoot.position.x;
    const dz = spot.def.position[2] - this.witchRoot.position.z;
    this.witchFacingAngle = Math.atan2(dx, dz);
    this.witchRoot.rotation.y = this.witchFacingAngle;

    const wandStart = this.getWandTipWorldPos(new THREE.Vector3());
    const monsterTarget = spot.monsterAnchor.position.clone();
    monsterTarget.y += 0.55;

    // Immediate wand-tip burst of glowing stars
    this.spawnFlashHalo(wandStart, 0xffe066, 0.25, 1.45, 0.32);
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.9 + Math.random() * 1.8;
      this.spawnSparkleSprite(
        wandStart.clone(),
        new THREE.Vector3(Math.cos(a) * spd, 0.8 + Math.random() * 1.6, Math.sin(a) * spd),
        0.3 + Math.random() * 0.26,
        0.55 + Math.random() * 0.35,
        'star',
        1.8,
        0.94
      );
    }

    // Launch arcing starlight spell bolt from wand tip to monster
    const boltSprite = new THREE.Sprite(this.starSpriteMaterials[0]);
    boltSprite.position.copy(wandStart);
    boltSprite.scale.setScalar(0.75);
    this.scene.add(boltSprite);
    this.spellBolts.push({
      sprite: boltSprite,
      start: wandStart,
      end: monsterTarget,
      arcHeight: 1.35,
      life: 0,
      duration: 0.24,
      trailAccum: 0,
    });

    // Detach the active monster mesh into our magical banishment animation BEFORE syncActiveMonsters removes it
    if (spot.activeMonsterMesh) {
      const monsterMesh = spot.activeMonsterMesh;
      spot.monsterAnchor.updateMatrixWorld(true);
      const worldPos = new THREE.Vector3();
      const worldQuat = new THREE.Quaternion();
      const worldScale = new THREE.Vector3();
      monsterMesh.getWorldPosition(worldPos);
      monsterMesh.getWorldQuaternion(worldQuat);
      monsterMesh.getWorldScale(worldScale);

      spot.monsterAnchor.remove(monsterMesh);
      spot.activeMonsterMesh = null;
      spot.activeSpecies = null;
      this.applySpotHighlight(spot, 0);

      monsterMesh.position.copy(worldPos);
      monsterMesh.quaternion.copy(worldQuat);
      monsterMesh.scale.copy(worldScale);
      this.scene.add(monsterMesh);

      this.banishingMonsters.push({
        mesh: monsterMesh,
        origin: worldPos.clone(),
        baseScale: worldScale.clone(),
        elapsed: 0,
        delay: 0.22,
        duration: 1.05,
        impactTriggered: false,
        finaleTriggered: false,
        sparkleAccum: 0,
      });
    } else {
      // Fallback burst if monster was already detached
      this.spawnMagicBurst(spot.monsterAnchor.position, 32);
    }
  }

  public triggerPresentDeliveryAnim(targetSpotId: string): void {
    this.castAnimTimer = this.castAnimDuration;
    this.castWandSparkleAccum = 0;

    // Festive golden magic circle under the witch's feet
    this.spawnExpandingRing(
      new THREE.Vector3(this.witchRoot.position.x, 0.08, this.witchRoot.position.z),
      0xffd24c,
      0.35,
      1.8,
      0.75,
      0,
      0.08,
      -3.0
    );

    const spot = this.spots.get(targetSpotId);
    if (!spot) return;

    // Turn witch smoothly toward the family member
    const dx = spot.def.position[0] - this.witchRoot.position.x;
    const dz = spot.def.position[2] - this.witchRoot.position.z;
    this.witchFacingAngle = Math.atan2(dx, dz);
    this.witchRoot.rotation.y = this.witchFacingAngle;

    const wandStart = this.getWandTipWorldPos(new THREE.Vector3());
    const dest = spot.deliveredPresentMesh
      ? spot.deliveredPresentMesh.position.clone()
      : new THREE.Vector3(
          spot.def.position[0] + spot.def.peekOffset[0] * 0.85,
          0.0,
          spot.def.position[2] + spot.def.peekOffset[2] * 0.72
        );

    // Conjure a flying 3D wrapped present from the witch's wand to the family member!
    const presentKey =
      spot.def.presentColor === 'blue'
        ? 'Xmas_present_blue'
        : spot.def.presentColor === 'gold'
          ? 'Xmas_present_gold'
          : 'Xmas_present_red';
    const pTpl = this.furnitureTemplates.get(presentKey);
    if (pTpl) {
      const flyingMesh = pTpl.clone(true);
      flyingMesh.position.copy(wandStart);
      flyingMesh.scale.setScalar(0.35);
      this.scene.add(flyingMesh);
      this.flyingPresents.push({
        mesh: flyingMesh,
        spotId: targetSpotId,
        start: wandStart.clone(),
        end: dest,
        arcHeight: 1.55,
        life: 0,
        duration: 0.48,
        sparkleAccum: 0,
      });
    } else {
      spot.happyAnimTimer = 1.8;
      this.spawnMagicBurst(dest, 34);
    }

    // Immediate wand-tip festive sparkle burst
    this.spawnFlashHalo(wandStart, 0xffe066, 0.25, 1.45, 0.34);
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 0.9 + Math.random() * 1.8;
      this.spawnSparkleSprite(
        wandStart.clone(),
        new THREE.Vector3(Math.cos(a) * spd, 0.8 + Math.random() * 1.6, Math.sin(a) * spd),
        0.3 + Math.random() * 0.26,
        0.55 + Math.random() * 0.35,
        'star',
        1.8,
        0.94
      );
    }
  }

  public spawnShopPurchaseBurst(item: ShopItemDef): void {
    if (item.category === 'home' && item.targetSpotId) {
      const spot = this.spots.get(item.targetSpotId);
      if (spot && spot.def.env === this.currentEnv) {
        this.spawnMagicBurst(spot.furnitureGroup.position, 28);
      }
    } else if (item.gardenPosition && this.currentEnv === 'home') {
      this.spawnMagicBurst(
        new THREE.Vector3(item.gardenPosition[0], item.gardenPosition[1], item.gardenPosition[2]),
        32
      );
    } else if (item.schoolPosition && this.currentEnv === 'school') {
      this.spawnMagicBurst(
        new THREE.Vector3(item.schoolPosition[0], item.schoolPosition[1], item.schoolPosition[2]),
        32
      );
    } else if (item.castlePosition && this.currentEnv === 'castle') {
      this.spawnMagicBurst(
        new THREE.Vector3(item.castlePosition[0], item.castlePosition[1], item.castlePosition[2]),
        34
      );
    }
  }

  public spawnMarketCelebrationBurst(stallId?: MarketStallId): void {
    if (stallId) {
      const stall = this.marketStalls.get(stallId);
      if (stall) {
        this.spawnMagicBurst(stall.interactWorldPos, 28);
        return;
      }
    }
    this.spawnMagicBurst(this.witchRoot.position, 26);
  }

  public moveWitch(vx: number, vz: number, dt: number): void {
    const speed = Math.hypot(vx, vz);
    const activeBounds =
      this.currentEnv === 'school'
        ? this.schoolBounds
        : this.currentEnv === 'castle'
          ? this.castleBounds
          : this.currentEnv === 'market'
            ? this.marketBounds
            : this.currentEnv === 'christmas'
              ? this.christmasBounds
              : this.bounds;

    if (speed > 0.01) {
      let nx = this.witchRoot.position.x + vx * dt;
      let nz = this.witchRoot.position.z + vz * dt;

      nx = Math.max(activeBounds.minX, Math.min(activeBounds.maxX, nx));
      nz = Math.max(activeBounds.minZ, Math.min(activeBounds.maxZ, nz));

      if (this.currentEnv === 'home') {
        const prevX = this.witchRoot.position.x;
        if ((prevX < 7.6 && nx > 7.5) || (prevX > 8.4 && nx < 8.5)) {
          if (nz < -1.65 || nz > 2.45) {
            nx = prevX < 8.0 ? Math.min(nx, 7.48) : Math.max(nx, 8.52);
          }
        }
      }

      if (this.currentEnv === 'castle') {
        // Keep witch cleanly in front of the raised Royal Throne Dais (X: -2.4..+2.4, Z < -3.2)
        if (nx > -2.45 && nx < 2.45 && nz < -3.2) {
          nz = -3.2;
        }
      }

      if (this.currentEnv === 'christmas') {
        // Collide against the central decorated Christmas Tree at (0, -1.25)
        const tdx = nx - 0;
        const tdz = nz - -1.25;
        const tDist = Math.hypot(tdx, tdz);
        const tMin = 1.25 + 0.36;
        if (tDist < tMin && tDist > 0.001) {
          nx = (tdx / tDist) * tMin;
          nz = -1.25 + (tdz / tDist) * tMin;
        }
        // Keep witch in front of the Fireplace hearth
        if (nx > -1.75 && nx < 1.75 && nz < -4.55) {
          nz = -4.55;
        }
      }

      if (this.currentEnv === 'market') {
        // Collide against the 5 market stalls
        for (const stall of this.marketStalls.values()) {
          const sx = stall.def.position[0];
          const sz = stall.def.position[2];
          const dx = nx - sx;
          const dz = nz - sz;
          const dist = Math.hypot(dx, dz);
          const minDist = stall.def.colliderRadius + 0.34;
          if (dist < minDist && dist > 0.001) {
            nx = sx + (dx / dist) * minDist;
            nz = sz + (dz / dist) * minDist;
          }
        }
        // Collide against central town-square fountain at (0, -0.35)
        const fdx = nx - 0;
        const fdz = nz - -0.35;
        const fDist = Math.hypot(fdx, fdz);
        const fMin = 0.92 + 0.34;
        if (fDist < fMin && fDist > 0.001) {
          nx = (fdx / fDist) * fMin;
          nz = -0.35 + (fdz / fDist) * fMin;
        }
      } else {
        for (const spot of this.spots.values()) {
          if (spot.def.env !== this.currentEnv) continue;
          const r = spot.def.colliderRadius;
          if (r <= 0.15) continue;
          const fx = spot.def.position[0];
          const fz = spot.def.position[2];
          const dx = nx - fx;
          const dz = nz - fz;
          const dist = Math.hypot(dx, dz);
          const minDist = r + 0.36;
          if (dist < minDist && dist > 0.001) {
            nx = fx + (dx / dist) * minDist;
            nz = fz + (dz / dist) * minDist;
          }
        }
      }

      this.witchRoot.position.x = nx;
      this.witchRoot.position.z = nz;

      const targetYaw = Math.atan2(vx, vz);
      let diff = targetYaw - this.witchFacingAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.witchFacingAngle += diff * Math.min(1, dt * 12);

      this.walkAnimTime += dt * 10.5;
    } else {
      this.walkAnimTime += dt * 2.0;
    }

    this.witchRoot.rotation.y = this.witchFacingAngle;
    if (this.witchModel) {
      const bob = speed > 0.01 ? Math.abs(Math.sin(this.walkAnimTime)) * 0.11 : Math.sin(this.walkAnimTime) * 0.025;
      this.witchModel.position.y = bob;
      this.witchModel.rotation.z = speed > 0.01 ? Math.sin(this.walkAnimTime) * 0.05 : 0;
    }
    if (this.hatPivot) {
      this.hatPivot.rotation.z = Math.sin(this.walkAnimTime * 0.8) * 0.06;
      this.hatPivot.rotation.x = 0.12;
    }
  }

  public getSpotPosition(spotId: string): THREE.Vector3 | null {
    const spot = this.spots.get(spotId);
    if (!spot) return null;
    return new THREE.Vector3(spot.def.position[0], 0, spot.def.position[2]);
  }

  public getStallInteractPosition(stallId: MarketStallId): THREE.Vector3 | null {
    const stall = this.marketStalls.get(stallId);
    if (!stall) return null;
    return stall.interactWorldPos.clone();
  }

  public getRoyaltyInteractPosition(): THREE.Vector3 {
    return this.royaltyInteractPos.clone();
  }

  public isNearRoyalty(maxDist = 2.55): boolean {
    if (this.currentEnv !== 'castle') return false;
    const d = Math.hypot(
      this.witchRoot.position.x - this.royaltyInteractPos.x,
      this.witchRoot.position.z - this.royaltyInteractPos.z
    );
    return d < maxDist;
  }

  public setRoyaltyHighlighted(highlighted: boolean): void {
    this.royaltyHighlighted = highlighted;
  }

  public setHighlightedStall(stallId: MarketStallId | null): void {
    this.highlightedStallId = stallId;
  }

  public findNearestMarketStall(maxDist = 2.65): MarketStallDef | null {
    if (this.currentEnv !== 'market') return null;
    let best: MarketStallDef | null = null;
    let bestD = maxDist;
    const wx = this.witchRoot.position.x;
    const wz = this.witchRoot.position.z;
    for (const stall of this.marketStalls.values()) {
      const d = Math.hypot(wx - stall.interactWorldPos.x, wz - stall.interactWorldPos.z);
      if (d < bestD) {
        bestD = d;
        best = stall.def;
      }
    }
    return best;
  }

  public findNearestActiveSpot(maxDist = 2.65): VocabSpotDef | null {
    if (this.currentEnv === 'market') return null;
    let best: VocabSpotDef | null = null;
    let bestD = maxDist;
    const wx = this.witchRoot.position.x;
    const wz = this.witchRoot.position.z;
    for (const spot of this.spots.values()) {
      if (spot.def.env !== this.currentEnv) continue;
      if (this.currentEnv !== 'christmas' && !spot.activeSpecies) continue;
      const d = Math.hypot(wx - spot.def.position[0], wz - spot.def.position[2]);
      if (d < bestD) {
        bestD = d;
        best = spot.def;
      }
    }
    return best;
  }

  public pickAtClientCoords(
    clientX: number,
    clientY: number
  ): { spotId?: string; stallId?: MarketStallId; royalty?: boolean; groundPoint?: THREE.Vector3 } {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const hits = this.raycaster.intersectObjects(this.clickableObjects, true);
    for (const h of hits) {
      let cur: THREE.Object3D | null = h.object;
      while (cur) {
        if (this.currentEnv === 'market' && typeof cur.userData.stallId === 'string') {
          return { stallId: cur.userData.stallId as MarketStallId };
        }
        if (this.currentEnv === 'castle' && cur.userData.royalty === true) {
          return { royalty: true };
        }
        if (this.currentEnv !== 'market' && typeof cur.userData.spotId === 'string') {
          const spot = this.spots.get(cur.userData.spotId);
          if (
            spot &&
            spot.def.env === this.currentEnv &&
            (this.currentEnv === 'christmas' || spot.activeSpecies)
          ) {
            return { spotId: cur.userData.spotId };
          }
          break;
        }
        cur = cur.parent;
      }
    }

    if (this.floorPlane) {
      const groundHits = this.raycaster.intersectObject(this.floorPlane, false);
      if (groundHits.length > 0) {
        return { groundPoint: groundHits[0].point.clone() };
      }
    }
    return {};
  }

  public update(dt: number, isTitleScreen: boolean): void {
    this.time += dt;

    // 1. Celebratory Witch Spell-Cast Animation (wand flourish + joyful hop + 360° spin + wand sparkles)
    if (this.castAnimTimer > 0) {
      this.castAnimTimer = Math.max(0, this.castAnimTimer - dt);
      const p = 1 - this.castAnimTimer / this.castAnimDuration; // 0 -> 1

      if (this.wandArmPivot) {
        // Dramatic wand raise & magical figure-eight flourish
        this.wandArmPivot.rotation.x = -0.65 - Math.sin(p * Math.PI * 3) * 0.72 * (1 - p * 0.35);
        this.wandArmPivot.rotation.z = Math.sin(p * Math.PI * 4) * 0.42 * (1 - p);
      }

      if (this.witchModel) {
        // Celebratory magical levitation hop (peaks around p = 0.55)
        const hopPhase = Math.max(0, Math.min(1, (p - 0.16) / 0.68));
        const hopHeight = Math.sin(hopPhase * Math.PI) * 0.48;
        this.witchModel.position.y += hopHeight;

        // Joyful 360° twirl during the hop
        const spinT = Math.max(0, Math.min(1, (p - 0.2) / 0.62));
        const easedSpin = spinT < 0.5 ? 2 * spinT * spinT : 1 - Math.pow(-2 * spinT + 2, 2) / 2;
        this.witchRoot.rotation.y = this.witchFacingAngle + easedSpin * Math.PI * 2;
      }

      if (this.hatPivot) {
        this.hatPivot.rotation.x = 0.12 - Math.sin(p * Math.PI * 2) * 0.18;
        this.hatPivot.rotation.z = Math.sin(p * Math.PI * 4) * 0.16;
      }

      // Wand-tip glow aura & dynamic warm light
      const wandPos = this.getWandTipWorldPos(this.tmpVec);
      const glowEnv = Math.sin(p * Math.PI);
      this.wandAuraSprite.visible = true;
      this.wandAuraSprite.position.copy(wandPos);
      const auraScale = (0.65 + Math.sin(this.time * 28) * 0.16) * (0.5 + glowEnv * 0.9);
      this.wandAuraSprite.scale.setScalar(auraScale);
      this.wandAuraMat.opacity = Math.min(1, glowEnv * 1.25);

      this.wandGlowLight.position.copy(wandPos);
      this.wandGlowLight.intensity = glowEnv * 2.6;

      // Continuous trail of sparkles spraying from the wand tip
      this.castWandSparkleAccum += dt;
      while (this.castWandSparkleAccum >= 0.032) {
        this.castWandSparkleAccum -= 0.032;
        const a = Math.random() * Math.PI * 2;
        const spd = 0.5 + Math.random() * 1.25;
        this.spawnSparkleSprite(
          wandPos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.16, (Math.random() - 0.5) * 0.16, (Math.random() - 0.5) * 0.16)),
          new THREE.Vector3(Math.cos(a) * spd, 0.6 + Math.random() * 1.1, Math.sin(a) * spd),
          0.24 + Math.random() * 0.24,
          0.5 + Math.random() * 0.35,
          Math.random() > 0.35 ? 'star' : 'dust',
          1.1,
          0.95
        );
      }
    } else {
      if (this.wandArmPivot) {
        this.wandArmPivot.rotation.x *= 0.85;
        this.wandArmPivot.rotation.z *= 0.85;
      }
      this.wandAuraSprite.visible = false;
      this.wandGlowLight.intensity *= 0.82;
      if (this.wandGlowLight.intensity < 0.02) this.wandGlowLight.intensity = 0;
    }

    // 2. Update Arcing Spell Bolts
    for (let i = this.spellBolts.length - 1; i >= 0; i--) {
      const b = this.spellBolts[i];
      b.life += dt;
      const t = Math.min(1, b.life / b.duration);
      b.sprite.position.lerpVectors(b.start, b.end, t);
      b.sprite.position.y += Math.sin(t * Math.PI) * b.arcHeight;
      b.sprite.scale.setScalar(0.75 + Math.sin(t * Math.PI) * 0.45);

      b.trailAccum += dt;
      while (b.trailAccum >= 0.014) {
        b.trailAccum -= 0.014;
        this.spawnSparkleSprite(
          b.sprite.position.clone().add(
            new THREE.Vector3((Math.random() - 0.5) * 0.15, (Math.random() - 0.5) * 0.15, (Math.random() - 0.5) * 0.15)
          ),
          new THREE.Vector3((Math.random() - 0.5) * 0.9, 0.3 + Math.random() * 0.8, (Math.random() - 0.5) * 0.9),
          0.26 + Math.random() * 0.22,
          0.42 + Math.random() * 0.25,
          Math.random() > 0.4 ? 'star' : 'dust',
          0.9,
          0.93
        );
      }

      if (t >= 1) {
        this.scene.remove(b.sprite);
        this.spellBolts.splice(i, 1);
      }
    }

    // 3. Update Banishing Monsters (anticipation pop -> levitating vortex spin -> shrink & finale starburst)
    for (let i = this.banishingMonsters.length - 1; i >= 0; i--) {
      const bm = this.banishingMonsters[i];
      bm.elapsed += dt;

      if (bm.elapsed < bm.delay) {
        // Excited anticipation wiggle while spell bolt arcs toward the monster
        const w = bm.elapsed / bm.delay;
        bm.mesh.position.y = bm.origin.y + Math.sin(w * Math.PI * 3) * 0.08;
        bm.mesh.scale.set(
          bm.baseScale.x * (1 + Math.sin(w * Math.PI) * 0.12),
          bm.baseScale.y * (1 - Math.sin(w * Math.PI) * 0.08),
          bm.baseScale.z * (1 + Math.sin(w * Math.PI) * 0.12)
        );
        continue;
      }

      // Impact moment: double expanding magic rings, flash halo, dynamic light pulse, & starburst!
      if (!bm.impactTriggered) {
        bm.impactTriggered = true;
        this.spawnMagicBurst(bm.origin, 34);
        this.spawnVortexRingBurst(bm.origin, 22);
        this.spawnExpandingRing(
          new THREE.Vector3(bm.origin.x, bm.origin.y + 0.12, bm.origin.z),
          0xd088ff,
          0.35,
          2.8,
          0.8,
          0,
          0.12,
          3.2
        );
        this.spawnExpandingRing(
          new THREE.Vector3(bm.origin.x, bm.origin.y + 0.55, bm.origin.z),
          0x6ce5ff,
          0.25,
          2.2,
          0.72,
          0.45,
          1.4,
          -4.2
        );
        this.spellBurstLight.position.set(bm.origin.x, bm.origin.y + 1.1, bm.origin.z);
        this.spellBurstLight.intensity = 3.0;
        this.spellBurstLightTimer = 0.85;
      }

      const p = Math.min(1, (bm.elapsed - bm.delay) / bm.duration);

      // Smooth accelerating spin & helical upward levitation
      bm.mesh.rotation.y += dt * (8 + p * 28);
      bm.mesh.rotation.z = Math.sin(p * Math.PI * 5) * 0.22 * (1 - p);

      const riseY = Math.pow(p, 1.15) * 2.35;
      const swayR = (1 - p) * 0.22;
      bm.mesh.position.set(
        bm.origin.x + Math.cos(p * Math.PI * 6) * swayR,
        bm.origin.y + riseY,
        bm.origin.z + Math.sin(p * Math.PI * 6) * swayR
      );

      // Squash/stretch anticipation pop, then smooth shrink to zero
      let scaleMult = 1;
      if (p < 0.18) {
        scaleMult = 1 + Math.sin((p / 0.18) * Math.PI) * 0.25;
      } else {
        const shrinkT = (p - 0.18) / 0.82;
        scaleMult = Math.max(0.001, Math.pow(1 - shrinkT, 1.45));
      }
      bm.mesh.scale.set(
        bm.baseScale.x * scaleMult,
        bm.baseScale.y * scaleMult * (1 + p * 0.35),
        bm.baseScale.z * scaleMult
      );

      // Continuous twinkling sparkle trail around ascending monster
      bm.sparkleAccum += dt;
      while (bm.sparkleAccum >= 0.036 && p < 0.88) {
        bm.sparkleAccum -= 0.036;
        const a = Math.random() * Math.PI * 2;
        const r = (0.3 + Math.random() * 0.35) * (1 - p * 0.5);
        this.spawnSparkleSprite(
          new THREE.Vector3(
            bm.mesh.position.x + Math.cos(a) * r,
            bm.mesh.position.y + 0.25 + (Math.random() - 0.5) * 0.35,
            bm.mesh.position.z + Math.sin(a) * r
          ),
          new THREE.Vector3(Math.cos(a) * 0.8, 0.5 + Math.random() * 1.1, Math.sin(a) * 0.8),
          0.26 + Math.random() * 0.26,
          0.65 + Math.random() * 0.35,
          Math.random() > 0.4 ? 'star' : 'dust',
          0.8,
          0.95
        );
      }

      // Finale starburst poof right as the monster vanishes into starlight!
      if (!bm.finaleTriggered && p >= 0.82) {
        bm.finaleTriggered = true;
        const poofPos = bm.mesh.position.clone();
        this.spawnFlashHalo(poofPos, 0xffe89c, 0.3, 2.1, 0.42);
        this.spawnExpandingRing(poofPos, 0xffe066, 0.2, 2.0, 0.58, 0.3, 0.3, 4.0);
        for (let k = 0; k < 26; k++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.random() * Math.PI;
          const spd = 1.4 + Math.random() * 2.8;
          this.spawnSparkleSprite(
            poofPos.clone(),
            new THREE.Vector3(
              Math.sin(phi) * Math.cos(theta) * spd,
              Math.cos(phi) * spd * 0.85 + 1.1,
              Math.sin(phi) * Math.sin(theta) * spd
            ),
            0.34 + Math.random() * 0.34,
            0.85 + Math.random() * 0.55,
            k % 3 === 0 ? 'dust' : 'star',
            1.4,
            0.94
          );
        }
      }

      if (p >= 1) {
        this.scene.remove(bm.mesh);
        this.banishingMonsters.splice(i, 1);
      }
    }

    // Fade dynamic spell burst point light
    if (this.spellBurstLightTimer > 0) {
      this.spellBurstLightTimer = Math.max(0, this.spellBurstLightTimer - dt);
      this.spellBurstLight.intensity = (this.spellBurstLightTimer / 0.85) * 3.0;
    } else if (this.spellBurstLight.intensity > 0) {
      this.spellBurstLight.intensity = 0;
    }

    // 4. Update Expanding Magic Rings
    for (const r of this.expandingRings) {
      if (!r.active) continue;
      r.life += dt;
      const t = Math.min(1, r.life / r.maxLife);
      const easeOut = 1 - Math.pow(1 - t, 2.4);
      const sc = r.startScale + (r.endScale - r.startScale) * easeOut;
      r.mesh.scale.setScalar(sc);
      r.mesh.position.y += r.riseSpeed * dt;
      r.mesh.rotation.y += r.spinSpeed * dt;
      r.mat.opacity = Math.max(0, (1 - t) * 0.78);
      if (t >= 1) {
        r.active = false;
        r.mesh.visible = false;
      }
    }

    // 5. Update Impact Flash Halos
    for (const h of this.flashHalos) {
      if (!h.active) continue;
      h.life += dt;
      const t = Math.min(1, h.life / h.maxLife);
      const easeOut = 1 - Math.pow(1 - t, 2);
      h.sprite.scale.setScalar(h.startScale + (h.endScale - h.startScale) * easeOut);
      h.mat.opacity = Math.max(0, Math.pow(1 - t, 1.5) * 0.56);
      if (t >= 1) {
        h.active = false;
        h.sprite.visible = false;
      }
    }

    // 6. Animate peeking monsters, magic rings, beacons, and upgraded furniture crowns
    for (const spot of this.spots.values()) {
      if (spot.activeMonsterMesh) {
        const phase = this.time * 3.6 + spot.def.position[0];
        spot.activeMonsterMesh.position.y = Math.abs(Math.sin(phase)) * 0.22;
        spot.activeMonsterMesh.rotation.y = Math.sin(phase * 0.7) * 0.45;
        const dx = this.witchRoot.position.x - spot.monsterAnchor.position.x;
        const dz = this.witchRoot.position.z - spot.monsterAnchor.position.z;
        spot.monsterAnchor.rotation.y = Math.atan2(dx, dz);

        if (spot.def.env === 'school' && this.currentEnv === 'school') {
          const inBeam = this.isSpotInFlashlight(spot);
          if (inBeam && !spot.revealedByLight && !isTitleScreen && spot.activeSpecies) {
            spot.revealedByLight = true;
            this.onMonsterReveal?.(spot.def.id, spot.activeSpecies);
          } else if (!inBeam && spot.highlightAlpha < 0.08) {
            spot.revealedByLight = false;
          }
          const targetAlpha = inBeam ? 1 : 0;
          const fadeSpeed = inBeam ? 8.0 : 5.5;
          const nextAlpha =
            spot.highlightAlpha + (targetAlpha - spot.highlightAlpha) * Math.min(1, dt * fadeSpeed);
          this.applySpotHighlight(spot, nextAlpha);
        } else if ((spot.def.env === 'home' || spot.def.env === 'castle') && spot.highlightAlpha < 1) {
          this.applySpotHighlight(spot, 1);
        }

        const pulse = 0.92 + Math.sin(this.time * 4.2) * 0.14;
        spot.ringMesh.scale.set(pulse, pulse, 1);
        spot.beaconOrb.position.y = 1.58 + spot.def.peekOffset[1] + Math.sin(this.time * 3.8) * 0.14;
        spot.beaconOrb.rotation.y = this.time * 2.2;
      }
      if (spot.crownGroup) {
        spot.crownGroup.rotation.y = this.time * 1.4;
      }
    }

    // 7. Update all sparkling 3D magic particles (stars, crystals, fairy dust, & swirling vortex)
    for (let i = this.burstParticles.length - 1; i >= 0; i--) {
      const p = this.burstParticles[i];
      p.life += dt;
      const t = Math.min(1, p.life / p.maxLife);

      if (p.kind === 'swirl' && p.orbitCenter && p.orbitRadius !== undefined && p.orbitAngle !== undefined && p.orbitSpeed !== undefined) {
        p.orbitAngle += p.orbitSpeed * dt;
        const radius = p.orbitRadius * (1 + t * 0.55);
        p.obj.position.x = p.orbitCenter.x + Math.cos(p.orbitAngle) * radius;
        p.obj.position.z = p.orbitCenter.z + Math.sin(p.orbitAngle) * radius;
        p.obj.position.y += p.vel.y * dt;
      } else {
        p.vel.y -= p.gravity * dt;
        p.vel.multiplyScalar(Math.pow(p.drag, dt * 60));
        p.obj.position.addScaledVector(p.vel, dt);
      }

      if (p.kind === 'crystal') {
        p.obj.rotation.x += dt * 6.5;
        p.obj.rotation.y += dt * 5.2;
      }

      // Smooth fade-in/out envelope with sparkling star twinkle
      const fadeIn = Math.min(1, t * 7);
      const fadeOut = Math.max(0.001, 1 - Math.pow(t, 1.5));
      const twinkle = 0.7 + 0.3 * Math.sin(this.time * p.twinkleSpeed + p.twinklePhase);
      p.obj.scale.setScalar(p.baseScale * fadeIn * fadeOut * twinkle);

      if (p.life >= p.maxLife) {
        this.scene.remove(p.obj);
        this.burstParticles.splice(i, 1);
      }
    }

    // 8. Update Witch's Nighttime School Flashlight SpotLight
    if (this.currentEnv === 'school') {
      this.witchRoot.updateMatrixWorld(true);
      this.flashlightNozzle.getWorldPosition(this.tmpFlashPos);
      this.flashlightSpotLight.position.copy(this.tmpFlashPos);
      const aimDist = 6.2;
      const yaw = this.witchRoot.rotation.y;
      this.flashlightTarget.position.set(
        this.tmpFlashPos.x + Math.sin(yaw) * aimDist,
        0.35,
        this.tmpFlashPos.z + Math.cos(yaw) * aimDist
      );
      this.flashlightTarget.updateMatrixWorld(true);
      // Gentle subtle flicker for cozy handheld flashlight feel
      this.flashlightSpotLight.intensity = 46 + Math.sin(this.time * 9.5) * 1.6;
    }

    // 8a. Animate Castle King & Queen NPCs + golden audience ring
    if (this.currentEnv === 'castle') {
      if (this.kingMesh) {
        this.kingMesh.position.y = 0.34 + Math.sin(this.time * 2.1) * 0.035;
        this.kingMesh.rotation.y = Math.sin(this.time * 1.1) * 0.14;
      }
      if (this.queenMesh) {
        this.queenMesh.position.y = 0.34 + Math.sin(this.time * 2.1 + 1.1) * 0.035;
        this.queenMesh.rotation.y = Math.sin(this.time * 1.1 + 0.8) * 0.14;
      }
      const targetAlpha = this.royaltyHighlighted ? 1 : 0;
      this.royaltyHighlightAlpha += (targetAlpha - this.royaltyHighlightAlpha) * Math.min(1, dt * 8.5);
      if (this.royaltyRingMesh && this.royaltyRingMat) {
        const sc = 0.96 + Math.sin(this.time * 3.6) * 0.06 + this.royaltyHighlightAlpha * 0.12;
        this.royaltyRingMesh.scale.set(sc, sc, 1);
        this.royaltyRingMat.opacity = 0.42 + 0.52 * this.royaltyHighlightAlpha;
      }
      if (this.royaltyBeaconOrb) {
        this.royaltyBeaconOrb.position.y = 2.35 + Math.sin(this.time * 3.0) * 0.12;
        this.royaltyBeaconOrb.rotation.y = this.time * 2.0;
      }
    }

    // 8b. Animate 3D Market Stalls (glowing highlight rings, floating beacons, & bobbing display monsters)
    if (this.currentEnv === 'market') {
      for (const stall of this.marketStalls.values()) {
        const isHighlighted = this.highlightedStallId === stall.def.id;
        const targetAlpha = isHighlighted ? 1 : 0;
        stall.highlightAlpha += (targetAlpha - stall.highlightAlpha) * Math.min(1, dt * 8.5);

        const basePulse = 0.96 + Math.sin(this.time * 3.4 + stall.def.position[0]) * 0.06;
        const hiPulse = 1.06 + Math.sin(this.time * 6.0) * 0.12;
        const ringScale = basePulse + (hiPulse - basePulse) * stall.highlightAlpha;
        stall.ringMesh.scale.set(ringScale, ringScale, 1);
        stall.ringMat.opacity = 0.36 + 0.58 * stall.highlightAlpha;

        stall.beaconOrb.position.y =
          3.05 + Math.sin(this.time * 3.2 + stall.def.position[0]) * 0.12 + stall.highlightAlpha * 0.12;
        stall.beaconOrb.rotation.y = this.time * (1.8 + stall.highlightAlpha * 2.2);
        stall.beaconOrb.scale.setScalar(0.85 + stall.highlightAlpha * 0.42);
        stall.orbMat.emissiveIntensity = 0.9 + stall.highlightAlpha * 1.4;

        for (let idx = 0; idx < stall.previewMonsters.length; idx++) {
          const pm = stall.previewMonsters[idx];
          pm.position.y = 0.96 + Math.abs(Math.sin(this.time * 3.4 + idx * 1.6)) * 0.12;
          pm.rotation.y = Math.sin(this.time * 1.8 + idx * 2.0) * 0.35;
        }
      }
    }

    // 8c. Animate Christmas Party (gentle snowfall, hearth flicker, flying presents, & happy family reactions)
    if (this.currentEnv === 'christmas') {
      // Cozy fireplace hearth light flicker
      this.xmasHearthLight.intensity = 3.1 + Math.sin(this.time * 7.8) * 0.38 + Math.sin(this.time * 13.4) * 0.22;

      // Gentle falling snowflakes
      if (this.snowPoints && this.snowSpeeds) {
        const posAttr = this.snowPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const count = this.snowSpeeds.length;
        for (let i = 0; i < count; i++) {
          let y = arr[i * 3 + 1] - this.snowSpeeds[i] * dt;
          arr[i * 3] += Math.sin(this.time * 0.8 + i) * 0.18 * dt;
          if (y < 0.05) y = 11.2;
          arr[i * 3 + 1] = y;
        }
        posAttr.needsUpdate = true;
      }

      // Flying 3D presents arcing from the witch to family members
      for (let i = this.flyingPresents.length - 1; i >= 0; i--) {
        const fp = this.flyingPresents[i];
        fp.life += dt;
        const t = Math.min(1, fp.life / fp.duration);
        fp.mesh.position.lerpVectors(fp.start, fp.end, t);
        fp.mesh.position.y += Math.sin(t * Math.PI) * fp.arcHeight;
        fp.mesh.rotation.y += dt * 7.5;
        fp.mesh.scale.setScalar(0.35 + 0.65 * Math.min(1, t * 1.4));

        fp.sparkleAccum += dt;
        while (fp.sparkleAccum >= 0.022) {
          fp.sparkleAccum -= 0.022;
          this.spawnSparkleSprite(
            fp.mesh.position.clone().add(
              new THREE.Vector3((Math.random() - 0.5) * 0.2, 0.2, (Math.random() - 0.5) * 0.2)
            ),
            new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.5 + Math.random() * 0.9, (Math.random() - 0.5) * 0.8),
            0.28 + Math.random() * 0.22,
            0.48 + Math.random() * 0.25,
            'star',
            1.1,
            0.94
          );
        }

        if (t >= 1) {
          this.scene.remove(fp.mesh);
          this.flyingPresents.splice(i, 1);
          const spot = this.spots.get(fp.spotId);
          if (spot) {
            if (spot.deliveredPresentMesh) {
              spot.deliveredPresentMesh.visible = true;
            }
            spot.happyAnimTimer = 1.9;
            this.spawnMagicBurst(fp.end, 36);
            this.spawnExpandingRing(
              new THREE.Vector3(spot.def.position[0], 0.1, spot.def.position[2]),
              0xffd24c,
              0.35,
              2.5,
              0.78,
              0,
              0.12,
              3.0
            );
            this.spellBurstLight.position.set(fp.end.x, 1.2, fp.end.z);
            this.spellBurstLight.intensity = 3.0;
            this.spellBurstLightTimer = 0.85;
          }
        }
      }

      // Family member idle animations, happy celebration jumps, & beacon bobbing
      for (const spot of this.spots.values()) {
        if (spot.def.env !== 'christmas') continue;
        if (spot.happyAnimTimer > 0) {
          spot.happyAnimTimer = Math.max(0, spot.happyAnimTimer - dt);
          const hp = 1 - spot.happyAnimTimer / 1.9;
          const jump = Math.abs(Math.sin(hp * Math.PI * 4)) * 0.34 * (1 - hp * 0.35);
          spot.furnitureGroup.position.y = jump;
          spot.furnitureGroup.rotation.y = spot.def.rotationY + Math.sin(hp * Math.PI * 6) * 0.32;
        } else {
          const idleBob = Math.sin(this.time * 2.2 + spot.def.position[0]) * 0.025;
          spot.furnitureGroup.position.y = idleBob;
          spot.furnitureGroup.rotation.y =
            spot.def.rotationY + Math.sin(this.time * 1.1 + spot.def.position[2]) * 0.08;
        }
        const pulse = 0.94 + Math.sin(this.time * 3.8 + spot.def.position[0]) * 0.09;
        spot.ringMesh.scale.set(pulse, pulse, 1);
        if (spot.beaconOrb.visible) {
          spot.beaconOrb.position.y = 1.88 + Math.sin(this.time * 3.4 + spot.def.position[0]) * 0.13;
          spot.beaconOrb.rotation.y = this.time * 2.2;
        }
      }
    }

    // 9. Smooth camera framing
    if (isTitleScreen) {
      const orbitAngle = Math.sin(this.time * 0.22) * 0.28;
      this.camera.position.set(
        -0.5 + Math.sin(orbitAngle) * 11.5,
        10.5,
        Math.cos(orbitAngle) * 11.8
      );
      this.camera.lookAt(0.2, 0.7, -0.8);
    } else {
      const maxCamX =
        this.currentEnv === 'school' ||
        this.currentEnv === 'castle' ||
        this.currentEnv === 'market' ||
        this.currentEnv === 'christmas'
          ? 4.8
          : 11.4;
      const desiredTarget = new THREE.Vector3(
        Math.max(-4.8, Math.min(maxCamX, this.witchRoot.position.x)),
        0.7,
        Math.max(-3.6, Math.min(3.5, this.witchRoot.position.z))
      );
      this.cameraTarget.lerp(desiredTarget, Math.min(1, dt * 5.5));
      const camPos = new THREE.Vector3(
        this.cameraTarget.x,
        10.4,
        this.cameraTarget.z + 9.2
      );
      this.camera.position.lerp(camPos, Math.min(1, dt * 5.5));
      this.camera.lookAt(this.cameraTarget);
    }
  }

  public render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  public resize(): void {
    const w = window.innerWidth || 1280;
    const h = window.innerHeight || 720;
    this.camera.aspect = w / h;
    this.camera.fov = w < h ? 54 : 44;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }
}
