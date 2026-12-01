"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sparkles, useTexture } from "@react-three/drei";
import gsap from "gsap";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import WateringCanFlower from "./WateringCanFlower";
import styles from "./JourneyFrames.module.css";

type ScrollRef = { current: number };

const chapters = [
  { id: "grow", number: "01", label: "Bellumi’s Diary", title: "Bellumi’s Diary", note: "" },
  { id: "butterfly", number: "03", label: "The way opens", title: "Follow what feels alive.", note: "Let it lead you." },
  { id: "music", number: "04", label: "Music", title: "The thing I love.", note: "A song can be a home." },
  { id: "portugal", number: "05", label: "Portugal", title: "The place I grew up.", note: "Light, wild nature, home." },
  { id: "letter", number: "06", label: "A Letter for You", title: "Come a little closer.", note: "There is no rush here." },
] as const;

const eased = (value: number, start: number, end: number) => THREE.MathUtils.smoothstep(value, start, end);
type ChapterId = typeof chapters[number]["id"];
const dissolveMs = 360;
// The two opening beats share one canvas and one continuous timeline.
const beatCount = chapters.length + 1;
const openingProgress = (progress: number) => THREE.MathUtils.clamp(progress * beatCount / 2, 0, 1);
const plantingSpot = { x: 0.34, y: -0.5, z: 0.26 };

function CameraAndLight({ scroll }: { scroll: ScrollRef }) {
  const { camera, scene } = useThree();
  const smooth = useRef(0);
  const [lilac, linen, background] = useMemo(() => [
    new THREE.Color("#e2d4ed"), new THREE.Color("#f4eadd"), new THREE.Color(),
  ], []);

  useFrame((_, delta) => {
    smooth.current = THREE.MathUtils.damp(smooth.current, scroll.current, 4.4, delta);
    const opening = openingProgress(smooth.current);
    const progress = opening * 0.2;
    scene.background = background.lerpColors(lilac, linen, eased(opening, 0, 1) * 0.65);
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
    const progress = openingProgress(scroll.current);
    const water = eased(progress, 0.06, 0.31);
    const leaving = eased(progress, 0.53, 0.80);
    const fit = Math.min(1, state.size.width / state.size.height * 0.92);
    can.current.rotation.z = THREE.MathUtils.damp(can.current.rotation.z, 0.08 + water * 0.75, 4.6, delta);
    can.current.rotation.y = THREE.MathUtils.damp(can.current.rotation.y, -0.18, 4.6, delta);
    const wide = eased(fit, 0.55, 0.95);
    // Rest beside the bloom, then lift the spout above it as the can tips.
    const x = 1.35 * fit + 0.11 + wide * 0.60 + leaving * 2.4;
    const restHeight = THREE.MathUtils.lerp(0.55, 0.43, wide);
    const y = THREE.MathUtils.lerp(restHeight, 1.04, water) + leaving * 1.4;
    can.current.position.set(x, y, 0.72);
    can.current.scale.setScalar(fit * (0.83 + wide * 0.17) * (1 - leaving * 0.44));
    can.current.visible = leaving < 0.98;
    nozzle.current?.getWorldPosition(tip);
  });

  return <group ref={can}>
    <mesh castShadow>
      <cylinderGeometry args={[0.66, 0.8, 1.2, 40]} />
      <meshStandardMaterial color="#caa5d8" roughness={0.28} metalness={0.2} />
    </mesh>
    <WateringCanFlower />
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
    const progress = openingProgress(scroll.current);
    const pouring = eased(progress, 0.19, 0.32) * (1 - eased(progress, 0.47, 0.59));
    const time = state.clock.getElapsedTime();

    drops.current.forEach((drop, index) => {
      if (!drop) return;
      const detail = droplets[index];
      const flow = (time * 0.9 + detail.delay) % 1;
      drop.visible = pouring > 0.02;
      drop.position.set(THREE.MathUtils.lerp(tip.x, plantingSpot.x + detail.x, flow), THREE.MathUtils.lerp(tip.y, plantingSpot.y, flow * flow), THREE.MathUtils.lerp(tip.z, plantingSpot.z, flow) + flow * detail.z);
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

  useFrame((state) => {
    if (!bloom.current) return;
    const progress = openingProgress(scroll.current);
    const growth = eased(progress, 0.46, 0.92);
    const aspect = state.size.width / state.size.height;
    const wide = eased(aspect, 0.75, 1.5);
    const maxScale = THREE.MathUtils.lerp(0.40, 0.66, wide);
    const bloomHeight = THREE.MathUtils.lerp(0.53, 0.16, wide);
    bloom.current.visible = growth > 0;
    bloom.current.rotation.z = -0.24 * (1 - growth);
    bloom.current.rotation.x = 0.32 * (1 - growth);
    bloom.current.position.set(plantingSpot.x + wide * growth * 1.08, THREE.MathUtils.lerp(plantingSpot.y, bloomHeight, growth), plantingSpot.z);
    bloom.current.scale.setScalar(growth * maxScale);
  });

  return <group ref={bloom} visible={false}>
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

  return <>
    <ambientLight intensity={1.85} />
    <pointLight position={[3.5, 3.5, 4]} intensity={34} color="#e4c6f2" />
    <pointLight position={[-4, -1, 2]} intensity={22} color="#ffd798" />
    <Sparkles count={68} speed={0.22} size={2} scale={[11, 7, 5]} color="#f6e6ff" />
    <WateringCan scroll={scroll} tip={tip} />
    <WaterDrops scroll={scroll} tip={tip} />
    <FlowerPetals scroll={scroll} />
  </>;
}

function CanvasWorld({ scroll, active }: { scroll: ScrollRef; active: boolean }) {
  return <Canvas frameloop={active ? "always" : "never"} dpr={[1, 1.5]} gl={{ antialias: true, powerPreference: "high-performance" }} camera={{ fov: 37, position: [0, 0, 8.1] }}>
    <CameraAndLight scroll={scroll} />
    <LivingWorld scroll={scroll} />
  </Canvas>;
}

const films = {
  butterfly: {
    poster: "/videos/butterfly-landing-poster.jpg",
    src: "/videos/butterfly-landing.mp4",
  },
  letter: {
    poster: "/videos/come-a-little-closer-poster.jpg",
    src: "/videos/come-a-little-closer.mp4",
  },
} as const;

function ChapterFilm({ chapter, playing }: { chapter: keyof typeof films; playing: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const { poster, src } = films[chapter];
  useEffect(() => {
    const film = ref.current;
    if (!film) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const sync = () => {
      if (playing && inView && !document.hidden && !motion.matches) void film.play().catch(() => {});
      else film.pause();
    };
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); });
    observer.observe(film);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      film.pause();
    };
  }, [playing]);
  return <video ref={ref} className="journey-shot journey-shot--film" poster={poster}
    src={src} muted playsInline loop preload="metadata" aria-hidden="true" />;
}

