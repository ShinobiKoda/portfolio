import { useEffect, useMemo, useState } from "react";
import Particles, { initParticlesEngine } from "@tsparticles/react";
import { loadAll } from "@tsparticles/all";
import particlesConfig from "./particleConfig";

let engineInitPromise: Promise<void> | null = null;

export default function ParticlesAnimation({
  className,
}: {
  className?: string;
}) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    if (!engineInitPromise) {
      engineInitPromise = initParticlesEngine(async (engine) => {
        await loadAll(engine);
      });
    }
    engineInitPromise.then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const options = useMemo(() => particlesConfig, []);

  if (!ready) return null;

  return <Particles id="tsparticles" className={className} options={options} />;
}
