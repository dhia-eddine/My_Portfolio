/* eslint-disable react/prop-types -- used by ProjectPage only */
import { useLayoutEffect, useRef, useState } from "react";
import { isPhone, shot } from "../lib/shots";

const Arrow = ({ flip }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={flip ? "rotate-180" : ""}
  >
    <path d="M7.5 3.5L14 10L7.5 16.5" />
  </svg>
);

/** Full-screen screenshot viewer. A native dialog handles focus and Escape. */
const Viewer = ({ shots, index, onMove, onClose }) => {
  const dialog = useRef(null);
  const touch = useRef(null);
  const [name, caption] = shots[index];
  // Which screenshot is enlarged, so moving to another one starts fitted again.
  const [enlarged, setEnlarged] = useState(null);
  const canZoom = !isPhone(name);
  const zoomed = enlarged === name;
  const toggleZoom = () => setEnlarged(zoomed ? null : name);

  // A layout effect closes the dialog before React removes it, and closing is
  // what hands focus back to the thumbnail that opened it.
  useLayoutEffect(() => {
    const element = dialog.current;
    element.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
      element.close();
    };
  }, []);

  const go = (step) => {
    const next = index + step;
    if (shots[next]) onMove(next);
  };

  const control =
    "grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-white/10 transition-colors hover:bg-white/20 disabled:opacity-30";

  return (
    <dialog
      ref={dialog}
      className="viewer"
      aria-label="Screenshot viewer"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        if (zoomed) return; // The arrow keys scroll the picture instead.
        if (event.key === "ArrowLeft") go(-1);
        if (event.key === "ArrowRight") go(1);
      }}
      onTouchStart={(event) => {
        touch.current = event.changedTouches[0].clientX;
      }}
      onTouchEnd={(event) => {
        if (zoomed) return;
        const distance = event.changedTouches[0].clientX - touch.current;
        if (Math.abs(distance) > 50) go(distance < 0 ? 1 : -1);
      }}
    >
      <div className="flex h-full flex-col gap-3 p-3 sm:gap-5 sm:p-6">
        <div
          className={
            zoomed
              ? "min-h-0 flex-1 overflow-auto rounded-lg"
              : "grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] place-items-center"
          }
          role={zoomed ? "region" : "presentation"}
          aria-label={zoomed ? "Enlarged screenshot, scroll to see more" : undefined}
          tabIndex={zoomed ? 0 : undefined}
          onClick={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <img
            key={name}
            {...shot(name)}
            sizes={zoomed ? "max(100vw, 1200px)" : "100vw"}
            alt={caption}
            onClick={canZoom ? toggleZoom : undefined}
            className={
              zoomed
                ? "h-auto w-[max(100%,1200px)] max-w-none cursor-zoom-out"
                : `h-auto max-h-full w-auto max-w-full object-contain ${
                    canZoom ? "cursor-zoom-in rounded-lg" : "phone"
                  }`
            }
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <p
            className="basis-full text-sm sm:flex-1 sm:basis-0 sm:text-base"
            aria-live="polite"
          >
            {caption}{" "}
            <span className="whitespace-nowrap text-white/60">
              {index + 1} of {shots.length}
            </span>
          </p>
          {canZoom && (
            <button
              type="button"
              className="button mr-auto h-12 bg-white/10 hover:bg-white/20 sm:mr-0"
              onClick={toggleZoom}
            >
              {zoomed ? "Fit" : "Enlarge"}
            </button>
          )}
          <button
            type="button"
            className={`${control} ${canZoom ? "" : "ml-auto sm:ml-0"}`}
            disabled={index === 0}
            onClick={() => go(-1)}
            aria-label="Previous screenshot"
          >
            <Arrow flip />
          </button>
          <button
            type="button"
            className={control}
            disabled={index === shots.length - 1}
            onClick={() => go(1)}
            aria-label="Next screenshot"
          >
            <Arrow />
          </button>
          <button
            type="button"
            className="button button-on-dark h-12"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default Viewer;
