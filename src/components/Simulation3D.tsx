import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GeometryState, CalculationResult } from '../types';

interface Simulation3DProps {
  state: GeometryState;
  calc: CalculationResult;
  onChangeFoldAngle: (angle: number | ((prev: number) => number)) => void;
  onTogglePlayFold: () => void;
}

export const Simulation3D: React.FC<Simulation3DProps> = ({
  state,
  calc,
  onChangeFoldAngle,
  onTogglePlayFold,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    baseMesh: THREE.Mesh;
    frontFlapPivot: THREE.Group;
    frontFlapMesh: THREE.Mesh;
    backFlapPivot: THREE.Group;
    backFlapMesh: THREE.Mesh;
    rightFlapPivot: THREE.Group;
    rightFlapMesh: THREE.Mesh;
    leftFlapPivot: THREE.Group;
    leftFlapMesh: THREE.Mesh;
    waterMesh: THREE.Mesh;
    edgeLines: THREE.LineSegments;
    dimensionLines: THREE.Group;
  } | null>(null);

  const isDraggingRef = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const cameraOrbit = useRef({ radius: 14, theta: Math.PI / 4, phi: Math.PI / 3 });

  const { foldAngle, isPlayingFold, autoRotate3D, showWaterVolume, showDimensions } = state;
  const { baseSide: b, height: h } = calc;

  // Initialize Three.js scene once
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth || 440;
    const height = container.clientHeight || 380;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc); // slate-50

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    const updateCameraPos = () => {
      const { radius, theta, phi } = cameraOrbit.current;
      camera.position.x = radius * Math.sin(phi) * Math.sin(theta);
      camera.position.y = radius * Math.cos(phi);
      camera.position.z = radius * Math.sin(phi) * Math.cos(theta);
      camera.lookAt(0, 1.2, 0);
    };
    updateCameraPos();

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight.position.set(12, 20, 10);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.4);
    fillLight.position.set(-10, 8, -10);
    scene.add(fillLight);

    // Floor shadow receiver grid
    const grid = new THREE.GridHelper(20, 20, 0xcbd5e1, 0xe2e8f0);
    grid.position.y = -0.01;
    scene.add(grid);

    // Box Materials
    const baseMaterial = new THREE.MeshStandardMaterial({
      color: 0x166534, // deep forest green
      roughness: 0.35,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });

    const flapMaterial = new THREE.MeshStandardMaterial({
      color: 0x22c55e, // vibrant emerald green
      roughness: 0.4,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });

    // Central Base Mesh (lying in XZ plane)
    const baseGeo = new THREE.PlaneGeometry(1, 1);
    baseGeo.rotateX(-Math.PI / 2); // lie flat
    const baseMesh = new THREE.Mesh(baseGeo, baseMaterial);
    baseMesh.receiveShadow = true;
    scene.add(baseMesh);

    // Front Flap Pivot (+Z edge)
    const frontFlapPivot = new THREE.Group();
    scene.add(frontFlapPivot);
    const frontFlapGeo = new THREE.PlaneGeometry(1, 1);
    frontFlapGeo.rotateX(-Math.PI / 2);
    frontFlapGeo.translate(0, 0, 0.5); // shift center so edge is at pivot (0,0,0)
    const frontFlapMesh = new THREE.Mesh(frontFlapGeo, flapMaterial);
    frontFlapMesh.castShadow = true;
    frontFlapPivot.add(frontFlapMesh);

    // Back Flap Pivot (-Z edge)
    const backFlapPivot = new THREE.Group();
    scene.add(backFlapPivot);
    const backFlapGeo = new THREE.PlaneGeometry(1, 1);
    backFlapGeo.rotateX(-Math.PI / 2);
    backFlapGeo.translate(0, 0, -0.5);
    const backFlapMesh = new THREE.Mesh(backFlapGeo, flapMaterial);
    backFlapMesh.castShadow = true;
    backFlapPivot.add(backFlapMesh);

    // Right Flap Pivot (+X edge)
    const rightFlapPivot = new THREE.Group();
    scene.add(rightFlapPivot);
    const rightFlapGeo = new THREE.PlaneGeometry(1, 1);
    rightFlapGeo.rotateX(-Math.PI / 2);
    rightFlapGeo.translate(0.5, 0, 0);
    const rightFlapMesh = new THREE.Mesh(rightFlapGeo, flapMaterial);
    rightFlapMesh.castShadow = true;
    rightFlapPivot.add(rightFlapMesh);

    // Left Flap Pivot (-X edge)
    const leftFlapPivot = new THREE.Group();
    scene.add(leftFlapPivot);
    const leftFlapGeo = new THREE.PlaneGeometry(1, 1);
    leftFlapGeo.rotateX(-Math.PI / 2);
    leftFlapGeo.translate(-0.5, 0, 0);
    const leftFlapMesh = new THREE.Mesh(leftFlapGeo, flapMaterial);
    leftFlapMesh.castShadow = true;
    leftFlapPivot.add(leftFlapMesh);

    // Water / Translucent Volume Mesh
    const waterGeo = new THREE.BoxGeometry(1, 1, 1);
    const waterMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transmission: 0.75,
      opacity: 0.7,
      transparent: true,
      roughness: 0.1,
      ior: 1.33,
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    scene.add(waterMesh);

    // Wireframe edge outlines for high legibility
    const edgeGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x0284c7, linewidth: 2 });
    const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
    scene.add(edgeLines);

    // Dimension helper lines group
    const dimensionLines = new THREE.Group();
    scene.add(dimensionLines);

    sceneRef.current = {
      scene,
      camera,
      renderer,
      baseMesh,
      frontFlapPivot,
      frontFlapMesh,
      backFlapPivot,
      backFlapMesh,
      rightFlapPivot,
      rightFlapMesh,
      leftFlapPivot,
      leftFlapMesh,
      waterMesh,
      edgeLines,
      dimensionLines,
    };

    // Resize observer
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      if (autoRotate3D && !isDraggingRef.current) {
        cameraOrbit.current.theta += 0.006;
        updateCameraPos();
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Update Geometry and Flap Rotations when state or calc changes
  useEffect(() => {
    if (!sceneRef.current) return;
    const {
      baseMesh,
      frontFlapPivot,
      frontFlapMesh,
      backFlapPivot,
      backFlapMesh,
      rightFlapPivot,
      rightFlapMesh,
      leftFlapPivot,
      leftFlapMesh,
      waterMesh,
      edgeLines,
      dimensionLines,
    } = sceneRef.current;

    const angleRad = (foldAngle * Math.PI) / 180;

    // Scale base mesh (size b x b in XZ plane)
    baseMesh.scale.set(b, 1, b);
    baseMesh.position.set(0, 0.005, 0);

    // Front flap: pivot is at (0, 0, b/2)
    frontFlapPivot.position.set(0, 0, b / 2);
    frontFlapPivot.rotation.set(-angleRad, 0, 0); // rotates up about X
    frontFlapMesh.scale.set(b, 1, h);

    // Back flap: pivot is at (0, 0, -b/2)
    backFlapPivot.position.set(0, 0, -b / 2);
    backFlapPivot.rotation.set(angleRad, 0, 0); // rotates up about X
    backFlapMesh.scale.set(b, 1, h);

    // Right flap: pivot is at (b/2, 0, 0)
    rightFlapPivot.position.set(b / 2, 0, 0);
    rightFlapPivot.rotation.set(0, 0, angleRad); // rotates up about Z
    rightFlapMesh.scale.set(h, 1, b);

    // Left flap: pivot is at (-b/2, 0, 0)
    leftFlapPivot.position.set(-b / 2, 0, 0);
    leftFlapPivot.rotation.set(0, 0, -angleRad); // rotates up about Z
    leftFlapMesh.scale.set(h, 1, b);

    // Water volume and edge outlines (only visible when folded > 75 degrees)
    const isFolded = foldAngle >= 80;
    const foldFactor = Math.sin(angleRad);
    const currentHeight = h * foldFactor;

    if (showWaterVolume && isFolded) {
      waterMesh.visible = true;
      waterMesh.scale.set(b * 0.99, currentHeight * 0.96, b * 0.99);
      waterMesh.position.set(0, (currentHeight * 0.96) / 2, 0);

      edgeLines.visible = true;
      edgeLines.scale.set(b, currentHeight, b);
      edgeLines.position.set(0, currentHeight / 2, 0);
    } else {
      waterMesh.visible = false;
      edgeLines.visible = false;
    }

    // Dynamic dimension guides
    while (dimensionLines.children.length > 0) {
      dimensionLines.remove(dimensionLines.children[0]);
    }

    if (showDimensions) {
      // Base side arrow along front edge
      const lineMat = new THREE.LineBasicMaterial({ color: 0x0284c7 });
      const points = [
        new THREE.Vector3(-b / 2, 0.05, b / 2 + 0.4),
        new THREE.Vector3(b / 2, 0.05, b / 2 + 0.4),
      ];
      const geom = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geom, lineMat);
      dimensionLines.add(line);

      // Height line at vertical corner if folded > 50 degrees
      if (foldAngle > 50) {
        const hPoints = [
          new THREE.Vector3(b / 2 + 0.3, 0, b / 2),
          new THREE.Vector3(b / 2 + 0.3, currentHeight, b / 2),
        ];
        const hGeom = new THREE.BufferGeometry().setFromPoints(hPoints);
        const hLine = new THREE.Line(hGeom, new THREE.LineBasicMaterial({ color: 0x16a34a }));
        dimensionLines.add(hLine);
      }
    }
  }, [b, h, foldAngle, showWaterVolume, showDimensions]);

  // Handle Play/Pause fold animation
  useEffect(() => {
    if (!isPlayingFold) return;

    let direction = 1;
    const interval = setInterval(() => {
      onChangeFoldAngle((prev: number) => {
        let next = prev + direction * 1.5;
        if (next >= 90) {
          next = 90;
          direction = -1;
        } else if (next <= 0) {
          next = 0;
          direction = 1;
        }
        return Math.round(next * 10) / 10;
      });
    }, 25);

    return () => clearInterval(interval);
  }, [isPlayingFold, onChangeFoldAngle]);

  // Mouse orbit controls handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - previousMousePosition.current.x;
    const deltaY = e.clientY - previousMousePosition.current.y;
    previousMousePosition.current = { x: e.clientX, y: e.clientY };

    cameraOrbit.current.theta -= deltaX * 0.008;
    cameraOrbit.current.phi = Math.max(
      0.1,
      Math.min(Math.PI / 2 - 0.05, cameraOrbit.current.phi - deltaY * 0.008)
    );

    if (sceneRef.current) {
      const { camera } = sceneRef.current;
      const { radius, theta, phi } = cameraOrbit.current;
      camera.position.x = radius * Math.sin(phi) * Math.sin(theta);
      camera.position.y = radius * Math.cos(phi);
      camera.position.z = radius * Math.sin(phi) * Math.cos(theta);
      camera.lookAt(0, 1.2, 0);
    }
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    cameraOrbit.current.radius = Math.max(6, Math.min(24, cameraOrbit.current.radius + e.deltaY * 0.015));
    if (sceneRef.current) {
      const { camera } = sceneRef.current;
      const { radius, theta, phi } = cameraOrbit.current;
      camera.position.x = radius * Math.sin(phi) * Math.sin(theta);
      camera.position.y = radius * Math.cos(phi);
      camera.position.z = radius * Math.sin(phi) * Math.cos(theta);
      camera.lookAt(0, 1.2, 0);
    }
  };

  return (
    <div className="flex flex-col items-center select-none w-full">
      {/* 3D Canvas Box */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        className="relative w-full max-w-[460px] aspect-square rounded-2xl bg-slate-50 border border-stone-200 overflow-hidden shadow-sm cursor-grab active:cursor-grabbing flex items-center justify-center"
      >
        {/* Floating 3D Control Hints */}
        <div className="absolute top-3 left-3 flex flex-col gap-1 pointer-events-none">
          <span className="text-[11px] font-semibold text-stone-600 bg-white/90 backdrop-blur-xs px-2 py-0.5 rounded shadow-xs">
            🖱️ Kéo chuột để xoay 3D | Cuộn để phóng to/thu nhỏ
          </span>
        </div>

        {/* Status Tag */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-stone-200 shadow-xs text-xs font-medium">
          <span
            className={`w-2 h-2 rounded-full ${
              foldAngle >= 89 ? 'bg-emerald-500' : foldAngle <= 1 ? 'bg-amber-500' : 'bg-sky-500'
            }`}
          />
          <span className="font-mono text-stone-700">
            {foldAngle >= 89
              ? 'Hộp hoàn chỉnh (90°)'
              : foldAngle <= 1
              ? 'Trải phẳng (0°)'
              : `Đang gập: ${foldAngle.toFixed(0)}°`}
          </span>
        </div>

        {/* Live 3D metrics badge at bottom */}
        <div className="absolute bottom-3 left-3 right-3 bg-stone-900/85 backdrop-blur-xs text-white p-2.5 rounded-xl flex items-center justify-between text-xs pointer-events-none shadow-md">
          <div className="flex items-center gap-4">
            <div>
              <div className="text-[10px] text-stone-400">Cạnh đáy (b)</div>
              <div className="font-mono font-bold text-emerald-400">{b.toFixed(2)} cm</div>
            </div>
            <div>
              <div className="text-[10px] text-stone-400">Chiều cao (h)</div>
              <div className="font-mono font-bold text-sky-400">{h.toFixed(2)} cm</div>
            </div>
            <div>
              <div className="text-[10px] text-stone-400">Thể tích hộp (V)</div>
              <div className="font-mono font-bold text-amber-300">{calc.volume.toFixed(2)} cm³</div>
            </div>
          </div>
          {calc.isOptimal && (
            <div className="bg-amber-500/20 text-amber-300 border border-amber-400/40 text-[10px] px-2 py-0.5 rounded font-semibold uppercase tracking-wider animate-pulse">
              ★ Tối Đại Vmax
            </div>
          )}
        </div>
      </div>

      {/* Slider & Action controls for 3D Folding */}
      <div className="w-full max-w-[460px] mt-3 px-3 py-2 bg-stone-50 rounded-xl border border-stone-200">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-stone-700">Góc gập 4 mặt bên:</span>
            <button
              onClick={onTogglePlayFold}
              className={`px-2.5 py-0.5 rounded text-[11px] font-semibold transition-colors flex items-center gap-1 ${
                isPlayingFold
                  ? 'bg-amber-600 text-white'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700'
              }`}
            >
              {isPlayingFold ? '⏸ Tạm dừng' : '▶ Tự động gập'}
            </button>
          </div>
          <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            {foldAngle.toFixed(0)}° / 90°
          </span>
        </div>

        <input
          type="range"
          min="0"
          max="90"
          step="1"
          value={foldAngle}
          onChange={(e) => onChangeFoldAngle(parseFloat(e.target.value))}
          className="w-full h-2 bg-stone-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
        />

        <div className="flex justify-between items-center text-[10px] text-stone-500 mt-1 font-mono">
          <button
            onClick={() => onChangeFoldAngle(0)}
            className="hover:text-emerald-700 underline underline-offset-2"
          >
            0° (Trải phẳng 2D)
          </button>
          <button
            onClick={() => onChangeFoldAngle(45)}
            className="hover:text-emerald-700 underline underline-offset-2"
          >
            45° (Đang gập dở)
          </button>
          <button
            onClick={() => onChangeFoldAngle(90)}
            className="hover:text-emerald-700 underline underline-offset-2 font-bold text-emerald-700"
          >
            90° (Dựng thành hộp)
          </button>
        </div>
      </div>
    </div>
  );
};
