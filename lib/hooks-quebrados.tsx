import { useState } from "react";

export default function Certeza() {
  if (Math.random() > 0.5) {
    const [valor] = useState(1);
  }
  return null;
}
