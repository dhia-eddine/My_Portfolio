import { useEffect } from "react";

/**
 * Keeps the page still while a finger drags something inside a drawing.
 * Browsers ignore touch-action on the parts of an SVG, and React listens to
 * touches passively, so this cancels the scroll itself.
 */
export const useHold = (frame, selector) => {
  useEffect(() => {
    const element = frame.current;
    const hold = (event) => {
      if (event.target.closest(selector)) event.preventDefault();
    };
    element.addEventListener("touchstart", hold, { passive: false });
    return () => element.removeEventListener("touchstart", hold);
  }, [frame, selector]);
};
