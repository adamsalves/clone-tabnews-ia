"use client";

import { useEffect, useState } from "react";
import Confetti from "react-confetti";

export default function ConfettiBurst() {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const atualizar = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight });
    atualizar();
    window.addEventListener("resize", atualizar);
    return () => window.removeEventListener("resize", atualizar);
  }, []);

  if (size.width === 0) return null;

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
