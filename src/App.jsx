import { useEffect, useLayoutEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import About from "./components/About";
import Contact from "./components/Contact";
import Experience from "./components/Experience";
import Header from "./components/Header";
import Hero from "./components/Hero";
import NotFound from "./components/NotFound";
import ProjectPage from "./components/ProjectPage";
import Stack from "./components/Stack";
import Work from "./components/Work";
import { notFoundPage, pages } from "./lib/pages";
import { useReveals } from "./lib/reveal";

const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Title and scroll position for each page and #section. */
const PageState = () => {
  const { pathname, hash, key } = useLocation();
  useReveals(pathname);

  useEffect(() => {
    const path = pathname.replace(/\/*$/, "/");
    const page = pages.find((entry) => entry.path === path) ?? notFoundPage;
    document.title = page.title;
  }, [pathname]);

  useIsomorphicLayoutEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    // "default" is the first load, where the browser restores the position.
    else if (key !== "default")
      window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash, key]);

  return null;
};

const Home = () => (
  <>
    <main id="main">
      <Hero />
      <About />
      <Work />
      <Experience />
      <Stack />
    </main>
    <Contact />
  </>
);

const App = () => (
  <>
    <Header />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/project/:id" element={<ProjectPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    <PageState />
  </>
);

export default App;
