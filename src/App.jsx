import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, Html } from '@react-three/drei';
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

function extractHandKeypoints(fullKeypoints, hand) {
  const POSE_END = 33 * 4;
  const FACE_END = POSE_END + 468 * 3;
  const LH_END = FACE_END + 21 * 3;

  let handKeypointsFlat;
  if (hand === 'left') {
    handKeypointsFlat = fullKeypoints.slice(FACE_END, LH_END);
  } else { // right
    handKeypointsFlat = fullKeypoints.slice(LH_END);
  }

  const landmarks = [];
  if (handKeypointsFlat.length === 21 * 3) {
    for (let i = 0; i < 21; i++) {
      const baseIndex = i * 3;
      landmarks.push([handKeypointsFlat[baseIndex], handKeypointsFlat[baseIndex + 1], handKeypointsFlat[baseIndex + 2]]);
    }
  }
  return landmarks;
}

// function extractFaceKeypoints(fullKeypoints) {
//   const POSE_END = 33 * 4;
//   const FACE_END = POSE_END + 468 * 3;
//   const faceKeypointsFlat = fullKeypoints.slice(POSE_END, FACE_END);

//   const landmarks = [];
//   if (faceKeypointsFlat.length === 468 * 3) {
//     for (let i = 0; i < 468; i++) {
//       const baseIndex = i * 3;
//       landmarks.push([faceKeypointsFlat[baseIndex], faceKeypointsFlat[baseIndex + 1], faceKeypointsFlat[baseIndex + 2]]);
//     }
//   }
//   return landmarks;
// }

const generateFullKeypointsFromHands = (rightHand, leftHand, face) => {
  const pose = new Array(33 * 4).fill(0);
  const lh = leftHand.flat();
  const rh = rightHand.flat();
  const faceFlat = face.flat();
  return [...pose, ...faceFlat, ...lh, ...rh];
};

