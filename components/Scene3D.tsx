
import React, { useRef, useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { GestureState, HandData, LetterContent } from '../types';
import { COLORS, PARTICLE_CONFIG } from '../constants';

interface Scene3DProps {
  gesture: GestureState;
  handData: HandData | null;
  letterContent: LetterContent;
}

const Scene3D: React.FC<Scene3DProps> = ({ gesture, handData, letterContent }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const particlesRef = useRef<THREE.Points | null>(null);
  const snowflakeRef = useRef<THREE.Points | null>(null);
  const lightsRef = useRef<THREE.InstancedMesh | null>(null);
  const starRef = useRef<THREE.Mesh | null>(null);

  const decorsRef = useRef<{
    gifts: THREE.InstancedMesh;
    candies: THREE.InstancedMesh;
    ballsGold: THREE.InstancedMesh;
    ballsSilver: THREE.InstancedMesh;
    ballsBlue: THREE.InstancedMesh;
    pinecones: THREE.InstancedMesh;
  } | null>(null);

  const photoFramesRef = useRef<THREE.Group[]>([]);
  const photoGroupRef = useRef<THREE.Group | null>(null);
  const [textures, setTextures] = useState<THREE.Texture[]>([]);
  
  const smoothIndexRef = useRef<number>(0);
  const frameIdRef = useRef<number>(0);
  const count = window.innerWidth > 768 ? PARTICLE_CONFIG.PC_COUNT : PARTICLE_CONFIG.MOBILE_COUNT;
  const lightStripCount = 450; // 增加灯珠数量

  const originalTreePositions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const h = Math.random() * 12; 
        const radius = (12 - h) * 0.35;
        arr[i * 3] = Math.cos(angle) * radius;
        arr[i * 3 + 1] = h - 6;
        arr[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return arr;
  }, [count]);

  const originalLightPositions = useMemo(() => {
    const arr = new Float32Array(lightStripCount * 3);
    for (let i = 0; i < lightStripCount; i++) {
        const progress = i / lightStripCount;
        const h = progress * 12;
        const radius = (12 - h) * 0.38;
        const angle = progress * Math.PI * 24; // 增加缠绕圈数
        arr[i * 3] = Math.cos(angle) * radius;
        arr[i * 3 + 1] = h - 6;
        arr[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return arr;
  }, [lightStripCount]);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    const photoUrls = letterContent.photos.length > 0 
      ? letterContent.photos 
      : Array(10).fill('https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&w=400&q=80');

    Promise.all(photoUrls.map(url => loader.loadAsync(url))).then(loadedTextures => {
      setTextures(loadedTextures);
    });
  }, [letterContent.photos]);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 18); 
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const circleTex = new THREE.TextureLoader().load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/sprites/disc.png');

    // 圣诞树主体粒子
    const geo = new THREE.BufferGeometry();
    const colors = new Float32Array(count * 3);
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = originalTreePositions[i * 3];
      positions[i * 3 + 1] = originalTreePositions[i * 3 + 1];
      positions[i * 3 + 2] = originalTreePositions[i * 3 + 2];
      const r = 0.05 + Math.random() * 0.15, g = 0.4 + Math.random() * 0.4, b = 0.05 + Math.random() * 0.15;
      colors[i * 3] = r; colors[i * 3 + 1] = g; colors[i * 3 + 2] = b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({ size: 0.08, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, map: circleTex, depthWrite: false, opacity: 0.8 });
    const particles = new THREE.Points(geo, mat);
    scene.add(particles);
    particlesRef.current = particles;

    // 树干
    const trunkGeo = new THREE.CylinderGeometry(0.4, 0.5, 1.5, 12);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3d2b1f, roughness: 0.8 });
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = -6.5;
    scene.add(trunk);

    // 环绕灯珠
    const lightGeo = new THREE.SphereGeometry(0.06, 8, 8);
    const lightMat = new THREE.MeshBasicMaterial({ color: COLORS.GOLD });
    const instancedLights = new THREE.InstancedMesh(lightGeo, lightMat, lightStripCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < lightStripCount; i++) {
      dummy.position.set(originalLightPositions[i * 3], originalLightPositions[i * 3 + 1], originalLightPositions[i * 3 + 2]);
      dummy.updateMatrix();
      instancedLights.setMatrixAt(i, dummy.matrix);
    }
    scene.add(instancedLights);
    lightsRef.current = instancedLights;

    // 丰富多样的装饰品
    const giftMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), new THREE.MeshPhongMaterial({ color: COLORS.CRIMSON }), 30);
    const candyMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4), new THREE.MeshPhongMaterial({ color: COLORS.SNOW }), 30);
    const ballGoldMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 16, 16), new THREE.MeshStandardMaterial({ color: COLORS.GOLD, metalness: 0.9, roughness: 0.1 }), 40);
    const ballSilverMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 16, 16), new THREE.MeshStandardMaterial({ color: 0xcccccc, metalness: 0.9, roughness: 0.1 }), 30);
    const ballBlueMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 16, 16), new THREE.MeshStandardMaterial({ color: COLORS.MAGIC_BLUE, metalness: 0.8, roughness: 0.2 }), 30);
    const pineconeMesh = new THREE.InstancedMesh(new THREE.ConeGeometry(0.08, 0.2, 8), new THREE.MeshStandardMaterial({ color: 0x5c4033 }), 30);

    const setupDecor = (mesh: THREE.InstancedMesh, icount: number) => {
      for (let i = 0; i < icount; i++) {
        const idx = Math.floor(Math.random() * count);
        dummy.position.set(originalTreePositions[idx * 3], originalTreePositions[idx * 3 + 1], originalTreePositions[idx * 3 + 2]);
        dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      scene.add(mesh);
    };

    setupDecor(giftMesh, 30); 
    setupDecor(candyMesh, 30); 
    setupDecor(ballGoldMesh, 40);
    setupDecor(ballSilverMesh, 30);
    setupDecor(ballBlueMesh, 30);
    setupDecor(pineconeMesh, 30);

    decorsRef.current = { 
      gifts: giftMesh, 
      candies: candyMesh, 
      ballsGold: ballGoldMesh,
      ballsSilver: ballSilverMesh,
      ballsBlue: ballBlueMesh,
      pinecones: pineconeMesh
    };

    // 树顶星星
    const starShape = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 === 0 ? 0.7 : 0.3;
      const angle = (i / 10) * Math.PI * 2 + Math.PI / 2;
      starShape[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(angle) * radius, Math.sin(angle) * radius);
    }
    const star = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.1, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: COLORS.GOLD, emissive: COLORS.GOLD, emissiveIntensity: 2 }));
    star.position.set(0, 6.2, 0);
    scene.add(star);
    starRef.current = star;

    // 环境雪花
    const snowCount = PARTICLE_CONFIG.SNOW_COUNT;
    const snowPos = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 50; 
      snowPos[i * 3 + 1] = (Math.random() - 0.5) * 50; 
      snowPos[i * 3 + 2] = (Math.random() - 0.5) * 50;
    }
    const snowflakes = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(snowPos, 3)), new THREE.PointsMaterial({ size: 0.1, color: 0xffffff, transparent: true, opacity: 0.6 }));
    scene.add(snowflakes);
    snowflakeRef.current = snowflakes;

    scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(5, 5, 5);
    scene.add(dirLight);

    photoGroupRef.current = new THREE.Group();
    scene.add(photoGroupRef.current);

    const animate = () => {
      frameIdRef.current = requestAnimationFrame(animate);

      if (particlesRef.current) particlesRef.current.rotation.y += 0.005;
      
      if (lightsRef.current) {
        lightsRef.current.rotation.y += 0.005;
        // 灯珠呼吸效果
        const intensity = 0.8 + Math.sin(Date.now() * 0.002) * 0.2;
        lightsRef.current.instanceMatrix.needsUpdate = true;
        // 注意：BasicMaterial 没有强度，可以通过修改颜色或场景光照模拟，这里通过微调整体旋转和位置
      }
      
      if (photoGroupRef.current) {
        if (gesture !== GestureState.FOCUS) {
          photoGroupRef.current.rotation.y += 0.005;
        } else {
          photoGroupRef.current.rotation.y = THREE.MathUtils.lerp(photoGroupRef.current.rotation.y, 0, 0.1);
        }
      }

      if (decorsRef.current) {
        const dr = decorsRef.current;
        const speed = 0.005;
        dr.gifts.rotation.y += speed;
        dr.candies.rotation.y += speed;
        dr.ballsGold.rotation.y += speed;
        dr.ballsSilver.rotation.y += speed;
        dr.ballsBlue.rotation.y += speed;
        dr.pinecones.rotation.y += speed;
      }

      if (starRef.current) starRef.current.rotation.y += 0.02;
      
      const sPositions = snowflakeRef.current?.geometry.attributes.position.array as Float32Array;
      if (sPositions) {
        for (let i = 0; i < snowCount; i++) {
          sPositions[i * 3 + 1] -= 0.03;
          if (sPositions[i * 3 + 1] < -25) sPositions[i * 3 + 1] = 25;
        }
        snowflakeRef.current!.geometry.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameIdRef.current);
      renderer.dispose();
    };
  }, [count, gesture]);

  useEffect(() => {
    if (!sceneRef.current || !photoGroupRef.current || textures.length === 0) return;

    photoFramesRef.current.forEach(f => photoGroupRef.current?.remove(f));
    photoFramesRef.current = [];

    const frameGeo = new THREE.PlaneGeometry(1.2, 1.5);
    const photoGeo = new THREE.PlaneGeometry(1.05, 1.15);

    textures.forEach((tex, i) => {
      const frame = new THREE.Group();
      const backMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
      const back = new THREE.Mesh(frameGeo, backMat);
      frame.add(back);

      const photoMat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
      const photo = new THREE.Mesh(photoGeo, photoMat);
      photo.position.z = 0.01;
      photo.position.y = 0.12;
      frame.add(photo);

      const angle = (i / textures.length) * Math.PI * 2;
      const h = Math.sin(i * 0.5) * 4;
      const r = (6 - Math.abs(h)) * 0.35;
      frame.position.set(Math.cos(angle) * r, h, Math.sin(angle) * r);
      frame.rotation.y = -angle;
      frame.userData = { 
        originPos: frame.position.clone(), 
        originRot: frame.rotation.clone(),
        index: i 
      };
      
      photoGroupRef.current?.add(frame);
      photoFramesRef.current.push(frame);
    });
  }, [textures]);

  useEffect(() => {
    if (photoFramesRef.current.length === 0) return;

    const updatePhotos = () => {
      const pCount = photoFramesRef.current.length;
      
      if (gesture === GestureState.FOCUS && handData?.landmarks[8]) {
        const rawX = handData.landmarks[8].x;
        const targetIndex = (1 - rawX) * (pCount - 1);
        smoothIndexRef.current += (targetIndex - smoothIndexRef.current) * 0.15;
      }

      const currentSmoothIdx = smoothIndexRef.current;
      const roundedIdx = Math.round(currentSmoothIdx);

      const ringRadius = 8.5;
      const ringHeight = -1.2;

      photoFramesRef.current.forEach((frame, i) => {
        if (gesture === GestureState.FOCUS) {
          const phi = (i / pCount) * Math.PI * 2;
          
          if (i === roundedIdx) {
            frame.position.lerp(new THREE.Vector3(0, 0, 11.5), 0.15);
            const time = Date.now() * 0.003;
            const handXOffset = handData ? (handData.landmarks[8].x - 0.5) * 0.2 : 0;
            frame.rotation.set(
              Math.sin(time * 0.5) * 0.05, 
              handXOffset, 
              Math.cos(time * 0.8) * 0.04
            );
            const targetScale = 4.2;
            frame.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
          } else {
            const tx = Math.sin(phi) * ringRadius;
            const tz = Math.cos(phi) * ringRadius;
            frame.position.lerp(new THREE.Vector3(tx, ringHeight, tz), 0.1);
            frame.scale.lerp(new THREE.Vector3(0.5, 0.5, 0.5), 0.1);
            frame.rotation.set(0, -phi, 0);
          }
        } else {
          frame.position.lerp(frame.userData.originPos, 0.08);
          frame.rotation.set(
            frame.userData.originRot.x,
            frame.userData.originRot.y,
            frame.userData.originRot.z
          );
          frame.scale.lerp(new THREE.Vector3(0.6, 0.6, 0.6), 0.08);
        }
      });
      requestAnimationFrame(updatePhotos);
    };

    const animId = requestAnimationFrame(updatePhotos);
    return () => cancelAnimationFrame(animId);
  }, [gesture, handData, textures]);

  return <div ref={containerRef} className="absolute inset-0 z-0" />;
};

export default Scene3D;
