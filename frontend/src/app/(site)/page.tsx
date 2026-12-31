// The home is an experience, not a page to read: one dark WebGL scene (components/home/abyss). The words below are
// for screen readers, search, and browsers where the scene can't run; the header still leads to everything else.
import type { Metadata, Viewport } from "next";
import { Abyss, type SceneName } from "@/components/home/abyss/abyss";
import { HOME } from "@/content/home";

// "watcher" or "descent"
const SCENE: SceneName = "watcher";

export const metadata: Metadata = {
  title: "Rajat",
  description: HOME.lead,
};

export const viewport: Viewport = { themeColor: "#040405" };

export default function HomePage() {
  return (
    <Abyss scene={SCENE}>
      <h1 className="t-display">Rajat</h1>
      <p className="lead">{HOME.lead}</p>
    </Abyss>
  );
}
