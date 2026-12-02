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
const butterflyFlightStart = 0.59;
const butterflyCaptionStart = 0.71;
// Land before the next chapter begins. That leaves a calm, readable pause on
// the flower instead of blending the landing into the following film shot.
const butterflyLandingStart = 0.73;
const butterflyProfileStart = 0.81;
const butterflyLandingEnd = 0.89;
// The two opening beats share one canvas and one continuous timeline.
const beatCount = chapters.length + 1;
const openingProgress = (progress: number) => THREE.MathUtils.clamp(progress * beatCount / 2, 0, 1);
const plantingSpot = { x: 0, y: -0.5, z: 0.26 };
const restingHeight = 0.20;
const dewDrops = [
  [-1.57, 0.78, 0.11], [-0.88, 1.56, 0.08], [0.51, 1.52, 0.12],
  [1.32, 0.94, 0.16], [-1.30, -0.66, 0.09], [0.98, -0.96, 0.13],
  [0.36, -1.60, 0.07],
] as const;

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
    camera.position.x = 0;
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
    const leaving = eased(progress, 0.47, 0.83);
    const fit = Math.min(1, state.size.width / state.size.height * 0.92);
    can.current.rotation.z = THREE.MathUtils.damp(can.current.rotation.z, 0.08 + water * 0.75, 4.6, delta);
    can.current.rotation.y = THREE.MathUtils.damp(can.current.rotation.y, -0.18, 4.6, delta);
    const wide = eased(fit, 0.55, 0.95);
    // Center the whole silhouette, then make room for the flower under the spout.
    const x = THREE.MathUtils.lerp(0.30 * fit, 1.51 * fit, water) + leaving * 2.6;
    const y = THREE.MathUtils.lerp(restingHeight, 1.18, water) + leaving * 0.9;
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
  const dew = useRef<THREE.Group>(null);
  const flowerMap = useTexture("/images/passiflora-hero.jpeg");
  const petals = useMemo(() => Array.from({ length: 10 }, (_, index) => index), []);

  useEffect(() => {
    flowerMap.colorSpace = THREE.SRGBColorSpace;
    flowerMap.anisotropy = 4;
  }, [flowerMap]);

  useFrame((state) => {
    if (!bloom.current) return;
    const progress = openingProgress(scroll.current);
    const growth = eased(progress, 0.43, 0.92);
    const aspect = state.size.width / state.size.height;
    const wide = eased(aspect, 0.75, 1.5);
    const maxScale = THREE.MathUtils.lerp(0.38, 0.65, wide);
    bloom.current.visible = growth > 0;
    bloom.current.rotation.z = -0.24 * (1 - growth);
    bloom.current.rotation.x = 0.32 * (1 - growth);
    bloom.current.position.set(plantingSpot.x, THREE.MathUtils.lerp(plantingSpot.y, restingHeight, growth), plantingSpot.z);
    bloom.current.scale.setScalar(growth * maxScale);
    dew.current?.scale.setScalar(eased(progress, 0.52, 0.77));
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
    <group ref={dew} position={[0, 0, 0.165]}>
      {dewDrops.map(([x, y, radius]) => (
        <group key={x} position={[x, y, 0]}>
          <mesh scale={[radius, radius * 1.18, radius * 0.53]}>
            <sphereGeometry args={[1, 16, 10]} />
            <meshPhysicalMaterial color="#b4e1f7" transparent opacity={0.48} roughness={0.08} clearcoat={1} />
          </mesh>
          <mesh position={[-radius * 0.29, radius * 0.42, radius * 0.5]} scale={radius * 0.23}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshBasicMaterial color="#fffaff" transparent opacity={0.92} />
          </mesh>
        </group>
      ))}
    </group>
  </group>;
}

// Trace the photographed underwing in its source coordinates, then align its
// root to the wing hinge. The photo itself supplies all the markings and detail.
function makeWingTexture(source: CanvasImageSource) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  ctx.translate(229, 359);
  ctx.transform(-0.57, -0.715, -0.715, 0.57, 0, 0);
  ctx.translate(-27, -133);
  ctx.beginPath();
  ctx.moveTo(24, 108);
  ctx.bezierCurveTo(58, 84, 112, 42, 149, 28);
  ctx.bezierCurveTo(174, 16, 200, 28, 227, 22);
  ctx.bezierCurveTo(256, 15, 279, 11, 315, 17);
  ctx.bezierCurveTo(347, 21, 363, 34, 366, 61);
  ctx.bezierCurveTo(369, 86, 354, 114, 340, 135);
  ctx.bezierCurveTo(314, 179, 280, 226, 253, 246);
  ctx.bezierCurveTo(239, 254, 226, 253, 209, 250);
  ctx.bezierCurveTo(171, 246, 134, 241, 105, 235);
  ctx.bezierCurveTo(83, 228, 65, 217, 51, 211);
  ctx.bezierCurveTo(32, 192, 22, 163, 22, 138);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(source, 0, 0, 380, 270);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

// Clip the actual side profile, including the antenna and visible feet.
function makeButterflyProfile(source: CanvasImageSource) {
  const canvas = document.createElement("canvas");
  canvas.width = 528;
  canvas.height = 270;
  const ctx = canvas.getContext("2d")!;
  const silhouette = new Path2D(
    "M103 110 L113 106 L124 109 L138 107 L159 103 L171 109 C207 84 258 41 295 28 C320 16 344 28 373 22 C399 15 427 11 462 17 C493 20 508 35 512 60 C517 86 502 115 486 135 C460 177 426 226 400 246 C386 254 371 253 355 250 C317 246 280 242 252 235 C224 225 207 215 191 206 C175 201 165 205 151 199 L137 188 L126 167 L119 145 L109 141 L100 130 Z",
  );
  const details = new Path2D(
    "M8 49 C16 45 29 54 46 63 C80 76 111 91 135 113 L129 119 C105 97 76 80 43 69 C26 64 13 64 8 59 Z M128 144 L137 151 L112 180 L80 224 L77 221 L107 178 Z M148 170 L148 179 L116 181 L111 180 L114 176 Z M165 166 L171 168 L183 243 L178 248 L175 224 Z M192 183 L197 185 L208 223 L203 225 Z",
  );
  ctx.save();
  ctx.clip(silhouette);
  ctx.drawImage(source, 0, 0, 528, 270);
  ctx.restore();
  ctx.clip(details);
  ctx.drawImage(source, 0, 0, 528, 270);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function LandingButterfly({ scroll }: { scroll: ScrollRef }) {
  const model = useRef<THREE.Group>(null);
  const flyingModel = useRef<THREE.Group>(null);
  const perched = useRef<THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>>(null);
  const nearWing = useRef<THREE.Group>(null);
  const farWing = useRef<THREE.Group>(null);
  const photo = useTexture("/images/butterfly-wing-6707.webp");
  const wingMap = useMemo(() => makeWingTexture(photo.image as CanvasImageSource), [photo]);
  const profilePhoto = useTexture("/images/butterfly-profile-6707.webp");
  const profileMap = useMemo(() => makeButterflyProfile(profilePhoto.image as CanvasImageSource), [profilePhoto]);
  useEffect(() => () => {
    wingMap.dispose();
    profileMap.dispose();
  }, [wingMap, profileMap]);

  const path = useMemo(() => new THREE.CubicBezierCurve3(
    new THREE.Vector3(-3.8, 1.9, 0.05),
    new THREE.Vector3(-2.2, 0.25, 1.28),
    new THREE.Vector3(-0.49, 1.6, 0.94),
    new THREE.Vector3(0.31, 0.56, 0.53),
  ), []);
  const position = useMemo(() => new THREE.Vector3(), []);
  const antennae = useMemo(() => [-1, 1].map((side) => new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.29, side * 0.04, 0.02),
    new THREE.Vector3(0.41, side * 0.18, 0.09),
    new THREE.Vector3(0.54, side * 0.19, 0.22),
  )), []);
  const feet = useMemo(() => [-1, 1].flatMap((side) => [-0.12, 0.06, 0.18].map((x) =>
    new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x, side * 0.025, -0.02),
      new THREE.Vector3(x + 0.037, side * 0.15, -0.14),
      new THREE.Vector3(x + 0.066, side * 0.14, -0.30),
    ),
  )), []);

  useFrame(({ clock }, delta) => {
    if (!model.current || !nearWing.current || !farWing.current || !flyingModel.current || !perched.current) return;
    const progress = openingProgress(scroll.current);
    // Keep the complete landing on the scroll timeline. The old time-based
    // settle could finish after a fast swipe, which made the photo appear to
    // jump into place. Now the flight, folded wings and resting photograph
    // always share one continuous position and one exact scroll moment.
    const landing = eased(progress, butterflyLandingStart, butterflyLandingEnd);
    const flightProgress = eased(progress, butterflyFlightStart, butterflyLandingEnd);
    const flight = THREE.MathUtils.lerp(flightProgress * 0.965, 1, landing);
    const flying = 1 - eased(progress, 0.69, 0.85);
    const fold = eased(flight, 0.80, 1);
    const flap = Math.sin(clock.getElapsedTime() * 27);
    path.getPoint(flight, position);
    position.y += Math.sin(flight * Math.PI * 4) * 0.085 * flying;
    model.current.visible = progress > butterflyFlightStart;
    model.current.position.copy(position);
    model.current.rotation.set(0.13 + flying * flap * 0.14, 0.11, -0.22 + flying * 0.32);
    model.current.scale.setScalar(THREE.MathUtils.lerp(0.52, 0.64, flight));
    // Keep the near wing readable instead of turning it nearly edge-on.
    nearWing.current.rotation.x = 0.15 + flap * 1.02 * flying + fold * 0.31;
    farWing.current.rotation.x = -0.15 - flap * 1.02 * flying - fold * 1.07;

    // The real butterfly waits until the illustrated wings are almost folded,
    // then takes over in the exact same group/position during the final part
    // of the landing. This keeps the silhouette calm and avoids a second,
    // delayed animation after the visitor has stopped scrolling.
    const photoReveal = eased(progress, butterflyProfileStart, butterflyLandingEnd);
    perched.current.visible = photoReveal > 0;
    perched.current.material.opacity = photoReveal;
    flyingModel.current.visible = photoReveal < 1;
    if (flyingModel.current.visible) {
      flyingModel.current.traverse((object) => {
        if (object instanceof THREE.Mesh) object.material.opacity = 1 - photoReveal;
      });
    }
  });

  return <group ref={model} visible={false}>
    <mesh ref={perched} position={[-0.089, 0.055, 0.03]} rotation={[0, Math.PI, 0.12]} visible={false} renderOrder={4}>
      <planeGeometry args={[1.46, 1.46 * 270 / 528]} />
      <meshBasicMaterial map={profileMap} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
    <group ref={flyingModel}>
    {[nearWing, farWing].map((wing, index) => (
      <group ref={wing} key={index}>
        <mesh position={[-0.117, index === 0 ? 0.54 : -0.54, 0]} rotation={[index * Math.PI, 0, 0]}>
          <planeGeometry args={[1.22, 1.13]} />
          <meshBasicMaterial map={wingMap} transparent side={THREE.DoubleSide} alphaTest={0.04} toneMapped={false} />
        </mesh>
      </group>
    ))}
    <mesh rotation={[0, 0, Math.PI / 2]}>
      <capsuleGeometry args={[0.042, 0.5, 6, 10]} />
      <meshStandardMaterial color="#66583e" transparent roughness={0.84} />
    </mesh>
    <mesh position={[0.28, 0, 0.02]}>
      <sphereGeometry args={[0.058, 12, 8]} />
      <meshStandardMaterial color="#554b37" transparent roughness={0.72} />
    </mesh>
    {antennae.map((curve, index) => (
      <mesh key={index}>
        <tubeGeometry args={[curve, 10, 0.008, 5, false]} />
        <meshStandardMaterial color="#514a35" transparent roughness={0.8} />
      </mesh>
    ))}
    {feet.map((curve, index) => (
      <mesh key={index}>
        <tubeGeometry args={[curve, 6, 0.006, 4, false]} />
        <meshStandardMaterial color="#655b45" transparent roughness={0.85} />
      </mesh>
    ))}
    </group>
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
    <LandingButterfly scroll={scroll} />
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
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let current = -1;
    let beat: typeof openingBeat = "water";
    let settleTimer: number | undefined;
    const syncOpeningBeat = () => {
      const progress = openingProgress(scrollProgress.current);
      // Use the animation’s progress so the caption cannot arrive before the flight.
      const captionThreshold = butterflyCaptionStart - (beat === "caption" ? 0.035 : 0);
      const nextBeat = progress < 0.5 ? "water" : progress < captionThreshold ? "bloom" : "caption";
      if (nextBeat === beat) return;
      beat = nextBeat;
      setOpeningBeat(nextBeat);
    };
    const setProgress = gsap.quickTo(scrollProgress, "current", {
      duration: 0.48,
      ease: "power2.out",
      onUpdate: syncOpeningBeat,
    });
    const update = () => {
      const bounds = section.getBoundingClientRect();
      const distance = Math.max(section.offsetHeight - window.innerHeight, 1);
      const progress = THREE.MathUtils.clamp(-bounds.top / distance, 0, 1);
      if (motion.matches) {
        scrollProgress.current = progress;
        syncOpeningBeat();
      } else setProgress(progress);
      section.style.setProperty("--journey-progress", progress.toFixed(3));
      const step = Math.min(beatCount - 1, Math.floor(progress * beatCount));
      const nextChapter = Math.max(0, step - 1);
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
      ) : <div className={`journey-immersive__copy ${active.id === "grow" ? styles.openingCopy : ""}`}>
        <p className="journey-immersive__eyebrow">{active.label}</p>
        <h1>{active.id === "grow" ? <><span>Bellumi’s</span><em>Diary</em></> : active.title}</h1>
        {active.note ? <p>{active.note}</p> : null}
      </div>}
      <div className="journey-immersive__scroll-hint" aria-hidden="true"><span>Scroll to wander</span><i /></div>
    </div>
  </section>;
}
