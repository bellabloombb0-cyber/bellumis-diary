"use client";

import { useTexture } from "@react-three/drei";
import { SRGBColorSpace } from "three";

// The two maps use the same crop: Bella's photograph and its petal outline.
export default function WateringCanFlower() {
  const [photo, petals] = useTexture([
    "/images/watering-can-yellow-flower.webp",
    "/images/watering-can-petals.svg",
  ], ([color]) => { color.colorSpace = SRGBColorSpace; });

  return (
    <mesh>
      {/* Match the body's taper and wrap the print around its front. */}
      <cylinderGeometry args={[0.681, 0.793, 0.96, 24, 1, true, -0.65, 1.3]} />
      <meshStandardMaterial map={photo} alphaMap={petals} alphaTest={0.45}
        roughness={0.55} metalness={0.03} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  );
}
