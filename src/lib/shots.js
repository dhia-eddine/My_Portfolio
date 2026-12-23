import sizes from "../assets/projects/sizes.json";

const files = import.meta.glob("../assets/projects/**/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});

/** Phone screenshots are named mobile-something. */
export const isPhone = (name) => name.includes("/mobile-");

/** How wide the picture at the top of a project page is. */
export const HERO_SIZES = "(min-width: 1680px) 1490px, 92vw";

const loaded = new Map();
// The longest a tap may wait for a picture.
const PATIENCE = 350;

/** Loads the picture of a project page early, so it is there when the page opens. */
export const loadHero = (name) => {
  if (loaded.has(name)) return loaded.get(name);
  const { src, srcSet } = shot(name);
  const image = new Image();
  image.sizes = HERO_SIZES;
  image.srcset = srcSet;
  image.src = src;
  loaded.set(name, image);
  return image;
};

/** Whether that picture can be shown right away, or within a moment. */
export const heroReady = (name) =>
  Promise.race([
    loadHero(name)
      .decode()
      .then(
        () => true,
        () => false,
      ),
    new Promise((resolve) => setTimeout(resolve, PATIENCE, false)),
  ]);

/** Everything an <img> needs for a screenshot, by its name in sizes.json. */
export const shot = (name) => {
  const [width, height] = sizes[name];
  const small = files[`../assets/projects/${name}-sm.webp`];
  const large = files[`../assets/projects/${name}-lg.webp`];
  const smallWidth = Math.min(width, isPhone(name) ? 420 : 800);
  return {
    src: large,
    srcSet: `${small} ${smallWidth}w, ${large} ${width}w`,
    width,
    height,
  };
};
