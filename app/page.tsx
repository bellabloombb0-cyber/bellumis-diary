import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { JourneyMap } from "@/components/JourneyMap";
import { JourneyScene } from "@/components/JourneyScene";
import { MemoryShelf } from "@/components/MemoryShelf";
import { Music } from "@/components/Music";
import { Navbar } from "@/components/Navbar";
import { Philosophy } from "@/components/Philosophy";
import { Portugal } from "@/components/Portugal";

export default function Home() {
  return (
    <main>
      <Navbar />
      <JourneyScene />
      <JourneyMap />
      <Music />
      <Portugal />
      <Philosophy />
      <Contact />
      <MemoryShelf />
      <Footer />
    </main>
  );
}
