"use client";
import { useState, useRef, useEffect } from "react";
import { ChevronsLeftRight } from "lucide-react";
export function Compare() {
  const [split, setSplit] = useState(46);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const image = new Image();
    image.onload = () => canvas.current?.getContext("2d")?.drawImage(image, 0, 0, 36, 30);
    image.src = "/flight.svg";
    return () => {
      image.onload = null;
    };
  }, []);
  return (
    <div className="compare checks">
      <div className="bird" style={{ clipPath: "inset(0 0 0 " + split + "%)" }} />
      <canvas
        ref={canvas}
        width="36"
        height="30"
        style={{ clipPath: "inset(0 " + (100 - split) + "% 0 0)" }}
      />
      <div className="divider" style={{ left: split + "%" }}>
        <ChevronsLeftRight />
      </div>
      <input
        type="range"
        min="0"
        max="100"
        aria-label="Compare pixel and vector artwork"
        value={split}
        onChange={(e) => setSplit(Number(e.target.value))}
      />
    </div>
  );
}
