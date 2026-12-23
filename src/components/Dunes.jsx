/* eslint-disable react/prop-types -- decorative canvas */
import { useEffect, useRef } from "react";
import { createDunes } from "../lib/dunes";
import { currentTheme, onThemeChange } from "../lib/theme";

/** The points behind the first and last section. Runs only while on screen. */
const Dunes = ({ className = "" }) => {
  const canvas = useRef(null);

  useEffect(() => {
    const element = canvas.current;
    const section = element.closest("section, footer, header");
    const stage = createDunes(element, {
      theme: currentTheme(),
      still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    });
    if (!stage) return undefined;

    const stopTheme = onThemeChange(() => stage.setTheme(currentTheme()));
    const onMove = (event) => {
      if (event.pointerType === "mouse") stage.point(event.clientX, event.clientY);
    };
    const onPress = (event) => stage.ripple(event.clientX, event.clientY);
    const onLeave = () => stage.leave();
    const resize = new ResizeObserver(() => stage.resize());
    const seen = new IntersectionObserver(([entry]) =>
      stage.setVisible(entry.isIntersecting),
    );
    resize.observe(element);
    seen.observe(element);
    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerdown", onPress);
    section.addEventListener("pointerleave", onLeave);
    return () => {
      resize.disconnect();
      seen.disconnect();
      stopTheme();
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerdown", onPress);
      section.removeEventListener("pointerleave", onLeave);
      stage.dispose();
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" className={`dunes ${className}`} />;
};

export default Dunes;