const rightHandFrames = [
  ...Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [[THREE.MathUtils.lerp(0.6, 0.55, t), THREE.MathUtils.lerp(0.4, 0.65, t), THREE.MathUtils.lerp(0.1, -0.1, t)], [0.62, 0.38, 0.11], [0.64, 0.36, 0.12], [0.66, 0.34, 0.13], [0.68, 0.32, 0.14], [0.58, 0.42, 0.1], [0.59, 0.44, 0.11], [0.6, 0.46, 0.12], [0.61, 0.48, 0.13], [0.6, 0.43, 0.09], [0.61, 0.45, 0.1], [0.62, 0.47, 0.11], [0.63, 0.49, 0.12], [0.62, 0.44, 0.08], [0.63, 0.46, 0.09], [0.64, 0.48, 0.1], [0.65, 0.5, 0.11], [0.64, 0.45, 0.07], [0.65, 0.47, 0.08], [0.66, 0.49, 0.09], [0.67, 0.51, 0.1]] }),
  ...Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [[THREE.MathUtils.lerp(0.55, 0.65, t), THREE.MathUtils.lerp(0.65, 0.5, t), -0.1], [0.58, 0.63, -0.09], [0.61, 0.61, -0.08], [0.64, 0.59, -0.07], [0.67, 0.57, -0.06], [0.56, 0.7, -0.1], [0.57, 0.72, -0.09], [0.58, 0.74, -0.08], [0.59, 0.76, -0.07], [0.6, 0.7, -0.11], [0.61, 0.72, -0.1], [0.62, 0.74, -0.09], [0.63, 0.76, -0.08], [0.64, 0.7, -0.12], [0.65, 0.72, -0.11], [0.66, 0.74, -0.1], [0.67, 0.76, -0.09], [0.68, 0.7, -0.13], [0.69, 0.72, -0.12], [0.7, 0.74, -0.11], [0.71, 0.76, -0.1]] }),
  ...Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [[THREE.MathUtils.lerp(0.65, 0.5, t), THREE.MathUtils.lerp(0.5, 0.4, t), THREE.MathUtils.lerp(-0.1, 0.0, t)], [0.68, 0.48, -0.09], [0.71, 0.46, -0.08], [0.74, 0.44, -0.07], [0.77, 0.42, -0.06], [0.66, 0.55, -0.1], [0.67, 0.57, -0.09], [0.68, 0.59, -0.08], [0.69, 0.61, -0.07], [0.7, 0.55, -0.11], [0.71, 0.57, -0.1], [0.72, 0.59, -0.09], [0.73, 0.61, -0.08], [0.74, 0.55, -0.12], [0.75, 0.57, -0.11], [0.76, 0.59, -0.1], [0.77, 0.61, -0.09], [0.78, 0.55, -0.13], [0.79, 0.57, -0.12], [0.8, 0.59, -0.11], [0.81, 0.61, -0.1]] }),
  ...Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [[THREE.MathUtils.lerp(0.5, 0.6, t), THREE.MathUtils.lerp(0.4, 0.45, t), THREE.MathUtils.lerp(0, 0.2, t)], [0.52, 0.38, 0.01], [0.54, 0.36, 0.02], [0.56, 0.34, 0.03], [0.58, 0.32, 0.04], [0.48, 0.42, 0], [0.49, 0.44, 0.01], [0.5, 0.46, 0.02], [0.51, 0.48, 0.03], [0.5, 0.43, -0.01], [0.51, 0.45, 0], [0.52, 0.47, 0.01], [0.53, 0.49, 0.02], [0.52, 0.44, -0.02], [0.53, 0.46, -0.01], [0.54, 0.48, 0], [0.55, 0.5, 0.01], [0.54, 0.45, -0.03], [0.55, 0.47, -0.02], [0.56, 0.49, -0.01], [0.57, 0.51, 0]] }),
];
const leftHandFrames = [
  ...Array.from({ length: 30 }, (_, i) => { const t = i / 59; return [[THREE.MathUtils.lerp(0.4, 0.42, t), 0.35, 0.1], [0.38, 0.33, 0.11], [0.36, 0.31, 0.12], [0.34, 0.29, 0.13], [0.32, 0.27, 0.14], [0.42, 0.37, 0.1], [0.41, 0.39, 0.11], [0.4, 0.41, 0.12], [0.39, 0.43, 0.13], [0.4, 0.38, 0.09], [0.39, 0.4, 0.1], [0.38, 0.42, 0.11], [0.37, 0.44, 0.12], [0.38, 0.39, 0.08], [0.37, 0.41, 0.09], [0.36, 0.43, 0.1], [0.35, 0.45, 0.11], [0.36, 0.4, 0.07], [0.35, 0.42, 0.08], [0.34, 0.44, 0.09], [0.33, 0.46, 0.1]] }),
  ...Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [[THREE.MathUtils.lerp(0.42, 0.5, t), THREE.MathUtils.lerp(0.35, 0.4, t), THREE.MathUtils.lerp(0.1, 0.0, t)], [0.4, 0.33, 0.11], [0.38, 0.31, 0.12], [0.36, 0.29, 0.13], [0.34, 0.27, 0.14], [0.44, 0.37, 0.1], [0.43, 0.39, 0.11], [0.42, 0.41, 0.12], [0.41, 0.43, 0.13], [0.42, 0.38, 0.09], [0.41, 0.4, 0.1], [0.4, 0.42, 0.11], [0.39, 0.44, 0.12], [0.4, 0.39, 0.08], [0.39, 0.41, 0.09], [0.38, 0.43, 0.1], [0.37, 0.45, 0.11], [0.38, 0.4, 0.07], [0.37, 0.42, 0.08], [0.36, 0.44, 0.09], [0.35, 0.46, 0.1]] }),
  ...Array.from({ length: 15 }, (_, i) => { const t = i / 14; return [[THREE.MathUtils.lerp(0.5, 0.4, t), THREE.MathUtils.lerp(0.4, 0.45, t), THREE.MathUtils.lerp(0, 0.2, t)], [0.48, 0.38, 0.01], [0.46, 0.36, 0.02], [0.44, 0.34, 0.03], [0.42, 0.32, 0.04], [0.52, 0.42, 0], [0.51, 0.44, 0.01], [0.5, 0.46, 0.02], [0.49, 0.48, 0.03], [0.5, 0.43, -0.01], [0.49, 0.45, 0], [0.48, 0.47, 0.01], [0.47, 0.49, 0.02], [0.48, 0.44, -0.02], [0.47, 0.46, -0.01], [0.46, 0.48, 0], [0.45, 0.5, 0.01], [0.46, 0.45, -0.03], [0.45, 0.47, -0.02], [0.44, 0.49, -0.01], [0.43, 0.51, 0]] }),
];
const faceFrames = Array.from({ length: 60 }, (_, i) => { const t = Math.sin((i / 59) * Math.PI); return Array.from({ length: 468 }, (v, j) => [0.5, 0.5 + t * 0.02, 0]); });
const animationFrames = rightHandFrames.map((rhFrame, i) => generateFullKeypointsFromHands(rhFrame, leftHandFrames[i], faceFrames[i]));

