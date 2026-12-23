import * as THREE from 'three';

export interface PreviewOptions {
  isMonster?: boolean;
  colorTint?: number;
  colorMetallic?: boolean;
}

/**
 * Lightweight single-context offscreen Three.js thumbnail renderer.
 * Renders studio-lit transparent PNG snapshots of 3D monster and furniture templates
 * and caches them by key so UI cards and modals incur zero per-frame WebGL cost.
 */
export class ModelPreviewRenderer {
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private stageGroup = new THREE.Group();
  private cache = new Map<string, string>();
  private readonly size = 192;

  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.05, 50);

    // Warm 3-point storybook studio lighting
    const hemi = new THREE.HemisphereLight(0xfffaf0, 0xcab6e8, 1.75);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff5e0, 2.35);
    key.position.set(3.5, 5.5, 4.5);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0xb8d4ff, 0.95);
    rim.position.set(-4.0, 3.0, -3.5);
    this.scene.add(rim);

    this.scene.add(this.stageGroup);

    try {
      const canvas = document.createElement('canvas');
      canvas.width = this.size;
      canvas.height = this.size;
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
      });
      this.renderer.setPixelRatio(1);
      this.renderer.setSize(this.size, this.size, false);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.AgXToneMapping;
      this.renderer.toneMappingExposure = 1.12;
      this.renderer.setClearColor(0x000000, 0);
    } catch {
      this.renderer = null;
    }
  }

  public getCached(cacheKey: string): string | null {
    return this.cache.get(cacheKey) ?? null;
  }

  public renderPreview(
    template: THREE.Object3D,
    cacheKey: string,
    options: PreviewOptions = {}
  ): string | null {
    const existing = this.cache.get(cacheKey);
    if (existing) return existing;
    if (!this.renderer) return null;

    // Clear previous staged model
    while (this.stageGroup.children.length > 0) {
      this.stageGroup.remove(this.stageGroup.children[0]);
    }

    const clone = template.clone(true);
    if (options.colorTint !== undefined) {
      const tint = new THREE.Color(options.colorTint);
      const tintMat = (src: THREE.Material): THREE.Material => {
        if (!(src instanceof THREE.MeshStandardMaterial)) return src;
        const mat = src.clone();
        mat.map = null;
        mat.color.copy(tint);
        if (options.colorMetallic) {
          mat.metalness = 0.32;
          mat.roughness = 0.26;
          mat.emissive.copy(tint);
          mat.emissiveIntensity = 0.22;
        } else {
          mat.roughness = Math.min(mat.roughness, 0.55);
          mat.emissive.copy(tint);
          mat.emissiveIntensity = options.colorTint === 0xffffff ? 0.14 : 0.08;
        }
        mat.needsUpdate = true;
        return mat;
      };
      clone.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          if (Array.isArray(obj.material)) {
            obj.material = obj.material.map(tintMat);
          } else {
            obj.material = tintMat(obj.material);
          }
        }
      });
    }
    clone.position.set(0, 0, 0);
    clone.rotation.set(0, 0, 0);
    clone.scale.set(1, 1, 1);
    clone.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(clone);
    if (box.isEmpty()) return null;

    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    clone.position.sub(center);

    this.stageGroup.add(clone);
    clone.updateMatrixWorld(true);

    const maxHoriz = Math.max(size.x, size.z, 0.01);
    const isFlat = !options.isMonster && size.y < maxHoriz * 0.28;

    // Choose a flattering showcase angle per object shape
    const elevRad = options.isMonster
      ? THREE.MathUtils.degToRad(15)
      : isFlat
        ? THREE.MathUtils.degToRad(48)
        : THREE.MathUtils.degToRad(24);
    const yawRad = options.isMonster
      ? THREE.MathUtils.degToRad(18)
      : isFlat
        ? THREE.MathUtils.degToRad(26)
        : THREE.MathUtils.degToRad(32);

    // Frame tightly using projected extents
    const sphere = new THREE.Sphere();
    box.getBoundingSphere(sphere);
    const radius = Math.max(sphere.radius, 0.15);
    const halfFov = THREE.MathUtils.degToRad(this.camera.fov * 0.5);
    const padding = options.isMonster ? 1.06 : isFlat ? 1.12 : 1.08;
    const dist = (radius / Math.sin(halfFov)) * padding;

    const cosElev = Math.cos(elevRad);
    this.camera.position.set(
      dist * Math.sin(yawRad) * cosElev,
      dist * Math.sin(elevRad),
      dist * Math.cos(yawRad) * cosElev
    );
    this.camera.lookAt(0, 0, 0);
    this.camera.near = Math.max(0.02, dist - radius * 3);
    this.camera.far = dist + radius * 4;
    this.camera.updateProjectionMatrix();

    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);

    const dataUrl = this.renderer.domElement.toDataURL('image/png');
    this.stageGroup.remove(clone);
    this.cache.set(cacheKey, dataUrl);
    return dataUrl;
  }
}
