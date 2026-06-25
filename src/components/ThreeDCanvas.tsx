import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Level } from "../types";
import { RotateCw, HelpCircle, Eye, RefreshCw } from "lucide-react";

interface ThreeDCanvasProps {
  level: Level;
  paramA: number;
  paramB: number;
  paramC: number;
}

export default function ThreeDCanvas({ level, paramA, paramB, paramC }: ThreeDCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Sandbox manifold selector state
  const [selectedManifold, setSelectedManifold] = useState<string>("default");
  const [autoRotate, setAutoRotate] = useState<boolean>(true);

  // Keep parameters in a mutable ref to update Three.js meshes on change without rebuilds
  const paramsRef = useRef({ paramA, paramB, paramC, level });
  useEffect(() => {
    paramsRef.current = { paramA, paramB, paramC, level };
  }, [paramA, paramB, paramC, level]);

  // Handle Level shifts - reset custom manifold to "default" so it adapts to the lesson
  useEffect(() => {
    setSelectedManifold("default");
  }, [level]);

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const container = containerRef.current;
    const canvas = canvasRef.current;

    // Dimensions
    let width = container.clientWidth || 350;
    let height = container.clientHeight || 300;

    // Scene setup
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    let cameraDistance = 10;
    camera.position.set(0, 3, cameraDistance);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Lights
    const ambientLight = new THREE.AmbientLight(0x0f172a, 1.5); // deep dark blue ambient
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x10b981, 2.5); // Emerald accent light
    dirLight1.position.set(5, 10, 7);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x8b5cf6, 2.5); // Purple accent light
    dirLight2.position.set(-5, -5, 5);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xf43f5e, 2, 50); // Pink point highlights
    pointLight.position.set(0, 5, 2);
    scene.add(pointLight);

    // Grid helper as reference floor
    const gridHelper = new THREE.GridHelper(12, 12, 0x334155, 0x1e293b);
    gridHelper.position.y = -2.5;
    scene.add(gridHelper);

    // Base Group to rotate everything
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // Variables for drag rotation
    let isDragging = false;
    let prevMousePosition = { x: 0, y: 0 };
    let rotationVelocity = { x: 0, y: 0 };

    const handleMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMousePosition.x;
      const deltaY = e.clientY - prevMousePosition.y;

      mainGroup.rotation.y += deltaX * 0.007;
      mainGroup.rotation.x += deltaY * 0.007;

      // Keep track of velocity for a nice smooth decay inertia
      rotationVelocity = { x: deltaX * 0.005, y: deltaY * 0.005 };

      prevMousePosition = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDragging = false;
    };

    // Touch support for mobile devices
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        prevMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - prevMousePosition.x;
      const deltaY = e.touches[0].clientY - prevMousePosition.y;

      mainGroup.rotation.y += deltaX * 0.007;
      mainGroup.rotation.x += deltaY * 0.007;

      prevMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    // Zoom via wheel
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      cameraDistance = Math.max(3, Math.min(25, cameraDistance + e.deltaY * 0.007));
    };

    // Mount events
    canvas.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    canvas.addEventListener("touchstart", handleTouchStart, { passive: true });
    canvas.addEventListener("touchmove", handleTouchMove, { passive: true });
    canvas.addEventListener("touchend", handleMouseUp);
    canvas.addEventListener("wheel", handleWheel, { passive: false });

    // Dynamic Geometry Generators & Containers
    let activeMeshes: THREE.Object3D[] = [];

    const clearActiveMeshes = () => {
      activeMeshes.forEach(mesh => {
        mainGroup.remove(mesh);
        if (mesh instanceof THREE.Mesh) {
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach(m => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });
      activeMeshes = [];
    };

    // Beautiful mathematical materials
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      transparent: true,
      opacity: 0.6,
      roughness: 0.1,
      metalness: 0.1,
      transmission: 0.6,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    const glowWireframeMaterial = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    });

    const solidEmeraldMaterial = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.3,
      metalness: 0.2,
      side: THREE.DoubleSide,
    });

    const activeManifoldType = selectedManifold === "default" ? level.visualizerType : selectedManifold;
    const activeParams = level.visualizerParams;

    // Build the specific 3D geometry corresponding to the level/manifold
    const buildGeometry = () => {
      clearActiveMeshes();

      // --- 1. SPECIAL FORCE MANIFOLD SANDBOX OVERRIDES ---
      if (selectedManifold === "mobius") {
        // Parametric Mobius Strip
        const geom = new THREE.BufferGeometry();
        const verts: number[] = [];
        const indices: number[] = [];
        const uSegs = 80;
        const vSegs = 20;

        for (let i = 0; i <= uSegs; i++) {
          const u = (i / uSegs) * Math.PI * 2;
          for (let j = 0; j <= vSegs; j++) {
            const v = (j / vSegs) * 2 - 1; // Range [-1, 1]
            const r = 3; // center radius
            const x = (r + v * 0.8 * Math.cos(u / 2)) * Math.cos(u);
            const y = (r + v * 0.8 * Math.cos(u / 2)) * Math.sin(u);
            const z = v * 0.8 * Math.sin(u / 2);
            verts.push(x, y, z);
          }
        }

        for (let i = 0; i < uSegs; i++) {
          for (let j = 0; j < vSegs; j++) {
            const a = i * (vSegs + 1) + j;
            const b = (i + 1) * (vSegs + 1) + j;
            const c = (i + 1) * (vSegs + 1) + j + 1;
            const d = i * (vSegs + 1) + j + 1;
            indices.push(a, b, d);
            indices.push(b, c, d);
          }
        }

        geom.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
        geom.setIndex(indices);
        geom.computeVertexNormals();

        const mobiusMesh = new THREE.Mesh(geom, new THREE.MeshStandardMaterial({
          color: 0xec4899, // hot pink for topological beauty
          side: THREE.DoubleSide,
          roughness: 0.2,
          metalness: 0.5,
          flatShading: true
        }));
        
        const wire = new THREE.Mesh(geom.clone(), glowWireframeMaterial);
        
        mainGroup.add(mobiusMesh);
        mainGroup.add(wire);
        activeMeshes.push(mobiusMesh, wire);
        return;
      }

      if (selectedManifold === "klein") {
        // Figure-8 Klein Bottle
        const geom = new THREE.BufferGeometry();
        const verts: number[] = [];
        const indices: number[] = [];
        const uSegs = 60;
        const vSegs = 40;

        for (let i = 0; i <= uSegs; i++) {
          const u = (i / uSegs) * Math.PI * 2;
          for (let j = 0; j <= vSegs; j++) {
            const v = (j / vSegs) * Math.PI * 2;
            const r = 2.5;
            // Parametrization of a figure-8 Klein Bottle
            const cosU = Math.cos(u);
            const sinU = Math.sin(u);
            const cosHalfU = Math.cos(u / 2);
            const sinHalfU = Math.sin(u / 2);
            const cosV = Math.cos(v);
            const sinV = Math.sin(v);
            const sinTwoV = Math.sin(2 * v);

            const x = (r + cosHalfU * sinV - sinHalfU * sinTwoV) * cosU;
            const y = (r + cosHalfU * sinV - sinHalfU * sinTwoV) * sinU;
            const z = sinHalfU * sinV + cosHalfU * sinTwoV;

            verts.push(x, y, z);
          }
        }

        for (let i = 0; i < uSegs; i++) {
          for (let j = 0; j < vSegs; j++) {
            const a = i * (vSegs + 1) + j;
            const b = (i + 1) * (vSegs + 1) + j;
            const c = (i + 1) * (vSegs + 1) + j + 1;
            const d = i * (vSegs + 1) + j + 1;
            indices.push(a, b, d);
            indices.push(b, c, d);
          }
        }

        geom.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
        geom.setIndex(indices);
        geom.computeVertexNormals();

        const kleinMesh = new THREE.Mesh(geom, new THREE.MeshStandardMaterial({
          color: 0x8b5cf6, // Purple
          side: THREE.DoubleSide,
          roughness: 0.2,
          metalness: 0.6,
        }));
        
        const wire = new THREE.Mesh(geom.clone(), glowWireframeMaterial);

        mainGroup.add(kleinMesh);
        mainGroup.add(wire);
        activeMeshes.push(kleinMesh, wire);
        return;
      }

      if (selectedManifold === "torus") {
        const geom = new THREE.TorusGeometry(2.5, 0.8, 16, 100);
        const torusMesh = new THREE.Mesh(geom, glassMaterial);
        const wire = new THREE.Mesh(geom.clone(), glowWireframeMaterial);
        
        mainGroup.add(torusMesh);
        mainGroup.add(wire);
        activeMeshes.push(torusMesh, wire);
        return;
      }

      if (selectedManifold === "square") {
        const size = 3.5;
        const geom = new THREE.BoxGeometry(size, size, 0.2);
        const mesh = new THREE.Mesh(geom, glassMaterial);
        const edges = new THREE.EdgesGeometry(geom);
        const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x10b981, linewidth: 2 }));
        
        mainGroup.add(mesh, line);
        activeMeshes.push(mesh, line);
        return;
      }

      if (selectedManifold === "sphere") {
        const geom = new THREE.SphereGeometry(2.2, 32, 32);
        const mesh = new THREE.Mesh(geom, glassMaterial);
        const edges = new THREE.EdgesGeometry(geom);
        const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x3b82f6, linewidth: 1 }));
        
        mainGroup.add(mesh, line);
        activeMeshes.push(mesh, line);
        return;
      }

      // --- 2. STANDARD IN-CONTEXT LEVEL GEOMETRY ---
      if (level.visualizerType === "3d-solid") {
        const solidType = activeParams.solidType || "";

        if (solidType === "cube" || solidType === "cube-euler") {
          const size = paramA * 0.6;
          const geom = new THREE.BoxGeometry(size, size, size);
          const mesh = new THREE.Mesh(geom, glassMaterial);
          const edges = new THREE.EdgesGeometry(geom);
          const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x10b981, linewidth: 2 }));
          
          mainGroup.add(mesh, line);
          activeMeshes.push(mesh, line);
        } else if (solidType === "cylinder") {
          const r = paramA * 0.5;
          const h = paramB * 0.5;
          const geom = new THREE.CylinderGeometry(r, r, h, 32);
          const mesh = new THREE.Mesh(geom, glassMaterial);
          const edges = new THREE.EdgesGeometry(geom);
          const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x3b82f6, linewidth: 2 }));
          
          mainGroup.add(mesh, line);
          activeMeshes.push(mesh, line);
        } else if (solidType === "cone") {
          const r = paramA * 0.5;
          const h = paramB * 0.5;
          const geom = new THREE.ConeGeometry(r, h, 32);
          const mesh = new THREE.Mesh(geom, glassMaterial);
          const edges = new THREE.EdgesGeometry(geom);
          const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xa855f7, linewidth: 2 }));
          
          mainGroup.add(mesh, line);
          activeMeshes.push(mesh, line);
        } else if (solidType === "sphere") {
          const r = paramA * 0.6;
          const geom = new THREE.SphereGeometry(r, 32, 32);
          const mesh = new THREE.Mesh(geom, glassMaterial);
          const edges = new THREE.EdgesGeometry(geom);
          const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0x10b981, linewidth: 1 }));
          
          mainGroup.add(mesh, line);
          activeMeshes.push(mesh, line);
        } else if (solidType === "tetrahedron") {
          const geom = new THREE.TetrahedronGeometry(2.5);
          const mesh = new THREE.Mesh(geom, glassMaterial);
          const edges = new THREE.EdgesGeometry(geom);
          const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xec4899, linewidth: 2 }));
          
          mainGroup.add(mesh, line);
          activeMeshes.push(mesh, line);
        } else if (solidType === "icosahedron") {
          const geom = new THREE.IcosahedronGeometry(2.5);
          const mesh = new THREE.Mesh(geom, glassMaterial);
          const edges = new THREE.EdgesGeometry(geom);
          const line = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xf59e0b, linewidth: 2 }));
          
          mainGroup.add(mesh, line);
          activeMeshes.push(mesh, line);
        } else if (solidType === "point-plane-dist") {
          // Render coordinate plane + distance drop
          const planeGeom = new THREE.PlaneGeometry(10, 10);
          planeGeom.rotateX(-Math.PI / 2);
          const plane = new THREE.Mesh(planeGeom, new THREE.MeshStandardMaterial({
            color: 0x1e293b,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.5
          }));
          const grid = new THREE.GridHelper(10, 10, 0x3b82f6, 0x1e293b);
          grid.position.y = -0.01;

          // Sphere at (paramA, paramB, paramC) scale down coordinates for viewport
          const pointX = (paramA - 5) * 0.6;
          const pointY = paramB * 0.5;
          const pointZ = (paramC - 5) * 0.6;

          const sphereGeom = new THREE.SphereGeometry(0.2, 16, 16);
          const sphere = new THREE.Mesh(sphereGeom, new THREE.MeshStandardMaterial({ color: 0xf43f5e }));
          sphere.position.set(pointX, pointY, pointZ);

          // Projection line
          const linePoints = [
            new THREE.Vector3(pointX, pointY, pointZ),
            new THREE.Vector3(pointX, 0, pointZ)
          ];
          const lineGeom = new THREE.BufferGeometry().setFromPoints(linePoints);
          const dropLine = new THREE.Line(lineGeom, new THREE.LineDashedMaterial({
            color: 0xf43f5e,
            dashSize: 0.2,
            gapSize: 0.1
          }));
          dropLine.computeLineDistances();

          // Anchor point indicator on plane
          const anchorGeom = new THREE.RingGeometry(0.1, 0.2, 16);
          anchorGeom.rotateX(-Math.PI/2);
          const anchor = new THREE.Mesh(anchorGeom, new THREE.MeshBasicMaterial({ color: 0x10b981, side: THREE.DoubleSide }));
          anchor.position.set(pointX, 0, pointZ);

          mainGroup.add(plane, grid, sphere, dropLine, anchor);
          activeMeshes.push(plane, grid, sphere, dropLine, anchor);
        } else {
          // Default: beautiful sphere
          const geom = new THREE.SphereGeometry(2.5, 32, 16);
          const mesh = new THREE.Mesh(geom, glowWireframeMaterial);
          mainGroup.add(mesh);
          activeMeshes.push(mesh);
        }
      }

      else if (level.visualizerType === "differential-curvature") {
        const curveType = activeParams.curveType || "";
        const manifoldType = activeParams.manifoldType || "";
        const surfaceType = activeParams.surfaceType || "";

        // HELIX / TANGENT / NORMAL / FRENET
        if (curveType === "helix" || curveType === "arclength" || curveType === "tangent" || curveType === "curvature" || curveType === "normal" || curveType === "torsion" || curveType === "frenet-frame") {
          const points: THREE.Vector3[] = [];
          const twistFactor = paramA * 0.4;
          
          for (let t = -Math.PI * 2.5; t <= Math.PI * 2.5; t += 0.05) {
            points.push(new THREE.Vector3(
              2.5 * Math.cos(t),
              (t * twistFactor) * 0.3,
              2.5 * Math.sin(t)
            ));
          }

          const curve = new THREE.CatmullRomCurve3(points);
          const tubeGeom = new THREE.TubeGeometry(curve, 100, 0.12, 8, false);
          const tubeMesh = new THREE.Mesh(tubeGeom, new THREE.MeshStandardMaterial({
            color: 0x10b981,
            roughness: 0.1,
            metalness: 0.8
          }));

          mainGroup.add(tubeMesh);
          activeMeshes.push(tubeMesh);

          // Add a flying Frenet Frame indicator!
          // We can calculate T, N, B at an animated t position
          const time = Date.now() * 0.0008;
          const tParam = (Math.sin(time) * 0.4 + 0.5); // fluctuates smoothly [0.1, 0.9]
          
          const pos = curve.getPointAt(tParam);
          const tangent = curve.getTangentAt(tParam).normalize();
          
          // Analytical normal and binormal for helix
          const helixT = tParam * Math.PI * 5 - Math.PI * 2.5;
          const normal = new THREE.Vector3(-Math.cos(helixT), 0, -Math.sin(helixT)).normalize();
          const binormal = new THREE.Vector3().crossVectors(tangent, normal).normalize();

          // Add beautiful 3D helpers
          const arrowLength = 1.6;
          const tangentArrow = new THREE.ArrowHelper(tangent, pos, arrowLength, 0xef4444, 0.3, 0.15); // Red Tangent
          const normalArrow = new THREE.ArrowHelper(normal, pos, arrowLength, 0x10b981, 0.3, 0.15);  // Green Normal
          const binormalArrow = new THREE.ArrowHelper(binormal, pos, arrowLength, 0x3b82f6, 0.3, 0.15); // Blue Binormal

          // Add little sphere at vertex
          const vertexSphere = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), new THREE.MeshStandardMaterial({ color: 0xffffff }));
          vertexSphere.position.copy(pos);

          mainGroup.add(tangentArrow, normalArrow, binormalArrow, vertexSphere);
          activeMeshes.push(tangentArrow, normalArrow, binormalArrow, vertexSphere);
        }

        // SADDLE SURFACE (gaussian curvature saddle)
        else if (surfaceType === "saddle" || surfaceType === "saddle-curvature" || surfaceType === "minimal-soap" || surfaceType === "covariant-derivative") {
          const planeGeom = new THREE.PlaneGeometry(6, 6, 30, 30);
          
          // Modify vertices to form a hyperbolic paraboloid z = c * (x^2 - y^2)
          const posAttr = planeGeom.attributes.position;
          const bend = paramA * 0.06;

          for (let i = 0; i < posAttr.count; i++) {
            const x = posAttr.getX(i);
            const y = posAttr.getY(i);
            const z = (x * x - y * y) * bend;
            posAttr.setZ(i, z);
          }
          planeGeom.computeVertexNormals();

          // Align flat surface vertically for cooler visual
          planeGeom.rotateX(-Math.PI / 2.5);

          const saddleMesh = new THREE.Mesh(planeGeom, new THREE.MeshPhysicalMaterial({
            color: 0x8b5cf6, // Vibrant violet
            side: THREE.DoubleSide,
            roughness: 0.2,
            metalness: 0.1,
            transparent: true,
            opacity: 0.8
          }));

          const wire = new THREE.Mesh(planeGeom.clone(), glowWireframeMaterial);

          // Normal vector in center
          const normalVector = new THREE.ArrowHelper(
            new THREE.Vector3(0, 1, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2.5),
            new THREE.Vector3(0, 0, 0),
            1.8,
            0xf43f5e,
            0.3,
            0.15
          );

          mainGroup.add(saddleMesh, wire, normalVector);
          activeMeshes.push(saddleMesh, wire, normalVector);
        }

        // SPHERICAL GEODESICS / PARALLEL TRANSPORT / LOCAL MANIFOLDS
        else if (manifoldType === "sphere-local" || manifoldType === "chart-atlas" || manifoldType === "tangent-space" || manifoldType === "metric-tensor" || curveType === "sphere-geodesics" || curveType === "gauss-bonnet" || curveType === "parallel-transport") {
          // Render a gorgeous 3D Earth Sphere
          const sphereR = 2.6;
          const sphereGeom = new THREE.SphereGeometry(sphereR, 40, 40);
          const baseSphere = new THREE.Mesh(sphereGeom, new THREE.MeshPhysicalMaterial({
            color: 0x0f172a,
            transparent: true,
            opacity: 0.5,
            roughness: 0.4,
            metalness: 0.3,
          }));

          // Sphere Wireframe for wire mesh mapping
          const sphereWire = new THREE.Mesh(sphereGeom.clone(), new THREE.MeshBasicMaterial({
            color: 0x1e293b,
            wireframe: true,
            transparent: true,
            opacity: 0.3
          }));

          mainGroup.add(baseSphere, sphereWire);
          activeMeshes.push(baseSphere, sphereWire);

          // Draw great circle geodesic triangle on sphere!
          // Points: North Pole (0, R, 0), Equator 1 (R, 0, 0), Equator 2 (0, 0, R)
          const drawGeodesicArc = (p1: THREE.Vector3, p2: THREE.Vector3, color: number) => {
            const arcPoints: THREE.Vector3[] = [];
            for (let t = 0; t <= 1; t += 0.02) {
              const p = new THREE.Vector3().lerpVectors(p1, p2, t).normalize().multiplyScalar(sphereR + 0.02);
              arcPoints.push(p);
            }
            const lineGeom = new THREE.BufferGeometry().setFromPoints(arcPoints);
            const line = new THREE.Line(lineGeom, new THREE.LineBasicMaterial({ color: color, linewidth: 3 }));
            mainGroup.add(line);
            activeMeshes.push(line);
          };

          const pA = new THREE.Vector3(0, sphereR, 0); // North Pole
          const pB = new THREE.Vector3(sphereR, 0, 0); // Equator prime meridian
          const pC = new THREE.Vector3(0, 0, sphereR); // Equator 90 deg longitude

          // Draw Geodesic Triangle
          drawGeodesicArc(pA, pB, 0xef4444); // Red arc
          drawGeodesicArc(pB, pC, 0x10b981); // Green arc
          drawGeodesicArc(pC, pA, 0x3b82f6); // Blue arc

          // Tangent space visualization: local sheet balancing on North Pole or side
          if (manifoldType === "tangent-space") {
            const sheetGeom = new THREE.PlaneGeometry(3, 3);
            sheetGeom.rotateX(-Math.PI / 2);
            const sheetMesh = new THREE.Mesh(sheetGeom, new THREE.MeshPhysicalMaterial({
              color: 0xec4899,
              transparent: true,
              opacity: 0.6,
              side: THREE.DoubleSide
            }));
            sheetMesh.position.set(0, sphereR, 0); // rests on North Pole
            
            const normalArrow = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, sphereR, 0), 1.2, 0xffffff);
            
            mainGroup.add(sheetMesh, normalArrow);
            activeMeshes.push(sheetMesh, normalArrow);
          }

          // Parallel transport vector animation
          if (curveType === "parallel-transport" || curveType === "gauss-bonnet") {
            const timeVal = (Date.now() * 0.0006) % 3; // loop 0 to 3
            let currentPos = new THREE.Vector3();
            let tangentVec = new THREE.Vector3();

            if (timeVal < 1) {
              // Traversing North Pole to Equator A
              const fraction = timeVal;
              currentPos.lerpVectors(pA, pB, fraction).normalize().multiplyScalar(sphereR);
              // Parallel transport keeps angle with geodesic. Moving straight down, vector points right (East)
              tangentVec.set(0, 0, 1).normalize();
            } else if (timeVal < 2) {
              // Traversing Equator A to Equator B
              const fraction = timeVal - 1;
              currentPos.lerpVectors(pB, pC, fraction).normalize().multiplyScalar(sphereR);
              // Moving along equator: vector points straight up (North)
              tangentVec.set(0, 1, 0).normalize();
            } else {
              // Traversing Equator B back to North Pole
              const fraction = timeVal - 2;
              currentPos.lerpVectors(pC, pA, fraction).normalize().multiplyScalar(sphereR);
              // Moving back up: vector points left (West)
              tangentVec.set(-1, 0, 0).normalize();
            }

            // Draw traveling transport arrow on sphere surface
            const transportArrow = new THREE.ArrowHelper(tangentVec, currentPos, 1.0, 0xf59e0b, 0.25, 0.12);
            mainGroup.add(transportArrow);
            activeMeshes.push(transportArrow);
          }
        } else {
          // Default: render beautiful torus manifold representation
          const geom = new THREE.TorusGeometry(2, 0.6, 16, 100);
          const torusMesh = new THREE.Mesh(geom, glassMaterial);
          const wire = new THREE.Mesh(geom.clone(), glowWireframeMaterial);
          
          mainGroup.add(torusMesh, wire);
          activeMeshes.push(torusMesh, wire);
        }
      }

      else if (level.visualizerType === "conic-section") {
        // CONIC INTERSECTION IN 3D! Double-cone + Intersecting plane
        // Double-cone
        const topConeGeom = new THREE.ConeGeometry(2, 3, 32, 1, true);
        topConeGeom.translate(0, 1.5, 0);
        const btmConeGeom = new THREE.ConeGeometry(2, 3, 32, 1, true);
        btmConeGeom.rotateX(Math.PI);
        btmConeGeom.translate(0, -1.5, 0);

        const coneMesh1 = new THREE.Mesh(topConeGeom, new THREE.MeshStandardMaterial({
          color: 0x475569,
          transparent: true,
          opacity: 0.3,
          wireframe: true,
        }));
        const coneMesh2 = new THREE.Mesh(btmConeGeom, new THREE.MeshStandardMaterial({
          color: 0x475569,
          transparent: true,
          opacity: 0.3,
          wireframe: true,
        }));

        // Intersecting plane based on paramA (tilt) and paramB (height/offset)
        const planeTilt = (paramA - 4.5) * 0.2; // tilt angle
        const planeHeight = (paramB - 4) * 0.4;  // vertical offset

        const cutPlaneGeom = new THREE.PlaneGeometry(4.5, 4.5);
        cutPlaneGeom.rotateX(Math.PI / 2 + planeTilt);
        cutPlaneGeom.translate(0, planeHeight, 0);

        const cutPlane = new THREE.Mesh(cutPlaneGeom, new THREE.MeshPhysicalMaterial({
          color: 0x3b82f6,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.7,
          roughness: 0.1,
          metalness: 0.8
        }));

        mainGroup.add(coneMesh1, coneMesh2, cutPlane);
        activeMeshes.push(coneMesh1, coneMesh2, cutPlane);
      }

      else {
        // --- 3. DYNAMIC BESPOKE 3D MATH MODELS FOR ALL 100 LEVELS ---
        const milestoneId = level.milestoneId;

        if (milestoneId === 1) {
          // Milestone 1: Plane Geometry -> Extruded 3D Regular Polygon Prisms
          const sides = 3 + (level.id % 6); // Triangles (3), Squares (4), Pentagons (5), Hexagons (6), etc.
          const radius = 1.8 * (activeParams.paramA || 1.0);
          const shape = new THREE.Shape();
          for (let i = 0; i < sides; i++) {
            const angle = (i / sides) * Math.PI * 2;
            const px = Math.cos(angle) * radius;
            const py = Math.sin(angle) * radius;
            if (i === 0) shape.moveTo(px, py);
            else shape.lineTo(px, py);
          }
          shape.closePath();

          const extrudeSettings = {
            depth: 1.2 * (activeParams.paramB || 1.0),
            bevelEnabled: true,
            bevelSegments: 4,
            steps: 1,
            bevelSize: 0.1,
            bevelThickness: 0.1
          };

          const extrudeGeom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
          extrudeGeom.center();
          const extrudeMesh = new THREE.Mesh(extrudeGeom, glassMaterial);
          const extrudeWire = new THREE.Mesh(extrudeGeom.clone(), glowWireframeMaterial);
          mainGroup.add(extrudeMesh, extrudeWire);
          activeMeshes.push(extrudeMesh, extrudeWire);
        }
        else if (milestoneId === 2) {
          // Milestone 2: Conics & Coordinate Spaces -> 3D Quadric Surfaces (Hyperbolic Paraboloids & Hyperboloids)
          const geom = new THREE.BufferGeometry();
          const verts = [];
          const indices = [];
          const uSegs = 24;
          const vSegs = 24;
          const scaleA = (activeParams.paramA || 1.0) * 1.4;
          const scaleB = (activeParams.paramB || 1.0) * 1.4;

          const isHyperbola = level.title.toLowerCase().includes("hyperbol") || (level.id % 2 === 0);

          for (let i = 0; i <= uSegs; i++) {
            const u = (i / uSegs) * Math.PI * 2;
            for (let j = 0; j <= vSegs; j++) {
              const v = (j / vSegs) * 4 - 2; // range -2 to 2
              let x = 0, y = 0, z = 0;
              if (isHyperbola) {
                // One-sheet hyperboloid: x = a*cosh(v)*cos(u), y = b*cosh(v)*sin(u), z = c*v
                const coshV = Math.cosh(v * 0.4);
                x = scaleA * coshV * Math.cos(u) * 0.9;
                y = scaleB * coshV * Math.sin(u) * 0.9;
                z = v * 1.1;
              } else {
                // Hyperbolic Paraboloid (Saddle structure)
                const px = (i / uSegs) * 3.6 - 1.8;
                const py = (j / vSegs) * 3.6 - 1.8;
                x = px;
                y = py;
                z = ((px * px) / (scaleA || 1.2) - (py * py) / (scaleB || 1.2)) * 0.9;
              }
              verts.push(x, y, z);
            }
          }

          for (let i = 0; i < uSegs; i++) {
            for (let j = 0; j < vSegs; j++) {
              const a = i * (vSegs + 1) + j;
              const b = (i + 1) * (vSegs + 1) + j;
              const c = (i + 1) * (vSegs + 1) + j + 1;
              const d = i * (vSegs + 1) + j + 1;
              indices.push(a, b, d);
              indices.push(b, c, d);
            }
          }

          geom.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
          geom.setIndex(indices);
          geom.computeVertexNormals();

          const quadMesh = new THREE.Mesh(geom, glassMaterial);
          const quadWire = new THREE.Mesh(geom.clone(), glowWireframeMaterial);
          mainGroup.add(quadMesh, quadWire);
          activeMeshes.push(quadMesh, quadWire);
        }
        else if (milestoneId === 3) {
          // Milestone 3: 3D Solids & Vectors -> Beautiful High-Order Polyhedra (Dodecahedron & Icosahedron)
          const polyGeom = level.id % 2 === 0 
            ? new THREE.DodecahedronGeometry(2.1 * (activeParams.paramA || 1.0)) 
            : new THREE.IcosahedronGeometry(2.1 * (activeParams.paramA || 1.0));
          const polyMesh = new THREE.Mesh(polyGeom, glassMaterial);
          const polyWire = new THREE.Mesh(polyGeom.clone(), glowWireframeMaterial);
          mainGroup.add(polyMesh, polyWire);
          activeMeshes.push(polyMesh, polyWire);
        }
        else if (milestoneId === 4) {
          // Milestone 4: Differential Geometry -> Beautiful Complex Torus Knots
          const knotGeom = new THREE.TorusKnotGeometry(1.6 * (activeParams.paramA || 1.0), 0.45 * (activeParams.paramB || 1.0), 120, 16);
          const knotMesh = new THREE.Mesh(knotGeom, glassMaterial);
          const knotWire = new THREE.Mesh(knotGeom.clone(), glowWireframeMaterial);
          mainGroup.add(knotMesh, knotWire);
          activeMeshes.push(knotMesh, knotWire);
        }
        else if (milestoneId === 5) {
          // Milestone 5: Algebraic Varieties -> Enneper Polynomial Surface
          const geom = new THREE.BufferGeometry();
          const verts = [];
          const indices = [];
          const uSegs = 24;
          const vSegs = 24;
          const scaleA = activeParams.paramA || 1.0;
          const scaleB = activeParams.paramB || 1.0;

          for (let i = 0; i <= uSegs; i++) {
            const u = ((i / uSegs) * 2 - 1) * 1.4;
            for (let j = 0; j <= vSegs; j++) {
              const v = ((j / vSegs) * 2 - 1) * 1.4;
              // Enneper Surface equations
              const x = scaleA * (u - (Math.pow(u, 3) / 3) + u * Math.pow(v, 2)) * 0.75;
              const y = scaleB * (v - (Math.pow(v, 3) / 3) + v * Math.pow(u, 2)) * 0.75;
              const z = (Math.pow(u, 2) - Math.pow(v, 2)) * 0.75;
              verts.push(x, y, z);
            }
          }

          for (let i = 0; i < uSegs; i++) {
            for (let j = 0; j < vSegs; j++) {
              const a = i * (vSegs + 1) + j;
              const b = (i + 1) * (vSegs + 1) + j;
              const c = (i + 1) * (vSegs + 1) + j + 1;
              const d = i * (vSegs + 1) + j + 1;
              indices.push(a, b, d);
              indices.push(b, c, d);
            }
          }

          geom.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
          geom.setIndex(indices);
          geom.computeVertexNormals();

          const varietyMesh = new THREE.Mesh(geom, glassMaterial);
          const varietyWire = new THREE.Mesh(geom.clone(), glowWireframeMaterial);
          mainGroup.add(varietyMesh, varietyWire);
          activeMeshes.push(varietyMesh, varietyWire);
        }
        else {
          // Milestone 6 & Beyond: Non-Euclidean spaces -> Constant Curvature Pseudosphere (Tractroid surface)
          const geom = new THREE.BufferGeometry();
          const verts = [];
          const indices = [];
          const uSegs = 24;
          const vSegs = 24;
          const scaleA = activeParams.paramA || 1.0;
          const scaleB = activeParams.paramB || 1.0;

          for (let i = 0; i <= uSegs; i++) {
            const u = (i / uSegs) * Math.PI * 2;
            for (let j = 0; j <= vSegs; j++) {
              const v = 0.08 + (j / vSegs) * (Math.PI - 0.16); // avoid poles
              const x = scaleA * Math.cos(u) * Math.sin(v) * 1.6;
              const y = scaleB * Math.sin(u) * Math.sin(v) * 1.6;
              const z = (Math.cos(v) + Math.log(Math.tan(v * 0.5))) * 1.1;
              verts.push(x, y, z);
            }
          }

          for (let i = 0; i < uSegs; i++) {
            for (let j = 0; j < vSegs; j++) {
              const a = i * (vSegs + 1) + j;
              const b = (i + 1) * (vSegs + 1) + j;
              const c = (i + 1) * (vSegs + 1) + j + 1;
              const d = i * (vSegs + 1) + j + 1;
              indices.push(a, b, d);
              indices.push(b, c, d);
            }
          }

          geom.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
          geom.setIndex(indices);
          geom.computeVertexNormals();

          const pseudoMesh = new THREE.Mesh(geom, glassMaterial);
          const pseudoWire = new THREE.Mesh(geom.clone(), glowWireframeMaterial);
          mainGroup.add(pseudoMesh, pseudoWire);
          activeMeshes.push(pseudoMesh, pseudoWire);
        }
      }
    };

    // Build the meshes
    buildGeometry();

    // Animation Loop
    let animationId: number;
    const animate = () => {
      animationId = requestAnimationFrame(animate);

      // Rotational movement
      if (autoRotate && !isDragging) {
        mainGroup.rotation.y += 0.003;
      }

      // Smooth dragging inertia decay
      if (!isDragging) {
        mainGroup.rotation.y += rotationVelocity.x;
        mainGroup.rotation.x += rotationVelocity.y;
        rotationVelocity.x *= 0.95;
        rotationVelocity.y *= 0.95;
      }

      // Live updates to coordinates / dynamic parameters (like point projection)
      if (level.visualizerType === "3d-solid" && activeParams.solidType === "point-plane-dist") {
        // Rebuild geometry to capture slide parameters fluidly on update
        const sphere = activeMeshes.find(m => m instanceof THREE.Mesh && m.geometry instanceof THREE.SphereGeometry && m !== activeMeshes[0]);
        if (sphere) {
          const ptX = (paramsRef.current.paramA - 5) * 0.6;
          const ptY = paramsRef.current.paramB * 0.5;
          const ptZ = (paramsRef.current.paramC - 5) * 0.6;
          sphere.position.set(ptX, ptY, ptZ);

          // Update projection drop line
          const dropLine = activeMeshes.find(m => m instanceof THREE.Line);
          if (dropLine) {
            const positions = [ptX, ptY, ptZ, ptX, 0, ptZ];
            dropLine.geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
            // @ts-ignore
            dropLine.geometry.attributes.position.needsUpdate = true;
          }

          // Update ring anchor position
          const anchor = activeMeshes.find(m => m instanceof THREE.Mesh && m.geometry instanceof THREE.RingGeometry);
          if (anchor) {
            anchor.position.set(ptX, 0, ptZ);
          }
        }
      }

      // Helix live-bend parameter updating
      if (level.visualizerType === "differential-curvature" && activeParams.curveType) {
        const timeVal = (Date.now() * 0.0006) % 3;
        const curveType = activeParams.curveType;
        const sphereR = 2.6;
        const pA = new THREE.Vector3(0, sphereR, 0);
        const pB = new THREE.Vector3(sphereR, 0, 0);
        const pC = new THREE.Vector3(0, 0, sphereR);

        // Animate transport vectors fluidly in loop
        if (curveType === "parallel-transport" || curveType === "gauss-bonnet") {
          const transportArrow = activeMeshes.find(m => m instanceof THREE.ArrowHelper && m !== activeMeshes[2] && m !== activeMeshes[3] && m !== activeMeshes[4]);
          if (transportArrow) {
            let currentPos = new THREE.Vector3();
            let tangentVec = new THREE.Vector3();

            if (timeVal < 1) {
              const fraction = timeVal;
              currentPos.lerpVectors(pA, pB, fraction).normalize().multiplyScalar(sphereR);
              tangentVec.set(0, 0, 1).normalize();
            } else if (timeVal < 2) {
              const fraction = timeVal - 1;
              currentPos.lerpVectors(pB, pC, fraction).normalize().multiplyScalar(sphereR);
              tangentVec.set(0, 1, 0).normalize();
            } else {
              const fraction = timeVal - 2;
              currentPos.lerpVectors(pC, pA, fraction).normalize().multiplyScalar(sphereR);
              tangentVec.set(-1, 0, 0).normalize();
            }
            transportArrow.position.copy(currentPos);
            // @ts-ignore
            transportArrow.setDirection(tangentVec);
          }
        }
      }

      // Live updates to conic intersection tilts
      if (level.visualizerType === "conic-section") {
        const cutPlane = activeMeshes[2]; // the third mesh added in conics list is plane
        if (cutPlane) {
          const planeTilt = (paramsRef.current.paramA - 4.5) * 0.2;
          const planeHeight = (paramsRef.current.paramB - 4) * 0.4;
          
          cutPlane.rotation.set(0, 0, 0);
          cutPlane.rotateX(Math.PI / 2 + planeTilt);
          cutPlane.position.set(0, planeHeight, 0);
        }
      }

      // Smoothly update camera distance matching state
      camera.position.setLength(cameraDistance);

      renderer.render(scene, camera);
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    resizeObserver.observe(container);

    // Clean up
    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      clearActiveMeshes();
      
      // Remove event listeners
      canvas.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      canvas.removeEventListener("touchstart", handleTouchStart);
      canvas.removeEventListener("touchmove", handleTouchMove);
      canvas.removeEventListener("touchend", handleMouseUp);
      canvas.removeEventListener("wheel", handleWheel);

      renderer.dispose();
    };
  }, [level, selectedManifold, autoRotate]);

  return (
    <div className="w-full flex flex-col h-full" id={`three-canvas-root-${level.id}`}>
      {/* Topology / Manifold Sandbox controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 mb-2 border-b border-slate-800/40">
        <div className="flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5 text-blue-400" />
          <span className="text-[10px] font-mono font-semibold tracking-wider text-slate-400">3D MANIFOLD PLAYGROUND</span>
        </div>
        <div className="flex items-center gap-2">
          {/* Preset dropdown selector */}
          <select
            value={selectedManifold}
            onChange={(e) => setSelectedManifold(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded px-2 py-0.5 text-[10px] font-mono text-slate-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
            id={`preset-manifold-selector-${level.id}`}
          >
            <option value="default">✨ Lesson Preset ({level.title})</option>
            <option value="square">🟩 Square Model (3D Plate)</option>
            <option value="sphere">🔮 Round Ball (3D Sphere)</option>
            <option value="mobius">♾️ Möbius Strip (Non-Orientable)</option>
            <option value="klein">🏺 Klein Bottle (Figure-8 Form)</option>
            <option value="torus">🍩 Torus (Torus Manifold)</option>
          </select>
          {/* Auto rotate toggler */}
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            className={`p-1 rounded border transition-all ${
              autoRotate 
                ? "bg-blue-500/10 border-blue-500/40 text-blue-400" 
                : "border-slate-800 text-slate-400 hover:text-slate-300"
            }`}
            title="Toggle Spin Auto-Rotation"
            id={`auto-rotate-btn-${level.id}`}
          >
            <RefreshCw className={`w-3 h-3 ${autoRotate ? "animate-spin" : ""}`} style={{ animationDuration: "6s" }} />
          </button>
        </div>
      </div>

      {/* WebGL viewport */}
      <div 
        ref={containerRef} 
        className="flex-grow w-full min-h-[220px] relative bg-gradient-to-b from-slate-950 to-slate-900 rounded-lg overflow-hidden border border-slate-950 shadow-inner flex items-center justify-center cursor-grab active:cursor-grabbing"
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />
        
        {/* Dynamic interactive hint */}
        <div className="absolute bottom-2 left-2 bg-slate-900/90 border border-slate-800/40 text-[9px] font-mono text-slate-400 px-1.5 py-0.5 rounded pointer-events-none select-none">
          🖱️ Drag to Rotate | 📜 Scroll to Zoom
        </div>
      </div>
    </div>
  );
}
