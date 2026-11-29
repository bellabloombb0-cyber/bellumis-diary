"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sparkles, useTexture } from "@react-three/drei";
import gsap from "gsap";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

type ScrollRef = { current: number };

const chapters = [
  { id: "grow", number: "01", label: "Bellumi’s Diary", title: "Growing something true.", note: "A little water. A little patience." },
  { id: "butterfly", number: "02", label: "The way opens", title: "Follow what feels alive.", note: "Let it lead you." },
  { id: "music", number: "03", label: "Music", title: "The thing I love.", note: "A song can be a home." },
  { id: "portugal", number: "04", label: "Portugal", title: "The place I grew up.", note: "Light, wild nature, home." },
  { id: "letter", number: "05", label: "A Letter for You", title: "Come a little closer.", note: "There is no rush here." },
] as const;

const blend = (first: THREE.Color, second: THREE.Color, amount: number) => first.clone().lerp(second, amount);
const eased = (value: number, start: number, end: number) => THREE.MathUtils.smoothstep(value, start, end);

function CameraAndLight({ scroll }: { scroll: ScrollRef }) {
  const { camera, scene } = useThree();
  const smooth = useRef(0);
  const night = useMemo(() => new THREE.Color("#191025"), []);
  const lilac = useMemo(() => new THREE.Color("#563567"), []);
  const moss = useMemo(() => new THREE.Color("#355748"), []);
  const paper = useMemo(() => new THREE.Color("#cab9d8"), []);

  useFrame((_, delta) => {
    smooth.current = THREE.MathUtils.damp(smooth.current, scroll.current, 4.4, delta);
    const progress = smooth.current;
    const background = progress < 0.43
      ? blend(night, lilac, progress / 0.43)
      : progress < 0.75
        ? blend(lilac, moss, (progress - 0.43) / 0.32)
        : blend(moss, paper, (progress - 0.75) / 0.25);

    scene.background = background;
    camera.position.x = Math.sin(progress * Math.PI * 1.65) * 0.42;
    camera.position.y = Math.cos(progress * Math.PI * 1.1) * 0.18;
    camera.position.z = 8.1 - progress * 2.85;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

function WateringCan({ scroll, tip }: { scroll: ScrollRef; tip: THREE.Vector3 }) {
  const can = useRef<THREE.Group>(null);
  const nozzle = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (!can.current) return;
    const progress = scroll.current;
    const water = eased(progress, 0.02, 0.15);
    const leaving = eased(progress, 0.28, 0.4);
    const fit = Math.min(1, state.size.width / state.size.height * 0.92);
    can.current.rotation.z = THREE.MathUtils.damp(can.current.rotation.z, 0.08 + water * 0.75, 4.6, delta);
    can.current.rotation.y = THREE.MathUtils.damp(can.current.rotation.y, -0.18, 4.6, delta);
    can.current.position.set(1.35 * fit + leaving * 2.4, 1.04 + leaving * 1.4, 0.72);
    can.current.scale.setScalar(fit * (1 - leaving * 0.44));
    can.current.visible = leaving < 0.98;
    nozzle.current?.getWorldPosition(tip);
  });

  return <group ref={can}>
    <mesh castShadow>
      <cylinderGeometry args={[0.66, 0.8, 1.2, 40]} />
      <meshStandardMaterial color="#caa5d8" roughness={0.28} metalness={0.2} />
    </mesh>
    <mesh position={[0, 0.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.55, 0.1, 12, 48]} />
      <meshStandardMaterial color="#e7d2ee" roughness={0.26} metalness={0.18} />
    </mesh>
    <mesh position={[0.58, 0.06, -0.06]} rotation={[0, 0, -Math.PI / 2]}>
      <torusGeometry args={[0.58, 0.1, 12, 48, Math.PI]} />
      <meshStandardMaterial color="#b184bf" roughness={0.32} metalness={0.15} />
    </mesh>
    <mesh position={[-1.02, 0.12, 0]} rotation={[0, 0, Math.PI / 3]}>
      <cylinderGeometry args={[0.18, 0.28, 1.62, 24]} />
      <meshStandardMaterial color="#caa5d8" roughness={0.3} metalness={0.18} />
    </mesh>
    <mesh ref={nozzle} position={[-1.72, 0.52, 0]} rotation={[Math.PI / 2, Math.PI / 3, 0]}>
      <torusGeometry args={[0.23, 0.07, 12, 32]} />
      <meshStandardMaterial color="#e7d2ee" roughness={0.25} metalness={0.18} />
    </mesh>
  </group>;
}

function WaterDrops({ scroll, tip }: { scroll: ScrollRef; tip: THREE.Vector3 }) {
  const drops = useRef<Array<THREE.Mesh | null>>([]);
  const droplets = useMemo(() => Array.from({ length: 24 }, (_, index) => ({
    delay: index / 24,
    x: ((index * 31) % 9 - 4) * 0.035,
    z: ((index * 13) % 7 - 3) * 0.035,
  })), []);

  useFrame((state) => {
    const progress = scroll.current;
    const pouring = eased(progress, 0.015, 0.11) * (1 - eased(progress, 0.27, 0.38));
    const time = state.clock.getElapsedTime();

    drops.current.forEach((drop, index) => {
      if (!drop) return;
      const detail = droplets[index];
      const flow = (time * 0.9 + detail.delay) % 1;
      drop.visible = pouring > 0.02;
      drop.position.set(tip.x * (1 - flow) + flow * detail.x, THREE.MathUtils.lerp(tip.y, -0.25, flow * flow), THREE.MathUtils.lerp(tip.z, 0.26, flow) + flow * detail.z);
      drop.scale.setScalar((0.018 + (1 - flow) * 0.018) * pouring);
    });
  });

  return <group>{droplets.map((_, index) => <mesh key={index} ref={(node) => { drops.current[index] = node; }}>
    <sphereGeometry args={[1, 12, 12]} />
    <meshPhysicalMaterial color="#d9f2ff" transparent opacity={0.78} roughness={0.08} transmission={0.2} />
  </mesh>)}</group>;
}

function FlowerPetals({ scroll }: { scroll: ScrollRef }) {
  const bloom = useRef<THREE.Group>(null);
  const flowerMap = useTexture("/images/passiflora-hero.jpeg");
  const petals = useMemo(() => Array.from({ length: 10 }, (_, index) => index), []);

  useEffect(() => {
    flowerMap.colorSpace = THREE.SRGBColorSpace;
    flowerMap.anisotropy = 4;
  }, [flowerMap]);

  useFrame((state, delta) => {
    if (!bloom.current) return;
    const progress = scroll.current;
    const growth = eased(progress, 0.06, 0.34);
    const music = eased(progress, 0.38, 0.55);
    const portugal = eased(progress, 0.58, 0.73);
    bloom.current.rotation.z += delta * 0.06;
    bloom.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 0.28) * 0.04 - music * 0.16;
    bloom.current.position.set(-music * 1.85 - portugal * 0.85, -0.06 + portugal * 1.15, 0.12 - portugal * 0.9);
    bloom.current.scale.setScalar(0.16 + growth * 1.1 - music * 0.25 - portugal * 0.22);
  });

  return <group ref={bloom}>
    {petals.map((index) => {
      const angle = (index / petals.length) * Math.PI * 2;
      return <mesh key={index} position={[Math.cos(angle) * 2.48, Math.sin(angle) * 2.48, -0.44]} rotation={[0, 0, angle]} scale={[0.64, 1.35, 0.25]}>
        <sphereGeometry args={[1, 28, 20]} />
        <meshStandardMaterial color={index % 2 ? "#d8c1e5" : "#a982c4"} transparent opacity={0.84} roughness={0.34} metalness={0.06} />
      </mesh>;
    })}
    <mesh position={[0, 0, 0.12]}>
      <circleGeometry args={[2.35, 72]} />
      <meshBasicMaterial map={flowerMap} transparent opacity={0.98} toneMapped={false} />
    </mesh>
  </group>;
}

