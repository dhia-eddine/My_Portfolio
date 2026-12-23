/* eslint-disable react/prop-types -- presentational */
import { shot } from "../lib/shots";

/** A project screenshot, at the size the layout needs. */
const Shot = ({ name, alt, sizes, eager = false, className = "" }) => (
  <img
    {...shot(name)}
    alt={alt}
    sizes={sizes}
    loading={eager ? "eager" : "lazy"}
    decoding={eager ? "sync" : "async"}
    className={`h-auto w-full ${className}`}
  />
);

export default Shot;
