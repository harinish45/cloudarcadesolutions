import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { ArcadeLab } from "../data/arcadeData";

interface LabNodeVisual {
  lab: ArcadeLab;
  group: THREE.Group;
  coreMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  angle: number;
}

export class NebulaCanvas {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private labNodes: LabNodeVisual[] = [];
  private coreGroup = new THREE.Group();
  private nebulaPoints: THREE.Points | null = null;
  private pulsePacket: THREE.Mesh;
  private linkLines: THREE.Line[] = [];
  private selectedLabId: string;
  private completedIds: Set<string>;
  private autoOrbit = true;
  private reducedMotion = false;
  private animId = 0;
  private resizeObserver: ResizeObserver;
  private onSelectLab: (labId: string) => void;
  private clock = new THREE.Clock();

  constructor(
    container: HTMLElement,
    labs: ArcadeLab[],
    initialLabId: string,
    completedIds: Set<string>,
    onSelectLab: (labId: string) => void
  ) {
    this.container = container;
    this.selectedLabId = initialLabId;
    this.completedIds = completedIds;
    this.onSelectLab = onSelectLab;
    this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x050816, 0.022);

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 300);
    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 140);
    this.camera.position.set(0, 7.5, 14.5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(width, height);
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 7;
    this.controls.maxDistance = 26;
    this.controls.autoRotate = !this.reducedMotion;
    this.controls.autoRotateSpeed = 0.55;

    this.addLights();
    this.buildNebulaParticles();
    this.buildArcadeCore();
    this.buildLabConstellation(labs);

    const pulseGeo = new THREE.SphereGeometry(0.14, 16, 16);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    this.pulsePacket = new THREE.Mesh(pulseGeo, pulseMat);
    this.scene.add(this.pulsePacket);

    this.renderer.domElement.addEventListener("pointerdown", this.handlePointerDown);
    this.renderer.domElement.addEventListener("pointermove", this.handlePointerMove);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);

    this.updateSelectionVisuals();
    this.animate();
  }

  private addLights(): void {
    const ambient = new THREE.AmbientLight(0x9ab8ff, 0.75);
    const key = new THREE.PointLight(0x4285f4, 28, 35);
    key.position.set(0, 2, 0);
    const rim = new THREE.DirectionalLight(0x34a853, 1.4);
    rim.position.set(8, 10, -6);
    this.scene.add(ambient, key, rim);
  }

  private buildNebulaParticles(): void {
    const count = 950;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color("#4285f4"),
      new THREE.Color("#34a853"),
      new THREE.Color("#fbbc05"),
      new THREE.Color("#ea4335"),
      new THREE.Color("#38bdf8")
    ];

    for (let i = 0; i < count; i++) {
      const r = 6 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const y = (Math.random() - 0.5) * 9.5;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(theta) * r;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.11,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    });
    this.nebulaPoints = new THREE.Points(geo, mat);
    this.scene.add(this.nebulaPoints);
  }

  private buildArcadeCore(): void {
    const innerGeo = new THREE.IcosahedronGeometry(1.15, 1);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x1e3a8a,
      emissive: 0x4285f4,
      emissiveIntensity: 0.9,
      roughness: 0.25,
      metalness: 0.7
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);

    const wireGeo = new THREE.IcosahedronGeometry(1.55, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      wireframe: true,
      transparent: true,
      opacity: 0.48
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);

    const gcpColors = [0x4285f4, 0xea4335, 0xfbbc05, 0x34a853];
    gcpColors.forEach((hex, idx) => {
      const sat = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 16, 16),
        new THREE.MeshBasicMaterial({ color: hex })
      );
      const a = (idx * Math.PI) / 2;
      sat.position.set(Math.cos(a) * 2.15, Math.sin(a * 2) * 0.45, Math.sin(a) * 2.15);
      this.coreGroup.add(sat);
    });

    this.coreGroup.add(innerMesh, wireMesh);
    this.scene.add(this.coreGroup);
  }

  private buildLabConstellation(labs: ArcadeLab[]): void {
    const radiiSeen = new Set<number>();
    labs.forEach((lab, idx) => {
      const roundedR = Math.round(lab.orbitRadius * 2) / 2;
      if (!radiiSeen.has(roundedR)) {
        radiiSeen.add(roundedR);
        const orbitGeo = new THREE.RingGeometry(lab.orbitRadius - 0.018, lab.orbitRadius + 0.018, 72);
        const orbitMat = new THREE.MeshBasicMaterial({
          color: 0x3b82f6,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.16
        });
        const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
        orbitRing.rotation.x = Math.PI / 2;
        this.scene.add(orbitRing);
      }

      const group = new THREE.Group();
      const color = new THREE.Color(lab.color);
      const coreMesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.38, 1),
        new THREE.MeshStandardMaterial({
          color,
          emissive: color,
          emissiveIntensity: 0.6,
          roughness: 0.25,
          metalness: 0.55
        })
      );
      coreMesh.userData = { labId: lab.id };

      const ringMesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.58, 0.032, 10, 32),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5 })
      );
      ringMesh.rotation.x = Math.PI / 2.3;

      group.add(coreMesh, ringMesh);
      const yOffset = ((idx % 3) - 1) * 0.65;
      group.position.set(
        Math.cos(lab.phase) * lab.orbitRadius,
        yOffset,
        Math.sin(lab.phase) * lab.orbitRadius
      );
      this.scene.add(group);

      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        group.position.clone()
      ]);
      const lineMat = new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.22
      });
      const line = new THREE.Line(lineGeo, lineMat);
      this.scene.add(line);
      this.linkLines.push(line);

      this.labNodes.push({
        lab,
        group,
        coreMesh,
        ringMesh,
        angle: lab.phase
      });
    });
  }

  public setSelectedLab(labId: string): void {
    this.selectedLabId = labId;
    this.updateSelectionVisuals();
  }

  public setCompletedLabs(completed: Set<string>): void {
    this.completedIds = completed;
    this.updateSelectionVisuals();
  }

  public setAutoOrbit(enabled: boolean): void {
    this.autoOrbit = enabled;
    this.controls.autoRotate = enabled && !this.reducedMotion;
  }

  private updateSelectionVisuals(): void {
    this.labNodes.forEach((node, idx) => {
      const isSelected = node.lab.id === this.selectedLabId;
      const isDone = this.completedIds.has(node.lab.id);
      const scale = isSelected ? 1.42 : isDone ? 1.15 : 1.0;
      node.group.scale.setScalar(scale);

      const mat = node.coreMesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = isSelected ? 1.35 : isDone ? 0.95 : 0.45;

      const lineMat = this.linkLines[idx].material as THREE.LineBasicMaterial;
      lineMat.opacity = isSelected ? 0.8 : isDone ? 0.45 : 0.16;
    });
  }

  private updatePointer(event: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handlePointerMove = (event: PointerEvent): void => {
    this.updatePointer(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const meshes = this.labNodes.map((n) => n.coreMesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    this.renderer.domElement.style.cursor = hits.length > 0 ? "pointer" : "grab";
  };

  private handlePointerDown = (event: PointerEvent): void => {
    this.updatePointer(event);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const meshes = this.labNodes.map((n) => n.coreMesh);
    const hits = this.raycaster.intersectObjects(meshes, false);
    if (hits.length > 0) {
      const hitId = hits[0].object.userData.labId as string | undefined;
      if (hitId) {
        this.selectedLabId = hitId;
        this.updateSelectionVisuals();
        this.onSelectLab(hitId);
      }
    }
  };

  private handleResize(): void {
    const width = Math.max(this.container.clientWidth, 300);
    const height = Math.max(this.container.clientHeight, 300);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private animate = (): void => {
    this.animId = requestAnimationFrame(this.animate);
    const delta = Math.min(this.clock.getDelta(), 0.05);
    const elapsed = this.clock.elapsedTime;

    if (!this.reducedMotion) {
      this.coreGroup.rotation.y += delta * 0.42;
      this.coreGroup.rotation.x = Math.sin(elapsed * 0.4) * 0.14;
      if (this.nebulaPoints) {
        this.nebulaPoints.rotation.y += delta * 0.03;
      }

      this.labNodes.forEach((node, idx) => {
        if (this.autoOrbit) {
          node.angle += delta * node.lab.orbitSpeed;
        }
        const yOffset = ((idx % 3) - 1) * 0.65 + Math.sin(elapsed * 1.4 + idx) * 0.16;
        node.group.position.set(
          Math.cos(node.angle) * node.lab.orbitRadius,
          yOffset,
          Math.sin(node.angle) * node.lab.orbitRadius
        );
        node.coreMesh.rotation.y += delta * 0.9;
        node.ringMesh.rotation.z += delta * 0.6;

        const posAttr = this.linkLines[idx].geometry.getAttribute("position") as THREE.BufferAttribute;
        posAttr.setXYZ(1, node.group.position.x, node.group.position.y, node.group.position.z);
        posAttr.needsUpdate = true;
      });
    }

    const activeNode = this.labNodes.find((n) => n.lab.id === this.selectedLabId) ?? this.labNodes[0];
    if (activeNode) {
      const t = this.reducedMotion ? 0.55 : (elapsed * 0.65) % 1;
      this.pulsePacket.position.lerpVectors(new THREE.Vector3(0, 0, 0), activeNode.group.position, t);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };

  public dispose(): void {
    cancelAnimationFrame(this.animId);
    this.resizeObserver.disconnect();
    this.renderer.domElement.removeEventListener("pointerdown", this.handlePointerDown);
    this.renderer.domElement.removeEventListener("pointermove", this.handlePointerMove);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