function LivingWorld({ scroll }: { scroll: ScrollRef }) {
  const tip = useMemo(() => new THREE.Vector3(), []);
  const guitarMap = useTexture("/images/music/bella-with-guitar.png?v=2");
  const forestMap = useTexture("/images/portugal-forest.jpg");
  const music = useRef<THREE.Mesh>(null);
  const forest = useRef<THREE.Mesh>(null);
  const letter = useRef<THREE.Mesh>(null);

  useEffect(() => {
    [guitarMap, forestMap].forEach((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
    });
  }, [guitarMap, forestMap]);

  useFrame((state) => {
    const progress = scroll.current;
    const time = state.clock.getElapsedTime();
    const musicMix = eased(progress, 0.38, 0.54);
    const portugalMix = eased(progress, 0.57, 0.73);
    const letterMix = eased(progress, 0.78, 0.96);

    if (music.current) {
      music.current.rotation.z = 0.1 - musicMix * 0.19 + Math.sin(time * 0.25) * 0.015;
      music.current.rotation.y = -0.16 + musicMix * 0.2;
      music.current.position.set(3.5 - musicMix * 1.65 - portugalMix * 3.0, -0.42 - portugalMix * 1.55, -0.55 - portugalMix * 0.5);
      music.current.scale.setScalar(0.25 + musicMix * 1.0 - portugalMix * 0.3);
      (music.current.material as THREE.MeshBasicMaterial).opacity = musicMix * (1 - letterMix * 0.72);
    }

    if (forest.current) {
      forest.current.rotation.y = -0.09 + Math.sin(time * 0.18) * 0.01;
      forest.current.position.set(0.18, -0.08, -2.45 + portugalMix * 1.48);
      forest.current.scale.set(6.7 + portugalMix * 2.2, 4.8 + portugalMix * 1.95, 1);
      (forest.current.material as THREE.MeshBasicMaterial).opacity = portugalMix * 0.98 * (1 - letterMix * 0.46);
    }

    if (letter.current) {
      letter.current.position.set(0.5, -0.06, 0.25 + letterMix * 0.75);
      letter.current.rotation.z = -0.07 + Math.sin(time * 0.18) * 0.014;
      letter.current.scale.setScalar(0.35 + letterMix * 1.16);
      (letter.current.material as THREE.MeshBasicMaterial).opacity = letterMix * 0.78;
    }
  });

  return <>
    <ambientLight intensity={1.85} />
    <pointLight position={[3.5, 3.5, 4]} intensity={34} color="#e4c6f2" />
    <pointLight position={[-4, -1, 2]} intensity={22} color="#ffd798" />
    <Sparkles count={68} speed={0.22} size={2} scale={[11, 7, 5]} color="#f6e6ff" />
    <WateringCan scroll={scroll} tip={tip} />
    <WaterDrops scroll={scroll} tip={tip} />
    <FlowerPetals scroll={scroll} />
    <mesh ref={forest}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={forestMap} transparent opacity={0} toneMapped={false} />
    </mesh>
    <mesh ref={music}>
      <planeGeometry args={[4.05, 6.1]} />
      <meshBasicMaterial map={guitarMap} transparent opacity={0} toneMapped={false} />
    </mesh>
    <mesh ref={letter}>
      <planeGeometry args={[3.7, 4.65]} />
      <meshBasicMaterial color="#fbf4ff" transparent opacity={0} />
    </mesh>
  </>;
}