export function JourneyScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollProgress = useRef(0);
  const [scene, setScene] = useState<{ current: number; previous: number | null }>({ current: 0, previous: null });
  const [openingBeat, setOpeningBeat] = useState<"water" | "bloom" | "caption">("water");

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const setProgress = gsap.quickTo(scrollProgress, "current", { duration: 0.48, ease: "power2.out" });
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let current = -1;
    let beat: typeof openingBeat = "water";
    let settleTimer: number | undefined;
    const update = () => {
      const bounds = section.getBoundingClientRect();
      const distance = Math.max(section.offsetHeight - window.innerHeight, 1);
      const progress = THREE.MathUtils.clamp(-bounds.top / distance, 0, 1);
      if (motion.matches) scrollProgress.current = progress;
      else setProgress(progress);
      section.style.setProperty("--journey-progress", progress.toFixed(3));
      const step = Math.min(beatCount - 1, Math.floor(progress * beatCount));
      const nextChapter = Math.max(0, step - 1);
      const nextBeat = step === 0 ? "water" : openingProgress(progress) < 0.63 ? "bloom" : "caption";
      if (nextBeat !== beat) {
        beat = nextBeat;
        setOpeningBeat(nextBeat);
      }
      if (current === nextChapter) return;
      window.clearTimeout(settleTimer);
      const previous = current < 0 || motion.matches ? null : current;
      current = nextChapter;
      setScene({ current, previous });
      if (previous !== null) {
        // Finish on a clock, not on scroll distance: stopping here cannot leave two photos mixed.
        settleTimer = window.setTimeout(() => setScene({ current: nextChapter, previous: null }), dissolveMs);
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.clearTimeout(settleTimer);
      setProgress.tween?.kill();
    };
  }, []);

  const active = chapters[scene.current];
  const outgoing = scene.previous === null ? null : chapters[scene.previous].id;
  const showBloom = active.id === "grow" && openingBeat !== "water";
  const frameClass = (id: ChapterId) => [
    styles.frame, styles[id],
    id === active.id ? (outgoing ? styles.entering : styles.current) : id === outgoing ? styles.leaving : styles.hidden,
  ].join(" ");
  return <section id="top" ref={sectionRef} className={`journey-immersive ${styles.journey}`} aria-label="Bellumi’s Diary, an immersive journey">
    <div className="journey-immersive__stage" data-chapter={active.id} data-opening={active.id === "grow" ? openingBeat : undefined}>
      <div className={frameClass("grow")} style={{ animationDuration: `${dissolveMs}ms` }} aria-hidden="true">
        <div className="journey-immersive__canvas">
          <CanvasWorld scroll={scrollProgress} active={active.id === "grow" || outgoing === "grow"} />
        </div>
        <div className="journey-immersive__veil" />
      </div>
      {chapters.map(({ id }) => {
        if (id === "grow") return null;
        const visible = id === active.id || id === outgoing;
        // Keep the photos ready between chapters; mount a video only when its shot is on screen.
        const film = id === "butterfly" || id === "letter";
        if (film && !visible) return null;
        return <div key={id} className={frameClass(id)} style={{ animationDuration: `${dissolveMs}ms` }} aria-hidden={id !== active.id}>
          {id === "music" ? <img className="journey-shot journey-shot--music" src="/images/music/bella-with-guitar.png?v=2" alt="Bella with her hand-painted sunflower guitar" />
            : id === "portugal" ? <img className="journey-shot journey-shot--portugal" src="/images/portugal-forest.jpg" alt="A sunlit forest path in Portugal" />
            : <ChapterFilm chapter={id} playing={id === active.id} />}
        </div>;
      })}
      <div className="journey-immersive__chrome" aria-hidden="true"><span>{showBloom ? "02" : active.number}</span><i /><span>{showBloom ? "In bloom" : active.label}</span></div>
      {showBloom ? (
        <div className={`journey-immersive__copy ${styles.bloomCopy} ${openingBeat === "caption" ? styles.bloomCopyVisible : ""}`} aria-hidden={openingBeat !== "caption"}>
          <h1>A little water.<br /><em>A little patience.</em></h1>
        </div>
      ) : <div className="journey-immersive__copy">
        <p className="journey-immersive__eyebrow">{active.label}</p>
        <h1>{active.id === "grow" ? <><span>Bellumi’s</span><em>Diary</em></> : active.title}</h1>
        {active.note ? <p>{active.note}</p> : null}
      </div>}
      <div className="journey-immersive__scroll-hint" aria-hidden="true"><span>Scroll to wander</span><i /></div>
    </div>
  </section>;
}