const mockServerResponse = {
  "gesture": "Haqiqiy Namuna", "text": "Реальный пример", "fps": 30, "duration_seconds": 2.0, "num_frames": animationFrames.length,
  "animation_data": { "frames": animationFrames }
};

const BONE_MAPPING = { wrist: 'Bone', thumb: ['Bone001', 'Bone002', 'Bone003'], index: ['Bone004', 'Bone005', 'Bone006'], middle: ['Bone007', 'Bone008', 'Bone009'], ring: ['Bone010', 'Bone011', 'Bone012'], pinky: ['Bone013', 'Bone014', 'Bone015'] };

// O'ZGARISH: Har bir qo'l uchun alohida sozlamalar obyekti yaratildi.
// Bu har bir qo'l ishorasini mustaqil ravishda o'zgartirish imkonini beradi.
const RIGHT_HAND_GESTURES = {
  rest: { thumb: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -1 }, { x: 0, y: 0, z: 0 }], index: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }], middle: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }], ring: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }], pinky: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }] },
  fist: { thumb: [{ x: 0.5, y: 0, z: 0.5 }, { x: 1.2, y: 0, z: 0 }, { x: 1.2, y: 0, z: 1 }], index: [{ x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }], middle: [{ x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }], ring: [{ x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }], pinky: [{ x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }] },
  peace: { thumb: [{ x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 2.2 }], index: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }], middle: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }], ring: [{ x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }], pinky: [{ x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }] },
};

// Chap qo'l uchun alohida sozlamalar
const LEFT_HAND_GESTURES = {
  rest: { thumb: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: -1 }, { x: 0, y: 0, z: 0 }], index: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }], middle: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }], ring: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }], pinky: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }] },
  fist: { thumb: [{ x: 0.5, y: 0, z: -0.5 }, { x: 1.2, y: 0, z: 0 }, { x: 1.2, y: 0, z: 1 }], index: [{ x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }], middle: [{ x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }], ring: [{ x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }], pinky: [{ x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }] },
  peace: { thumb: [{ x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 2.2 }], index: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }], middle: [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }], ring: [{ x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }], pinky: [{ x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }, { x: 1.57, y: 0, z: 0 }] },
};

const GESTURE_NAMES = Object.keys(RIGHT_HAND_GESTURES);

function lerpRotation(current, target, factor) { return { x: THREE.MathUtils.lerp(current.x, target.x, factor), y: THREE.MathUtils.lerp(current.y, target.y, factor), z: THREE.MathUtils.lerp(current.z, target.z, factor) }; }

// --- COMPONENTS ---

