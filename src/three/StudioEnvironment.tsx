import {useEffect, useRef} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

interface StudioEnvironmentProps {
  fogDensity?: number;
  backgroundHex?: string;
  animateRim?: boolean;
}

export function StudioEnvironment({
  fogDensity = 0.018,
  backgroundHex = '#080B18',
  animateRim = false,
}: StudioEnvironmentProps) {
  const {gl, scene} = useThree();
  const rimLightRef = useRef<THREE.PointLight>(null);

  useEffect(() => {
    const prevEnv = scene.environment;
    const prevFog = scene.fog;
    const prevBg = scene.background;

    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const renderTarget = pmremGenerator.fromScene(roomEnv, 0.04);

    scene.environment = renderTarget.texture;
    scene.background = new THREE.Color(backgroundHex);
    scene.fog = new THREE.FogExp2(backgroundHex, fogDensity);

    roomEnv.dispose();
    pmremGenerator.dispose();

    return () => {
      renderTarget.dispose();
      scene.environment = prevEnv;
      scene.fog = prevFog;
      scene.background = prevBg;
    };
  }, [gl, scene, fogDensity, backgroundHex]);

  useFrame((state) => {
    if (!animateRim || !rimLightRef.current) return;
    const t = state.clock.elapsedTime;
    rimLightRef.current.position.x = Math.cos(t * 0.28) * 6.5;
    rimLightRef.current.position.y = 3.2 + Math.sin(t * 0.42) * 1.4;
    rimLightRef.current.position.z = 5.5 + Math.sin(t * 0.28) * 2.0;
    rimLightRef.current.intensity = 1.05 + Math.sin(t * 0.9) * 0.18;
  });

  return (
    <>
      <hemisphereLight args={['#8FA8FF', '#0B0E20', 0.48]} />
      <directionalLight position={[12, 16, 10]} intensity={1.85} color="#F1F2FF" />
      <directionalLight position={[-14, -6, -10]} intensity={0.85} color="#725BFF" />
      <pointLight
        ref={rimLightRef}
        position={[0, 4, 8]}
        intensity={1.1}
        distance={40}
        color="#35DDF5"
      />
    </>
  );
}
