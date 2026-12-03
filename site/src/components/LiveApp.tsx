import { useEffect, useRef, useState } from "react";

/** The real Koi app, running inside the phone. It is the same app as /app, so everything in it works. */
export function LiveApp({ path, title }: { path: string; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.7);
  const [h, setH] = useState(800);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => { const w = el.clientWidth; setScale(w / 390); setH(el.clientHeight / (w / 390)); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="absolute inset-0 overflow-hidden rounded-[2.4rem]">
      <iframe key={path} title={title} src={`/app${path}`} loading="lazy" style={{ width: 390, height: h, border: 0, transform: `scale(${scale})`, transformOrigin: "top left" }} />
    </div>
  );
}
