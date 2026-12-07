import { useEffect, useRef } from "react";

const ITEM_WIDTH = 300;
const GAP = 10;

// Horizontal strip that slides one poster to the left every 2 seconds
export default function AutoSlider({ className, count, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !count) return;

    const visible = Math.floor(el.parentElement.offsetWidth / (ITEM_WIDTH + GAP));
    let multiply = 0;

    const id = setInterval(() => {
      multiply++;
      if (multiply > count - visible - 1) multiply = 0;
      el.style.transform = `translateX(-${multiply * (ITEM_WIDTH + GAP)}px)`;
      el.style.transition = "transform 0.6s ease";
    }, 2000);

    return () => clearInterval(id);
  }, [count]);

  return (
    <div className={className} ref={ref}>
      {children}
    </div>
  );
}