function Hand({ scene, hand, position, animationMode, gesture, liveData, transitionSpeed, frameQueue, setFrameQueue }) {
  const groupRef = useRef();
  const bonesRef = useRef({});
  const currentRotations = useRef({});
  const clockRef = useRef(new THREE.Clock());


  // Animatsiyani 30 FPS tezlikda ijro etish uchun
  const lastFrameTime = useRef(0);
  const FRAME_DURATION = 1 / 30; // 30 FPS uchun (~33.3ms)

  useEffect(() => {
    const bones = {};
    scene.traverse((object) => {
      if (object.isBone) {
        bones[object.name] = object;
        currentRotations.current[object.name] = { x: 0, y: 0, z: 0 };
      }
    });
    bonesRef.current = bones;
  }, [scene]);

  useEffect(() => {
    if (animationMode === 'landmarks' && liveData) {
      clockRef.current.start();
    }
  }, [liveData, animationMode]);

  useFrame(() => {
    const bones = bonesRef.current;
    if (Object.keys(bones).length === 0) return;

    if (animationMode === 'gestures') {
      // O'ZGARISH: Har bir qo'l o'zining sozlamalar to'plamini ishlatadi.
      const gestureSet = hand === 'right' ? RIGHT_HAND_GESTURES : LEFT_HAND_GESTURES;
      const targetGesture = gestureSet[gesture] || gestureSet.rest;

      Object.entries(BONE_MAPPING).forEach(([fingerName, boneNames]) => {
        if (fingerName === 'wrist' || !Array.isArray(boneNames)) return;
        boneNames.forEach((boneName, index) => {
          const bone = bones[boneName];
          if (!bone) return;
          const targetRotation = targetGesture[fingerName][index];
          const newRotation = lerpRotation(currentRotations.current[boneName], targetRotation, transitionSpeed);
          bone.rotation.set(newRotation.x, newRotation.y, newRotation.z);
          currentRotations.current[boneName] = newRotation;
        });
      });
    }

    else if (animationMode === 'landmarks' && liveData?.animation_data?.frames) {
      const allFrames = liveData.animation_data.frames;
      if (!allFrames || allFrames.length === 0) return;

      const fps = liveData.fps || 30;
      const elapsedTime = clockRef.current.getElapsedTime();
      const duration = allFrames.length / fps;
      const loopedTime = elapsedTime % duration;
      const frameIndex = Math.floor(loopedTime * fps);

      const fullKeypoints = allFrames[frameIndex];
      if (!fullKeypoints) return;

      const currentLandmarks = extractHandKeypoints(fullKeypoints, hand);
      if (currentLandmarks.length === 0) {
        if (groupRef.current) groupRef.current.visible = false;
        return;
      };
      if (groupRef.current) groupRef.current.visible = true;

      const wristLandmark = currentLandmarks[0];
      if (bones.Bone && wristLandmark) {
        const correctedX = 1.0 - wristLandmark[0];
        const wristPos = new THREE.Vector3((correctedX - 0.5) * 3, (wristLandmark[1] - 0.5) * -3, wristLandmark[2] * 3);
        bones.Bone.position.copy(wristPos);
      }

      const landmarkBoneMap = { 'Bone001': [1, 2, 3], 'Bone002': [2, 3, 4], 'Bone004': [5, 6, 7], 'Bone005': [6, 7, 8], 'Bone007': [9, 10, 11], 'Bone008': [10, 11, 12], 'Bone010': [13, 14, 15], 'Bone011': [14, 15, 16], 'Bone013': [17, 18, 19], 'Bone014': [18, 19, 20] };

      Object.entries(landmarkBoneMap).forEach(([boneName, indices]) => {
        const bone = bones[boneName];
        if (!bone) return;

        const p1 = new THREE.Vector3().fromArray(currentLandmarks[indices[0]]);
        const p2 = new THREE.Vector3().fromArray(currentLandmarks[indices[1]]);
        const p3 = new THREE.Vector3().fromArray(currentLandmarks[indices[2]]);

        const vA = new THREE.Vector3().subVectors(p2, p1);
        const vB = new THREE.Vector3().subVectors(p3, p2);
        const angle = vA.angleTo(vB);
        let rotationValue = Math.max(0, Math.PI - angle) * 1.2;

        rotationValue *= -1;

        if (boneName.startsWith('Bone001') || boneName.startsWith('Bone002') || boneName.startsWith('Bone003')) {
          bone.rotation.z = rotationValue;
        } else {
          bone.rotation.x = rotationValue;
        }
      });
    }
  });

  return (
    <group ref={groupRef} position={position}>
      <primitive
        object={scene}
        scale={hand === 'left' ? [-3, 3, 3] : 3} // Chap qo'l uchun to'g'ri ko'zgu aksi
        rotation={[0, Math.PI, 0]} // Qo'llarni o'quvchiga qaratish
        position={[0, -0.5, 0]}
      />
    </group>
  );
}

