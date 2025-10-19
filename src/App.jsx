import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, useGLTF, Html, useHelper } from '@react-three/drei';
import * as THREE from 'three';

// Bone mapping configuration
const BONE_MAPPING = {
  wrist: 'Bone',
  thumb: ['Bone001', 'Bone002', 'Bone003'],
  index: ['Bone004', 'Bone005', 'Bone006'],
  middle: ['Bone007', 'Bone008', 'Bone009'],
  ring: ['Bone010', 'Bone011', 'Bone012'],
  pinky: ['Bone013', 'Bone014', 'Bone015']
};

// Gesture presets with full 3D rotations
const GESTURE_PRESETS = {
  rest: {
    thumb: [
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 }
    ],
    index: [
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 }
    ],
    middle: [
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 }
    ],
    ring: [
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 }
    ],
    pinky: [
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 }
    ]
  },
  fist: {
    thumb: [
      { x: -0.3, y: 0.4, z: 0.6 },
      { x: -0.2, y: 0.2, z: 0.8 },
      { x: -0.1, y: 0.1, z: 0.6 }
    ],
    index: [
      { x: 1.4, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
      { x: 1.3, y: 0, z: 0 }
    ],
    middle: [
      { x: 1.4, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
      { x: 1.3, y: 0, z: 0 }
    ],
    ring: [
      { x: 1.4, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
      { x: 1.3, y: 0, z: 0 }
    ],
    pinky: [
      { x: 1.4, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
      { x: 1.3, y: 0, z: 0 }
    ]
  },
  peace: {
    thumb: [
      { x: 0.2, y: 0.3, z: 0.8 },
      { x: 0, y: 0, z: 1.2 },
      { x: 0, y: 0, z: 1.0 }
    ],
    index: [
      { x: -0.1, y: -0.2, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 }
    ],
    middle: [
      { x: -0.1, y: 0.2, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 }
    ],
    ring: [
      { x: 1.4, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
      { x: 1.3, y: 0, z: 0 }
    ],
    pinky: [
      { x: 1.4, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
      { x: 1.3, y: 0, z: 0 }
    ]
  },
  point: {
    thumb: [
      { x: 0.2, y: 0.3, z: 0.8 },
      { x: 0, y: 0, z: 1.2 },
      { x: 0, y: 0, z: 1.0 }
    ],
    index: [
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 }
    ],
    middle: [
      { x: 1.4, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
      { x: 1.3, y: 0, z: 0 }
    ],
    ring: [
      { x: 1.4, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
      { x: 1.3, y: 0, z: 0 }
    ],
    pinky: [
      { x: 1.4, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
      { x: 1.3, y: 0, z: 0 }
    ]
  },
  thumbsUp: {
    thumb: [
      { x: -0.3, y: -0.5, z: -0.2 },
      { x: -0.2, y: 0, z: 0 },
      { x: -0.1, y: 0, z: 0 }
    ],
    index: [
      { x: 1.4, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
      { x: 1.3, y: 0, z: 0 }
    ],
    middle: [
      { x: 1.4, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
      { x: 1.3, y: 0, z: 0 }
    ],
    ring: [
      { x: 1.4, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
      { x: 1.3, y: 0, z: 0 }
    ],
    pinky: [
      { x: 1.4, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
      { x: 1.3, y: 0, z: 0 }
    ]
  },
  rock: {
    thumb: [
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 }
    ],
    index: [
      { x: -0.2, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 }
    ],
    middle: [
      { x: 1.4, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
      { x: 1.3, y: 0, z: 0 }
    ],
    ring: [
      { x: 1.4, y: 0, z: 0 },
      { x: 1.5, y: 0, z: 0 },
      { x: 1.3, y: 0, z: 0 }
    ],
    pinky: [
      { x: -0.2, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 },
      { x: 0, y: 0, z: 0 }
    ]
  }
};

// Smooth interpolation helper
function lerpRotation(current, target, factor) {
  return {
    x: THREE.MathUtils.lerp(current.x, target.x, factor),
    y: THREE.MathUtils.lerp(current.y, target.y, factor),
    z: THREE.MathUtils.lerp(current.z, target.z, factor)
  };
}

// Enhanced Hand Model Component
function EnhancedHandModel({ gesture, transitionSpeed = 0.1, showSkeleton = false }) {
  const { scene } = useGLTF('/hand2.glb');
  const groupRef = useRef();
  const bonesRef = useRef({});
  const currentRotations = useRef({});
  const [isLoaded, setIsLoaded] = useState(false);

  // Skeleton helper
  const skeletonHelper = useRef();
  useHelper(showSkeleton && groupRef.current, THREE.SkeletonHelper, 'yellow');

  // Initialize bones and current rotations
  useEffect(() => {
    const bones = {};
    const rotations = {};

    scene.traverse((object) => {
      if (object.isBone) {
        bones[object.name] = object;
        rotations[object.name] = { x: 0, y: 0, z: 0 };
      }
    });

    bonesRef.current = bones;
    currentRotations.current = rotations;
    setIsLoaded(true);

    console.log('Initialized bones:', Object.keys(bones));
  }, [scene]);

  // Optimized animation frame
  useFrame((state, delta) => {
    if (!isLoaded) return;

    const targetGesture = GESTURE_PRESETS[gesture] || GESTURE_PRESETS.rest;
    const bones = bonesRef.current;
    const rotations = currentRotations.current;

    // Animate each finger
    Object.entries(BONE_MAPPING).forEach(([fingerName, boneNames]) => {
      if (fingerName === 'wrist') return;

      boneNames.forEach((boneName, index) => {
        const bone = bones[boneName];
        if (!bone) return;

        const targetRotation = targetGesture[fingerName][index];
        const currentRotation = rotations[boneName];

        // Smooth interpolation
        const newRotation = lerpRotation(
          currentRotation,
          targetRotation,
          transitionSpeed
        );

        // Apply rotation
        bone.rotation.x = newRotation.x;
        bone.rotation.y = newRotation.y;
        bone.rotation.z = newRotation.z;

        // Update stored rotation
        rotations[boneName] = newRotation;
      });
    });

    // Optional: Add subtle idle animation
    if (gesture === 'rest' && bones[BONE_MAPPING.wrist]) {
      const time = state.clock.getElapsedTime();
      bones[BONE_MAPPING.wrist].rotation.y = Math.sin(time * 0.5) * 0.05;
      bones[BONE_MAPPING.wrist].position.y = Math.sin(time * 0.8) * 0.02;
    }
  });

  return (
    <group ref={groupRef}>
      <primitive object={scene} scale={3} position={[0, -0.5, 0]} />
    </group>
  );
}

// Animation Timeline Component
function AnimationTimeline({ gestures, duration, onGestureChange, isPlaying }) {
  const [progress, setProgress] = useState(0);
  const animationRef = useRef();

  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      return;
    }

    const startTime = Date.now();
    const animate = () => {
      const elapsed = (Date.now() - startTime) / 1000;
      const normalizedProgress = (elapsed % duration) / duration;

      setProgress(normalizedProgress);

      // Calculate current gesture based on progress
      const gestureIndex = Math.floor(normalizedProgress * gestures.length);
      onGestureChange(gestures[gestureIndex]);

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying, gestures, duration, onGestureChange]);

  return (
    <div style={{
      width: '100%',
      height: '8px',
      background: 'rgba(255,255,255,0.1)',
      borderRadius: '4px',
      overflow: 'hidden',
      marginTop: '10px'
    }}>
      <div style={{
        width: `${progress * 100}%`,
        height: '100%',
        background: 'linear-gradient(90deg, #667eea, #764ba2)',
        transition: 'width 0.1s'
      }} />
    </div>
  );
}

// Main App Component
export default function App() {
  const [currentGesture, setCurrentGesture] = useState('rest');
  const [isPlaying, setIsPlaying] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(false);
  const [transitionSpeed, setTransitionSpeed] = useState(0.1);
  const [sequenceMode, setSequenceMode] = useState(false);

  // Animation sequence
  const animationSequence = useMemo(() => [
    'rest', 'fist', 'rest', 'peace', 'rest',
    'point', 'rest', 'thumbsUp', 'rest', 'rock'
  ], []);

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
      position: 'relative'
    }}>
      <Canvas
        camera={{ position: [1, 0.5, 2], fov: 45 }}
        shadows
      >
        <ambientLight intensity={0.6} />
        <directionalLight
          position={[5, 5, 5]}
          intensity={1.5}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />
        <pointLight position={[-5, 5, -5]} intensity={0.5} color="#764ba2" />

        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={1}
          maxDistance={5}
        />

        <React.Suspense fallback={null}>
          <EnhancedHandModel
            gesture={currentGesture}
            transitionSpeed={transitionSpeed}
            showSkeleton={showSkeleton}
          />
        </React.Suspense>

        {/* Ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]} receiveShadow>
          <planeGeometry args={[10, 10]} />
          <shadowMaterial opacity={0.3} />
        </mesh>

        {/* Control Panel */}
        <Html position={[0, -1.8, 0]} right>
          <div style={{
            background: 'rgba(0, 0, 0, 0.9)',
            padding: '25px',
            borderRadius: '15px',
            color: 'white',
            minWidth: '300px',
            backdropFilter: 'blur(15px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
          }}>
            <h3 style={{
              margin: '0 0 20px 0',
              fontSize: '20px',
              textAlign: 'center',
              background: 'linear-gradient(90deg, #667eea, #764ba2)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>
              🤚 Advanced Hand Animation System
            </h3>

            {/* Gesture Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '10px',
              marginBottom: '20px'
            }}>
              {Object.keys(GESTURE_PRESETS).map(gestureName => (
                <button
                  key={gestureName}
                  onClick={() => setCurrentGesture(gestureName)}
                  style={{
                    padding: '10px',
                    background: currentGesture === gestureName
                      ? 'linear-gradient(135deg, #667eea, #764ba2)'
                      : 'rgba(255, 255, 255, 0.1)',
                    border: 'none',
                    borderRadius: '8px',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: currentGesture === gestureName ? 'bold' : 'normal',
                    transition: 'all 0.3s',
                    textTransform: 'capitalize'
                  }}
                  onMouseEnter={(e) => {
                    if (currentGesture !== gestureName) {
                      e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (currentGesture !== gestureName) {
                      e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                    }
                  }}
                >
                  {gestureName === 'thumbsUp' ? '👍 Thumbs Up' :
                    gestureName === 'peace' ? '✌️ Peace' :
                      gestureName === 'fist' ? '✊ Fist' :
                        gestureName === 'point' ? '👉 Point' :
                          gestureName === 'rock' ? '🤘 Rock' :
                            gestureName === 'rest' ? '✋ Rest' :
                              gestureName}
                </button>
              ))}
            </div>

            {/* Controls */}
            <div style={{ marginBottom: '15px' }}>
              <label style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '10px'
              }}>
                <span>Transition Speed: {transitionSpeed.toFixed(2)}</span>
                <input
                  type="range"
                  min="0.01"
                  max="0.3"
                  step="0.01"
                  value={transitionSpeed}
                  onChange={(e) => setTransitionSpeed(parseFloat(e.target.value))}
                  style={{
                    width: '200px',
                    cursor: 'pointer'
                  }}
                />
              </label>

              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                marginBottom: '10px'
              }}>
                <input
                  type="checkbox"
                  checked={showSkeleton}
                  onChange={(e) => setShowSkeleton(e.target.checked)}
                  style={{ cursor: 'pointer' }}
                />
                Show Skeleton
              </label>

              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}>
                <input
                  type="checkbox"
                  checked={sequenceMode}
                  onChange={(e) => {
                    setSequenceMode(e.target.checked);
                    if (!e.target.checked) setIsPlaying(false);
                  }}
                  style={{ cursor: 'pointer' }}
                />
                Animation Sequence Mode
              </label>
            </div>

            {/* Sequence Controls */}
            {sequenceMode && (
              <div>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: isPlaying
                      ? 'linear-gradient(135deg, #e74c3c, #c0392b)'
                      : 'linear-gradient(135deg, #27ae60, #229954)',
                    border: 'none',
                    borderRadius: '8px',
                    color: 'white',
                    cursor: 'pointer',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    marginBottom: '10px'
                  }}
                >
                  {isPlaying ? '⏸ Pause Sequence' : '▶ Play Sequence'}
                </button>

                <AnimationTimeline
                  gestures={animationSequence}
                  duration={10}
                  onGestureChange={setCurrentGesture}
                  isPlaying={isPlaying}
                />
              </div>
            )}

            {/* Info */}
            <div style={{
              fontSize: '12px',
              opacity: 0.6,
              textAlign: 'center',
              marginTop: '15px',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              paddingTop: '15px'
            }}>
              💡 Enhanced with 3D rotations, smooth transitions & gesture presets
            </div>
          </div>
        </Html>
      </Canvas>
    </div>
  );
}

// Preload model
useGLTF.preload('/hand2.glb');
