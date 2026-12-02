import * as THREE from 'three';

export function createStarSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(241, 242, 255, 1)');
  grad.addColorStop(0.25, 'rgba(241, 242, 255, 0.7)');
  grad.addColorStop(0.6, 'rgba(114, 91, 255, 0.16)');
  grad.addColorStop(1, 'rgba(8, 11, 24, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
