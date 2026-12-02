"use client";

import { useEffect, useState } from "react";

type ConfettiType = (typeof import("react-confetti"))["default"];

export default function ConfettiBurst() {
  const [Confetti, setConfetti] = useState<ConfettiType | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const update = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);

    let active = true;
    const timer = window.setTimeout(() => {
      import("react-confetti").then((mod) => {
        if (active) setConfetti(() => mod.default);
      });
    }, 300);

    return () => {
      active = false;
      window.clearTimeout(timer);
      window.removeEventListener("resize", update);
    };
  }, []);

  if (!Confetti || size.width === 0) return null;

  return (
    <div aria-hidden className="confetti">
      <Confetti
        width={size.width}
        height={size.height}
        numberOfPieces={250}
        recycle={false}
      />
    </div>
  );
}