function CanvasWorld({ scroll }: { scroll: ScrollRef }) {
  return <Canvas dpr={[1, 1.5]} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ fov: 37, position: [0, 0, 8.1] }}>
    <CameraAndLight scroll={scroll} />
    <LivingWorld scroll={scroll} />
  </Canvas>;
}

export function JourneyScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgress = useRef(0);
  const [chapter, setChapter] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const setProgress = gsap.quickTo(scrollProgress, "current", { duration: 0.48, ease: "power2.out" });
    const update = () => {
      const bounds = section.getBoundingClientRect();
      const distance = Math.max(section.offsetHeight - window.innerHeight, 1);
      const progress = THREE.MathUtils.clamp(-bounds.top / distance, 0, 1);
      setProgress(progress);
      section.style.setProperty("--journey-progress", progress.toFixed(3));
      const nextChapter = Math.min(chapters.length - 1, Math.floor(progress * chapters.length));
      setChapter((previous) => previous === nextChapter ? previous : nextChapter);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      setProgress.tween?.kill();
    };
  }, []);

  const active = chapters[chapter];
  return <section id="top" ref={sectionRef} className="journey-immersive" aria-label="Bellumi’s Diary, an immersive journey">
    <div className="journey-immersive__stage" data-chapter={active.id}>
      <div className="journey-immersive__canvas" aria-hidden="true"><CanvasWorld scroll={scrollProgress} /></div>
      <div className="journey-immersive__veil" aria-hidden="true" />
      <video className="journey-butterfly-video" muted autoPlay loop playsInline preload="metadata" aria-hidden="true">
        <source src="/videos/butterfly-landing.mp4" type="video/mp4" />
      </video>
      <div className="journey-immersive__chrome" aria-hidden="true"><span>{active.number}</span><i /><span>{active.label}</span></div>
      <div className="journey-immersive__copy">
        <p className="journey-immersive__eyebrow">{active.label}</p>
        <h1>{active.id === "grow" ? <><span>Bellumi’s</span><em>Diary</em></> : active.title}</h1>
        <p>{active.note}</p>
      </div>
      <div className="journey-immersive__scroll-hint" aria-hidden="true"><span>Scroll to wander</span><i /></div>
      <p className="sr-only">{active.title}</p>
    </div>
  </section>;
}
