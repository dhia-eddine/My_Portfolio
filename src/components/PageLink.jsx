/* eslint-disable react/prop-types -- thin wrapper around Link */
import { useEffect, useRef } from "react";
import { flushSync } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { heroReady, loadHero } from "../lib/shots";

const MORPH = "project-picture";

/** Safari drops a video a moment before the page changes, so cover it with its last frame. */
const coverVideo = (frame) => {
  const video = frame?.querySelector("video");
  if (!video || video.readyState < 2) return;
  const still = document.createElement("canvas");
  still.width = video.videoWidth;
  still.height = video.videoHeight;
  still.className = `${video.className} absolute inset-0`;
  still.getContext("2d").drawImage(video, 0, 0);
  frame.append(still);
};

/**
 * A router link that cross-fades between pages where the browser supports
 * view transitions, and is a plain link everywhere else. A picture inside the
 * link that is marked data-morph grows into the one marked so on the new page.
 * "hero" names that picture, to load it as soon as the link is on screen.
 */
const PageLink = ({ to, hero, onClick, ...rest }) => {
  const link = useRef(null);
  const busy = useRef(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!hero) return undefined;
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) loadHero(hero);
    });
    seen.observe(link.current);
    return () => seen.disconnect();
  }, [hero]);

  const handleClick = async (event) => {
    onClick?.(event);
    const modified =
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    const samePage = to.split("#")[0] === pathname;
    if (
      event.defaultPrevented ||
      modified ||
      event.button !== 0 ||
      samePage ||
      !document.startViewTransition
    )
      return;
    event.preventDefault();
    if (busy.current) return;
    busy.current = true;
    // Wait here and not during the change, where Safari shows an empty page.
    // Without the next page's picture the frame would be blank, so just fade.
    const grows = hero && (await heroReady(hero));
    const from = grows ? link.current?.querySelector("[data-morph]") : null;
    let into = null;
    const name = (element, value) => {
      if (element) element.style.viewTransitionName = value;
    };
    coverVideo(from);
    name(from, MORPH);
    const change = document.startViewTransition(() => {
      name(from, "");
      flushSync(() => navigate(to));
      if (from) into = document.querySelector("main [data-morph-into]");
      name(into, MORPH);
    });
    change.finished.finally(() => {
      name(into, "");
      busy.current = false;
    });
  };

  return <Link ref={link} to={to} onClick={handleClick} {...rest} />;
};

export default PageLink;
