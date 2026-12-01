"use client";

import { useEffect, useState } from "react";

type ConfettiTipo = (typeof import("react-confetti"))["default"];

export default function ConfettiBurst() {
  const [Confetti, setConfetti] = useState<ConfettiTipo | null>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const atualizar = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight });
    atualizar();
    window.addEventListener("resize", atualizar);

    let ativo = true;
    const timer = window.setTimeout(() => {
      import("react-confetti").then((mod) => {
        if (ativo) setConfetti(() => mod.default);
      });
    }, 300);

    return () => {
      ativo = false;
      window.clearTimeout(timer);
      window.removeEventListener("resize", atualizar);
    };
  }, []);

  if (!Confetti || size.width === 0) return null;

  return (
    <div aria-hidden className="confete">
      <Confetti
        width={size.width}
        height={size.height}
        numberOfPieces={250}
        recycle={false}
      />
    </div>
  );
}
