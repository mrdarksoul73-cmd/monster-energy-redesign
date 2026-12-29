import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export class HeroCanViewer {
  constructor(canvas, flavors, { reducedMotion = false } = {}) {
    this.canvas = canvas;
    this.flavors = flavors;
    this.reducedMotion = reducedMotion;
    this.cache = new Map();
    this.activeId = null;
    this.activeGroup = null;
    this.spinOffset = 0;
    this.spinVel = 0;
    this.isDragging = false;
    this.lastX = 0;
    this.mouseX = 0;
    this.mouseY = 0;
    this.scrollProgress = 0;
    this.transitionAngle = 0;
    this.transitionScale = 1;
    this.rafId = null;
    this.clock = new THREE.Clock();

    this.initScene();
    this.bindEvents();
    this.loadFlavor(flavors[0].id);
    // Preload remaining 4 cans smoothly in the background
    setTimeout(() => {
      flavors.slice(1).forEach((f) => this.preload(f));
    }, 600);
    this.start();
  }

  initScene() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();

    // Studio IBL environment for crisp metallic PBR reflections across all 5 cans
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTex;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    this.camera.position.set(0, 0, 9.2);

    // Three-point studio lighting complementing RoomEnvironment
    const hemi = new THREE.HemisphereLight(0xffffff, 0xfef7e6, 0.85);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffaf0, 1.85);
    key.position.set(-4.5, 5.5, 6.5);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0xeef6ff, 1.25);
    rim.position.set(5.5, 1.8, -3.5);
    this.scene.add(rim);

    const fill = new THREE.DirectionalLight(0xffeedd, 0.65);
    fill.position.set(4, -2.5, 4);
    this.scene.add(fill);

    this.stageGroup = new THREE.Group();
    this.scene.add(this.stageGroup);

    this.loader = new GLTFLoader();
    this.resize();
  }

  preload(flavor) {
    if (this.cache.has(flavor.id)) return this.cache.get(flavor.id);
    const p = new Promise((resolve, reject) => {
      this.loader.load(
        flavor.glb,
        (gltf) => {
          const root = gltf.scene;
          // Auto-center and normalize exact height across all cans
          const box = new THREE.Box3().setFromObject(root);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const scale = 3.55 / Math.max(size.y, 0.001);
          root.scale.setScalar(scale);
          root.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

          // Rotate wrapper so front M claw (-X in GLTF) faces dead-center +Z camera
          const pivot = new THREE.Group();
          pivot.add(root);
          pivot.rotation.y = Math.PI / 2;

          root.traverse((obj) => {
            if (obj.isMesh && obj.material) {
              obj.material.envMapIntensity = flavor.id === 'white-monster' ? 0.95 : 1.15;
              obj.material.needsUpdate = true;
            }
          });

          const holder = new THREE.Group();
          holder.add(pivot);
          resolve(holder);
        },
        undefined,
        reject
      );
    });
    this.cache.set(flavor.id, p);
    return p;
  }

  async loadFlavor(id, direction = 1) {
    if (this.activeId === id) return;
    const flavor = this.flavors.find((f) => f.id === id);
    if (!flavor) return;
    this.activeId = id;

    // Kick quick outgoing anticipation
    const outgoing = this.activeGroup;
    const incoming = await this.preload(flavor);
    if (this.activeId !== id) return; // stale request

    if (outgoing) {
      this.stageGroup.remove(outgoing);
    }
    this.activeGroup = incoming;
    this.stageGroup.add(incoming);

    // Smooth spin-in flourish that decays cleanly back to exact 0° dead-center
    this.spinOffset = 0;
    this.spinVel = 0;
    this.transitionAngle = direction * (this.reducedMotion ? 0 : -Math.PI * 0.72);
    this.transitionScale = this.reducedMotion ? 1 : 0.86;
  }

  setScrollProgress(p) {
    this.scrollProgress = Math.max(0, Math.min(1, p));
  }

  bindEvents() {
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);

    this._onPointerDown = (e) => {
      this.isDragging = true;
      this.lastX = e.clientX;
      this.spinVel = 0;
      this.canvas.setPointerCapture?.(e.pointerId);
    };
    this._onPointerMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouseX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      this.mouseY = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastX;
      this.lastX = e.clientX;
      this.spinOffset += dx * 0.011;
      this.spinVel = dx * 0.0045;
    };
    this._onPointerUp = () => {
      this.isDragging = false;
    };
    this._onWindowMove = (e) => {
      if (this.isDragging) return;
      this.mouseX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      this.mouseY = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    };

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    this.canvas.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    window.addEventListener('pointermove', this._onWindowMove, { passive: true });
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      cancelAnimationFrame(this.rafId);
    });
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(parent.clientWidth, 100);
    const h = Math.max(parent.clientHeight, 100);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  start() {
    const tick = () => {
      this.rafId = requestAnimationFrame(tick);
      const t = this.clock.getElapsedTime();

      if (!this.isDragging) {
        this.spinOffset += this.spinVel;
        this.spinVel *= 0.92;
      }
      this.transitionAngle *= 0.88;
      this.transitionScale += (1 - this.transitionScale) * 0.14;

      const swayY = this.reducedMotion ? 0 : Math.sin(t * 0.95) * 0.18;
      const floatY = this.reducedMotion ? 0 : Math.sin(t * 1.4) * 0.08;
      const tiltX = this.reducedMotion ? 0.06 : 0.06 + this.mouseY * 0.08 + this.scrollProgress * 0.28;
      const tiltZ = this.reducedMotion ? -0.05 : -0.05 + this.mouseX * 0.045 - this.scrollProgress * 0.14;

      if (this.stageGroup) {
        this.stageGroup.rotation.y = this.spinOffset + this.transitionAngle + swayY + this.mouseX * 0.18 + this.scrollProgress * 1.1;
        this.stageGroup.rotation.x += (tiltX - this.stageGroup.rotation.x) * 0.08;
        this.stageGroup.rotation.z += (tiltZ - this.stageGroup.rotation.z) * 0.08;
        this.stageGroup.position.y = floatY - this.scrollProgress * 0.45;
        const sc = this.transitionScale * (1 - this.scrollProgress * 0.08);
        this.stageGroup.scale.setScalar(sc);
      }

      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }

  destroy() {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointerup', this._onPointerUp);
    window.removeEventListener('pointermove', this._onWindowMove);
    this.envTex?.dispose();
    this.renderer.dispose();
  }
}
