import sizes from "../assets/projects/sizes.json";

const files = import.meta.glob("../assets/projects/**/*.webp", {
  eager: true,
  import: "default",
  query: "?url",
});

/** Phone screenshots are named mobile-something. */
export const isPhone = (name) => name.includes("/mobile-");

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
