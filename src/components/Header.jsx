import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { navLinks, siteMeta } from "../constants";
import PageLink from "./PageLink";
import ThemeButton from "./ThemeButton";

/** The section that crosses the middle of the screen, on the home page. */
const useCurrentSection = (pathname) => {
  const [current, setCurrent] = useState(null);
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) =>
          setCurrent((now) => {
            if (isIntersecting) return target.id;
            return now === target.id ? null : now;
          }),
        ),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    if (pathname === "/")
      navLinks.forEach(({ id }) => {
        const section = document.getElementById(id);
        if (section) seen.observe(section);
      });
    return () => {
      seen.disconnect();
      setCurrent(null);
    };
  }, [pathname]);
  return current;
};

/** Clear at the top of a page, then comes back with a backdrop when you scroll up. */
const Header = () => {
  const { pathname } = useLocation();
  const current = useCurrentSection(pathname);
  const [scroll, setScroll] = useState({ top: true, hidden: false });
  const [open, setOpen] = useState(false);
  const menuButton = useRef(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 6 && y > 40) return;
      setScroll({ top: y < 40, hidden: y > 160 && y > last });
      last = y;
    };
    // The page may already be scrolled, after a reload or a #section link.
    setScroll({ top: last < 40, hidden: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    const onPointer = (event) => {
      if (!event.target.closest("header")) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  // Lock the page behind the full-screen menu.
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const clear = scroll.top && !open;

  return (
    <header
      data-hidden={scroll.hidden && !open}
      className={`header fixed inset-x-0 top-0 z-40 border-b ${
        clear ? "border-transparent" : "border-line bg-bg/85 backdrop-blur-md"
      }`}
    >
      <a
        href="#main"
        className="button button-solid sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-20"
      >
        Skip to content
      </a>
      <nav
        aria-label="Main"
        className="page relative z-10 flex h-16 items-center justify-between lg:h-20"
      >
        <PageLink
          to="/"
          className="flex items-baseline gap-3 py-2"
          onClick={() => {
            setOpen(false);
            if (pathname === "/") window.scrollTo({ top: 0 });
          }}
        >
          <span className="display text-lg sm:text-xl">{siteMeta.shortName}</span>
          <span className="label hidden xl:inline">Full-stack dev</span>
        </PageLink>

        <ul className="ml-auto hidden gap-5 md:flex lg:gap-9">
          {navLinks.map(({ id, title, index }) => (
            <li key={id}>
              <PageLink
                to={`/#${id}`}
                aria-current={current === id ? "location" : undefined}
                className="nav-link label block py-3 transition-colors duration-300 hover:text-fg"
              >
                <span className="mr-1.5" aria-hidden="true">
                  {index}
                </span>
                <span className="sweep">{title}</span>
              </PageLink>
            </li>
          ))}
        </ul>

        <ThemeButton className="ml-auto mr-1 md:ml-6 md:mr-0 lg:ml-9" />

        <button
          ref={menuButton}
          type="button"
          className="label -mr-3 flex h-11 items-center gap-3 px-3 md:hidden"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen(!open)}
        >
          {open ? "Close" : "Menu"}
          <span className="grid w-6 gap-[5px] text-fg" aria-hidden="true">
            <span
              className={`h-px bg-current transition-transform duration-500 ease-expo ${open ? "translate-y-[3px] rotate-45" : ""}`}
            />
            <span
              className={`h-px bg-current transition-transform duration-500 ease-expo ${open ? "-translate-y-[3px] -rotate-45" : ""}`}
            />
          </span>
        </button>
      </nav>

      <div
        id="menu"
        data-open={open}
        className="menu page absolute inset-x-0 top-0 flex h-[100dvh] flex-col justify-center bg-bg pt-16 text-fg md:hidden"
      >
        <ul>
          {navLinks.map(({ id, title, index }) => (
            <li key={id} className="border-b border-line">
              <PageLink
                to={`/#${id}`}
                onClick={() => setOpen(false)}
                className="flex items-baseline gap-4 py-4"
              >
                <span className="label text-accent-text" aria-hidden="true">
                  {index}
                </span>
                <span className="display text-4xl">{title}</span>
              </PageLink>
            </li>
          ))}
        </ul>
        <a href={`mailto:${siteMeta.email}`} className="mt-10 py-2 text-mute">
          {siteMeta.email}
        </a>
      </div>
    </header>
  );
};

export default Header;
