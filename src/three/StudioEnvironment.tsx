import {useEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

interface StudioEnvironmentProps {
  fogDensity?: number;
  backgroundHex?: string;
}

export function StudioEnvironment({
  fogDensity = 0.018,
  backgroundHex = '#080B18',
}: StudioEnvironmentProps) {
  const {gl, scene} = useThree();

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

  return (
    <>
      <hemisphereLight args={['#8FA8FF', '#0B0E20', 0.45]} />
      <directionalLight position={[12, 16, 10]} intensity={1.8} color="#F1F2FF" />
      <directionalLight position={[-14, -6, -10]} intensity={0.85} color="#725BFF" />
      <pointLight position={[0, 4, 8]} intensity={1.1} distance={40} color="#35DDF5" />
    </>
  );
}