export default function App() {
  const [animationMode, setAnimationMode] = useState('landmarks');
  const [rightGesture, setRightGesture] = useState('rest');
  const [leftGesture, setLeftGesture] = useState('rest');
  const [liveData, setLiveData] = useState(mockServerResponse);
  const [status, setStatus] = useState(`'${mockServerResponse.gesture}' ishorasi ijro etilmoqda.`);
  const [customData, setCustomData] = useState('');

  const [frameQueue, setFrameQueue] = useState([]);
  const ws = useRef(null);

  useEffect(() => {
    ws.current = new WebSocket('ws://localhost:8000/ws');

    ws.current.onopen = () => {
      console.log('WebSocket connected!');
      setStatus("Zoom'ga ulanildi, gapirishingizni kutilmoqda...");
    }

    ws.current.onmessage = (event) => {
      const message = JSON.parse(event.data);

      if (message.type === 'animation_frame') {
        setFrameQueue(prevQueue => [...prevQueue, message.data]);
      } else if (message.type === 'status_update') {
        setStatus(message.text);
      }
    };

    ws.current.onclose = () => {
      console.log('WebSocket disconnected');
      setStatus('Aloqa uzildi.');
    };

    return () => {
      ws.current.close();
    };
  }, []);

  const gltf = useGLTF('/hand2.glb');

  const rightHandScene = useMemo(() => SkeletonUtils.clone(gltf.scene), [gltf]);
  const leftHandScene = useMemo(() => SkeletonUtils.clone(gltf.scene), [gltf]);

  const handleCustomDataPlay = () => {
    setStatus('Ma\'lumotlar tahlil qilinmoqda...');
    try {
      const parsedData = JSON.parse(customData);
      if (!parsedData.animation_data || !parsedData.animation_data.frames) {
        throw new Error('Ma\'lumotlar tuzilishi noto\'g\'ri: "animation_data.frames" topilmadi.');
      }
      setLiveData(parsedData);
      setAnimationMode('landmarks');
      setStatus(`'${parsedData.gesture}' ishorasi ijro etilmoqda.`);
    } catch (e) {
      console.error("JSON tahlilida xatolik:", e);
      setStatus(`Xato: JSON formati noto'g'ri. (${e.message})`);
      setLiveData(null);
    }
  }

  return (
    <div style={{ width: '100vw', height: '100vh', background: '' }}>
      <Canvas camera={{ position: [0, 0.2, 2.5], fov: 60 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        {/* O'ZGARISH: Kamerani aylantirish imkoniyati qaytarildi. */}
        <OrbitControls />
        <React.Suspense fallback={null}>
          <Hand
            scene={rightHandScene}
            hand="right"
            position={[-4.7, 0, 0]}
            animationMode={animationMode}
            gesture={rightGesture}
            liveData={liveData}
            transitionSpeed={0.2}
            setFrameQueue={setFrameQueue}
          />
          <Hand
            scene={leftHandScene}
            hand="left"
            position={[0.7, 0, 0]}
            animationMode={animationMode}
            gesture={leftGesture}
            liveData={liveData}
            transitionSpeed={0.2}
            setFrameQueue={setFrameQueue}
          />
        </React.Suspense>

        <Html right position={[10, 10, 0]}>
          <div style={{ background: 'rgba(0,0,0,0.7)', borderRadius: '10px', color: 'white', width: '300px' }}>
            <h3 style={{ margin: '0 0 15px 0', textAlign: 'center' }}>Boshqaruv Paneli</h3>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '15px' }}>
              <button onClick={() => { setAnimationMode('gestures'); setLiveData(null); setStatus('Tayyor ishoralardan birini tanlang.'); }} style={{ flex: 1, padding: '10px', background: animationMode === 'gestures' ? '#667eea' : '#444', border: 'none', color: 'white', borderRadius: '5px', cursor: 'pointer' }}>Tayyor Ishoralar</button>
            </div>

            {animationMode === 'gestures' && (
              // O'ZGARISH: Har bir qo'l uchun alohida boshqaruv paneli qo'shildi.
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div>
                  <h4 style={{ textAlign: 'center', margin: '0 0 10px 0' }}>Chap Qo'l</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                    {GESTURE_NAMES.map(name => (
                      <button key={`left-${name}`} onClick={() => setLeftGesture(name)} style={{ padding: '8px', textTransform: 'capitalize', background: leftGesture === name ? '#764ba2' : '#555', border: 'none', color: 'white', borderRadius: '5px', cursor: 'pointer' }}>{name}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 style={{ textAlign: 'center', margin: '0 0 10px 0' }}>O'ng Qo'l</h4>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                    {GESTURE_NAMES.map(name => (
                      <button key={`right-${name}`} onClick={() => setRightGesture(name)} style={{ padding: '8px', textTransform: 'capitalize', background: rightGesture === name ? '#764ba2' : '#555', border: 'none', color: 'white', borderRadius: '5px', cursor: 'pointer' }}>{name}</button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div style={{ marginTop: '20px' }}>
              <h4 style={{ textAlign: 'center', margin: '0 0 10px 0' }}>Maxsus Ma'lumotlarni Sinash (JSON)</h4>
              <textarea
                value={customData}
                onChange={(e) => setCustomData(e.target.value)}
                placeholder="Bu yerga JSON formatidagi animatsiya ma'lumotlarini joylashtiring..."
                style={{ width: '100%', minHeight: '80px', background: '#222', color: '#eee', border: '1px solid #555', borderRadius: '5px', padding: '10px', boxSizing: 'border-box', fontFamily: 'monospace' }}
              />
              <button onClick={handleCustomDataPlay} style={{ width: '100%', padding: '12px', marginTop: '10px', background: '#27ae60', border: 'none', color: 'white', borderRadius: '5px', cursor: 'pointer', fontSize: '16px' }}>
                Ishga Tushirish
              </button>
            </div>

            <div style={{ textAlign: 'center', opacity: 0.9, fontSize: '14px', minHeight: '20px', marginTop: '15px', fontStyle: 'italic' }}>
              {status}
            </div>
          </div>
        </Html>
      </Canvas>
    </div>
  );
}

useGLTF.preload('/hand2.glb');

