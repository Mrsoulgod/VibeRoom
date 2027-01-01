import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Compass, Navigation, Play, Pause } from 'lucide-react';
import type { CoderVehicleId } from './CoderVanIllustration.js';

export interface WebGLStopMarker {
  id: string;
  shield: string;
  mile: string;
  title: string;
  builder: string;
  appName: string;
  t: number; // [0..1] along the winding CatmullRomCurve3 road
}

interface Route66WebGLWorldProps {
  stops: WebGLStopMarker[];
  activeStopId: string;
  visitedIds: string[];
  vehicleId: CoderVehicleId;
  heightClassName?: string;
  compactHud?: boolean;
  autoDrive?: boolean;
  onSelectStop?: (stopId: string) => void;
}

/**
 * True Three.js WebGL 3D Roadtrip Engine:
 * - Sculpted GLSL topographic ridge shader in Light Green (#95DF75), Jet Black (#0A0D0B), and Yellow (#FAE03C)
 * - Continuous winding CatmullRomCurve3 asphalt ribbon + dashed yellow center line
 * - Multi-part 3D Camper Bus / Coder Van physically driving & steering from builder to builder along the road
 * - 6 glowing 3D builder stations beside the highway bends + drag orbit camera
 */
export function Route66WebGLWorld({
  stops,
  activeStopId,
  visitedIds,
  vehicleId,
  heightClassName = 'h-[430px] sm:h-[510px]',
  compactHud = false,
  autoDrive = false,
  onSelectStop,
}: Route66WebGLWorldProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [webglReady, setWebglReady] = useState(true);
  const [cruising, setCruising] = useState(autoDrive);
  const [stopLabels, setStopLabels] = useState<
    { id: string; x: number; y: number; visible: boolean }[]
  >([]);

  const dragRef = useRef<{ active: boolean; x: number; y: number; yaw: number; pitch: number }>({
    active: false,
    x: 0,
    y: 0,
    yaw: 0.35,
    pitch: 0.42,
  });

  const activeIdx = Math.max(
    0,
    stops.findIndex((s) => s.id === activeStopId)
  );
  const targetTRef = useRef(stops[activeIdx]?.t ?? 0.08);
  const cruisingRef = useRef(cruising);
  const vehicleRef = useRef(vehicleId);

  useEffect(() => {
    targetTRef.current = stops[activeIdx]?.t ?? 0.08;
  }, [activeIdx, stops]);

  useEffect(() => {
    cruisingRef.current = cruising;
  }, [cruising]);

  useEffect(() => {
    vehicleRef.current = vehicleId;
  }, [vehicleId]);

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setWebglReady(false);
      return;
    }

    const w0 = container.clientWidth || 960;
    const h0 = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(w0, h0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0d0b);
    scene.fog = new THREE.FogExp2(0x0a0d0b, 0.0155);

    const camera = new THREE.PerspectiveCamera(46, w0 / h0, 0.2, 220);

    // Three-point studio + highway lighting
    const ambient = new THREE.AmbientLight(0xd7f5ca, 0.72);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xfae03c, 1.85);
    sunLight.position.set(18, 28, 16);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x95df75, 1.45);
    rimLight.position.set(-22, 14, -18);
    scene.add(rimLight);

    // Winding Route 66 highway spline traversing 6 builder stops
    const roadPoints = [
      new THREE.Vector3(-12, 0.1, 38),
      new THREE.Vector3(-2, 0.1, 25),
      new THREE.Vector3(10, 0.1, 13),
      new THREE.Vector3(-6, 0.1, 0),
      new THREE.Vector3(8, 0.1, -14),
      new THREE.Vector3(-9, 0.1, -28),
      new THREE.Vector3(4, 0.1, -42),
    ];
    const roadCurve = new THREE.CatmullRomCurve3(roadPoints, false, 'catmullrom', 0.45);

    // Sample road X(z) lookup so procedural terrain carves a crisp canyon roadbed
    const roadSamples = roadCurve.getSpacedPoints(160);
    const distToRoad = (x: number, z: number) => {
      let minD = 999;
      for (let i = 0; i < roadSamples.length; i += 2) {
        const p = roadSamples[i]!;
        const dx = x - p.x;
        const dz = z - p.z;
        const d = Math.hypot(dx, dz);
        if (d < minD) minD = d;
      }
      return minD;
    };

    // Sculpted Topographic Canyon Terrain Geometry + Custom Light-Green Contour Shader
    const terrainGeo = new THREE.PlaneGeometry(92, 118, 110, 140);
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const roadD = distToRoad(vx, vz);
      const bank = Math.max(0, roadD - 2.35);
      const ridge =
        Math.pow(Math.min(bank, 14) / 14, 1.4) *
        (4.6 + Math.sin(vx * 0.24) * 1.9 + Math.cos(vz * 0.19) * 1.7);
      const ripples = Math.sin(vx * 0.52 + vz * 0.35) * 0.35 * Math.min(1, bank * 0.35);
      posAttr.setY(i, ridge + ripples - 0.18);
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBusPos: { value: new THREE.Vector3(0, 0, 0) },
        uGreen: { value: new THREE.Color(0x95df75) },
        uYellow: { value: new THREE.Color(0xfae03c) },
        uBlack: { value: new THREE.Color(0x0b0f0c) },
      },
      vertexShader: /* glsl */ `
        varying vec3 vWorld;
        varying vec3 vNormalDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorld = wp.xyz;
          vNormalDir = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uBusPos;
        uniform vec3 uGreen;
        uniform vec3 uYellow;
        uniform vec3 uBlack;
        varying vec3 vWorld;
        varying vec3 vNormalDir;
        void main() {
          float h = max(0.0, vWorld.y);
          // Animated topographic elevation bands + bubbly canyon ripples near the bus
          float contourPhase = h * 3.8 + sin(vWorld.x * 0.18 + uTime * 0.4) * 0.15;
          float contourLine = 1.0 - smoothstep(0.0, 0.11, abs(fract(contourPhase) - 0.5));
          float subContour = 1.0 - smoothstep(0.0, 0.08, abs(fract(h * 11.0) - 0.5));

          float busDist = length(vWorld.xz - uBusPos.xz);
          float pulseWave = smoothstep(10.5, 0.0, abs(busDist - mod(uTime * 5.2, 16.0))) * smoothstep(16.0, 2.0, busDist);
          float halo = smoothstep(9.0, 0.0, busDist);

          vec3 col = mix(uBlack, vec3(0.09, 0.15, 0.10), clamp(h * 0.25, 0.0, 1.0));
          col = mix(col, uGreen * 0.85, contourLine * 0.62);
          col = mix(col, uGreen * 0.42, subContour * 0.22);
          col += uYellow * pulseWave * 0.42;
          col += uGreen * halo * 0.24;

          float distFade = smoothstep(56.0, 18.0, length(vWorld.xz - uBusPos.xz));
          col *= mix(0.45, 1.0, distFade);

          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });

    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrainMesh);

    // Asphalt Winding Highway Ribbon + Yellow Dashed Center Line
    const buildRibbonGeo = (width: number, yOffset: number) => {
      const segs = 200;
      const verts: number[] = [];
      const uvs: number[] = [];
      const indices: number[] = [];
      const up = new THREE.Vector3(0, 1, 0);
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const p = roadCurve.getPointAt(t);
        const tan = roadCurve.getTangentAt(t).normalize();
        const side = new THREE.Vector3().crossVectors(up, tan).normalize().multiplyScalar(width * 0.5);
        verts.push(p.x - side.x, p.y + yOffset, p.z - side.z);
        verts.push(p.x + side.x, p.y + yOffset, p.z + side.z);
        uvs.push(0, t * 34);
        uvs.push(1, t * 34);
        if (i < segs) {
          const base = i * 2;
          indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      g.setIndex(indices);
      g.computeVertexNormals();
      return g;
    };

    const roadGeo = buildRibbonGeo(3.1, 0.04);
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0x151b16,
      roughness: 0.85,
      metalness: 0.05,
    });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    scene.add(roadMesh);

    const borderLeftGeo = buildRibbonGeo(3.38, 0.02);
    const borderMat = new THREE.MeshBasicMaterial({ color: 0x95df75, opacity: 0.5, transparent: true });
    scene.add(new THREE.Mesh(borderLeftGeo, borderMat));

    const centerLineGeo = buildRibbonGeo(0.24, 0.07);
    const centerLineMat = new THREE.ShaderMaterial({
      uniforms: { uYellow: { value: new THREE.Color(0xfae03c) } },
      transparent: true,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uYellow;
        varying vec2 vUv;
        void main() {
          float dash = step(0.45, fract(vUv.y));
          if (dash < 0.5) discard;
          gl_FragColor = vec4(uYellow, 1.0);
        }
      `,
    });
    scene.add(new THREE.Mesh(centerLineGeo, centerLineMat));

    // Build Detailed 3D Retro Camper Bus / Coder Van Mesh Group
    const busGroup = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x95df75, roughness: 0.35, metalness: 0.12 });
    const creamMat = new THREE.MeshStandardMaterial({ color: 0xeff6ea, roughness: 0.45 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfae03c, roughness: 0.3, emissive: 0x3b3100 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0b120e, roughness: 0.15, metalness: 0.4 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x0b0e0c, roughness: 0.8 });

    // Lower chassis
    const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.72, 3.25), bodyMat);
    lowerBody.position.y = 0.65;
    busGroup.add(lowerBody);

    // Upper cabin
    const upperCab = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.62, 2.85), creamMat);
    upperCab.position.set(0, 1.28, -0.1);
    busGroup.add(upperCab);

    // Highway yellow rally stripe around middle
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.59, 0.16, 3.29), yellowMat);
    stripe.position.y = 0.92;
    busGroup.add(stripe);

    // Pop-up camper / laptop sleeper deck on roof
    const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.24, 1.75), yellowMat);
    roofDeck.position.set(0, 1.68, -0.2);
    roofDeck.rotation.x = 0.08;
    busGroup.add(roofDeck);

    // Windshield & side code monitor windows
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.42, 0.08), glassMat);
    windshield.position.set(0, 1.26, 1.32);
    windshield.rotation.x = -0.15;
    busGroup.add(windshield);

    const sideWinL = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.34, 2.2), glassMat);
    sideWinL.position.set(0, 1.27, -0.15);
    busGroup.add(sideWinL);

    // Front glowing yellow headlights + ground beam cone
    const hlGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16);
    hlGeo.rotateX(Math.PI / 2);
    const hlMat = new THREE.MeshBasicMaterial({ color: 0xfae03c });
    [-0.5, 0.5].forEach((hx) => {
      const hl = new THREE.Mesh(hlGeo, hlMat);
      hl.position.set(hx, 0.65, 1.64);
      busGroup.add(hl);
    });

    const beamGeo = new THREE.ConeGeometry(1.4, 5.2, 18, 1, true);
    beamGeo.rotateX(-Math.PI / 2);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfae03c,
      transparent: true,
      opacity: 0.13,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(0, 0.45, 4.15);
    busGroup.add(beam);

    // 4 Rotating Wheels with Yellow Hubcaps
    const wheels: THREE.Group[] = [];
    const tireGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 18);
    tireGeo.rotateZ(Math.PI / 2);
    const hubGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.26, 12);
    hubGeo.rotateZ(Math.PI / 2);
    [
      [-0.76, 0.33, 1.05],
      [0.76, 0.33, 1.05],
      [-0.76, 0.33, -1.05],
      [0.76, 0.33, -1.05],
    ].forEach(([wx, wy, wz]) => {
      const wg = new THREE.Group();
      wg.position.set(wx!, wy!, wz!);
      wg.add(new THREE.Mesh(tireGeo, darkMat));
      wg.add(new THREE.Mesh(hubGeo, yellowMat));
      busGroup.add(wg);
      wheels.push(wg);
    });

    // Subtle point light mounted on the Camper Bus
    const busLight = new THREE.PointLight(0x95df75, 4.5, 14);
    busLight.position.set(0, 2.2, 0.6);
    busGroup.add(busLight);
    scene.add(busGroup);

    // 6 Builder Clinic / Station Beacons placed right alongside the winding road bends
    const beaconEntries = stops.map((s, idx) => {
      const pt = roadCurve.getPointAt(s.t);
      const tan = roadCurve.getTangentAt(s.t).normalize();
      const sideSign = idx % 2 === 0 ? 1 : -1;
      const offset = new THREE.Vector3(-tan.z, 0, tan.x).multiplyScalar(3.3 * sideSign);
      const pos = pt.clone().add(offset);

      const post = new THREE.Group();
      post.position.copy(pos);

      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.25, 0.16, 24),
        new THREE.MeshStandardMaterial({ color: 0x18261b, roughness: 0.7 })
      );
      pad.position.y = 0.08;
      post.add(pad);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.12, 0.08, 10, 32),
        new THREE.MeshBasicMaterial({ color: 0xfae03c })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.18;
      post.add(ring);

      const totem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 2.1, 12),
        darkMat
      );
      totem.position.y = 1.05;
      post.add(totem);

      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 18, 14),
        new THREE.MeshStandardMaterial({
          color: 0x95df75,
          emissive: 0x4ca832,
          emissiveIntensity: 0.9,
        })
      );
      orb.position.y = 2.25;
      post.add(orb);

      scene.add(post);
      return { stop: s, pos, orb, ring };
    });

    // Resize Observer
    const handleResize = () => {
      const rw = container.clientWidth || 960;
      const rh = container.clientHeight || 460;
      camera.aspect = rw / rh;
      camera.updateProjectionMatrix();
      renderer.setSize(rw, rh);
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    ro?.observe(container);
    window.addEventListener('resize', handleResize);

    // Animate loop using THREE.Timer (from threejs-fundamentals)
    const timer = new THREE.Timer();
    timer.connect(document);

    let currentBusT = stops[0]?.t ?? 0.06;
    const lookTarget = new THREE.Vector3();
    const desiredCamPos = new THREE.Vector3();
    const tempVec = new THREE.Vector3();
    let frameCount = 0;

    const animate = () => {
      timer.update();
      const dt = Math.min(0.05, timer.getDelta());
      const elapsed = timer.getElapsed();
      frameCount++;

      // Sync body color live with selected vehicle
      if (vehicleRef.current === 'sprinter') {
        bodyMat.color.setHex(0xb8f09f);
        upperCab.visible = true;
      } else if (vehicleRef.current === 'roadster') {
        bodyMat.color.setHex(0xd4f788);
        upperCab.visible = false;
      } else {
        bodyMat.color.setHex(0x95df75);
        upperCab.visible = true;
      }

      // Advance bus smoothly either in Auto-Cruise or toward the active Stop targetT
      const prevT = currentBusT;
      if (cruisingRef.current) {
        currentBusT = (currentBusT + dt * 0.065) % 0.98;
      } else {
        currentBusT += (targetTRef.current - currentBusT) * Math.min(1, dt * 3.4);
      }
      const busSpeed = Math.abs(currentBusT - prevT) / Math.max(0.001, dt);

      const clampedT = Math.max(0.02, Math.min(0.98, currentBusT));
      const busPos = roadCurve.getPointAt(clampedT);
      const busTan = roadCurve.getTangentAt(clampedT).normalize();
      busGroup.position.copy(busPos);
      busGroup.position.y += Math.sin(elapsed * 8) * Math.min(0.04, busSpeed * 0.25);

      // Orient 3D bus smoothly along highway tangent
      const lookAhead = busPos.clone().add(busTan);
      busGroup.lookAt(lookAhead.x, busPos.y, lookAhead.z);

      wheels.forEach((wg) => {
        wg.children.forEach((child) => {
          child.rotation.x += dt * (2 + busSpeed * 40);
        });
      });

      // Update terrain GLSL uniforms
      const uTime = terrainMat.uniforms.uTime;
      const uBusPos = terrainMat.uniforms.uBusPos;
      if (uTime) uTime.value = elapsed;
      if (uBusPos) (uBusPos.value as THREE.Vector3).copy(busPos);

      // Pulse active stop orbs
      beaconEntries.forEach((b) => {
        const active = Math.abs(b.stop.t - clampedT) < 0.06;
        const s = active ? 1.25 + Math.sin(elapsed * 5) * 0.16 : 0.95;
        b.orb.scale.setScalar(s);
        b.ring.scale.setScalar(active ? 1.3 : 1.0);
      });

      // Smooth cinematic follow camera around the moving 3D Bus
      const yaw = dragRef.current.yaw;
      const pitch = dragRef.current.pitch;
      const dist = 16.5;
      desiredCamPos.set(
        busPos.x + Math.sin(yaw) * Math.cos(pitch) * dist,
        busPos.y + Math.sin(pitch) * dist + 2.2,
        busPos.z + Math.cos(yaw) * Math.cos(pitch) * dist
      );
      camera.position.lerp(desiredCamPos, Math.min(1, dt * 4.5));
      lookTarget.lerp(busPos.clone().add(new THREE.Vector3(0, 1.1, 0)), Math.min(1, dt * 5.2));
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);

      // Project interactive HTML stop pins every 3 frames so HUD stays crisp & cheap
      if (frameCount % 3 === 0) {
        const cw = container.clientWidth || 960;
        const ch = container.clientHeight || 460;
        const projected = beaconEntries.map((b) => {
          tempVec.copy(b.pos).add(new THREE.Vector3(0, 3.0, 0)).project(camera);
          const inFront = tempVec.z > 0 && tempVec.z < 1;
          const px = (tempVec.x * 0.5 + 0.5) * cw;
          const py = (-tempVec.y * 0.5 + 0.5) * ch;
          return {
            id: b.stop.id,
            x: px,
            y: py,
            visible: inFront && px > 40 && px < cw - 40 && py > 58 && py < ch - 20,
          };
        });
        setStopLabels(projected);
      }
    };

    renderer.setAnimationLoop(animate);

    return () => {
      renderer.setAnimationLoop(null);
      timer.dispose();
      ro?.disconnect();
      window.removeEventListener('resize', handleResize);
      terrainGeo.dispose();
      terrainMat.dispose();
      roadGeo.dispose();
      roadMat.dispose();
      borderLeftGeo.dispose();
      borderMat.dispose();
      centerLineGeo.dispose();
      centerLineMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [stops]);

  return (
    <div
      ref={hostRef}
      className={`relative w-full cursor-grab overflow-hidden rounded-3xl border border-[#95DF75]/35 bg-[#0A0D0B] shadow-2xl active:cursor-grabbing ${heightClassName}`}
      onPointerDown={(e) => {
        dragRef.current.active = true;
        dragRef.current.x = e.clientX;
        dragRef.current.y = e.clientY;
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.x;
        const dy = e.clientY - dragRef.current.y;
        dragRef.current.x = e.clientX;
        dragRef.current.y = e.clientY;
        dragRef.current.yaw += dx * 0.006;
        dragRef.current.pitch = Math.max(0.18, Math.min(0.85, dragRef.current.pitch + dy * 0.004));
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onPointerLeave={() => {
        dragRef.current.active = false;
      }}
    >
      {!webglReady && (
        <div className="flex h-full items-center justify-center p-6 text-center font-mono text-xs text-[#95DF75]">
          WebGL preview unavailable on this device — use the winding road controls below.
        </div>
      )}

      {/* Top Overlay Controls */}
      <div className="pointer-events-none absolute left-4 right-4 top-4 z-20 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#95DF75]/50 bg-[#0A0D0B]/90 px-3 py-1 font-bold text-[#95DF75] backdrop-blur-sm">
            <Compass className="h-3.5 w-3.5" /> WEBGL 3D BUS ROUTE · DRAG ORBIT
          </span>
          {!compactHud && (
            <span className="rounded-full border border-[#FAE03C]/35 bg-[#0A0D0B]/85 px-2.5 py-1 text-[#FAE03C]">
              {visitedIds.length}/{stops.length} Stops Visited
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setCruising((c) => !c);
          }}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border-2 border-[#0A0D0B] bg-[#FAE03C] px-3.5 py-1 font-black text-[#0A0D0B] shadow transition hover:scale-105"
        >
          {cruising ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {cruising ? 'PARK AT ACTIVE BUILDER' : 'AUTO-DRIVE ROUTE'}
        </button>
      </div>

      {/* Projected 3D Builder Milepost Shields */}
      {stopLabels.map((lbl) => {
        if (!lbl.visible) return null;
        const stop = stops.find((s) => s.id === lbl.id);
        if (!stop) return null;
        const active = stop.id === activeStopId;
        const unlocked = visitedIds.includes(stop.id);
        return (
          <button
            key={stop.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCruising(false);
              onSelectStop?.(stop.id);
            }}
            style={{
              left: `${lbl.x}px`,
              top: `${lbl.y}px`,
              transform: 'translate(-50%, -100%)',
            }}
            className={`absolute z-10 flex items-center gap-1.5 rounded-full border-2 px-2.5 py-1 font-mono text-[10px] font-black shadow-lg transition-transform hover:scale-105 ${
              active
                ? 'border-[#0A0D0B] bg-[#FAE03C] text-[#0A0D0B]'
                : unlocked
                  ? 'border-[#95DF75] bg-[#142318]/95 text-[#95DF75]'
                  : 'border-[#EFF6EA]/35 bg-[#0A0D0B]/90 text-[#EFF6EA]'
            }`}
          >
            <Navigation className="h-2.5 w-2.5 shrink-0" />
            <span>{stop.shield}</span>
            {!compactHud && (
              <span className="hidden font-sans font-bold sm:inline">{stop.appName}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
