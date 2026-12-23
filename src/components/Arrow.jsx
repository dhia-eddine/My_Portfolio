/* eslint-disable react/prop-types -- presentational */
const TURN = { out: "-rotate-45", right: "", left: "rotate-180", down: "rotate-90", up: "-rotate-90" };

const Arrow = ({ to = "out", className = "" }) => (
  <svg
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.25"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={`shrink-0 ${className}`}
  >
    <g className={`origin-center ${TURN[to]}`}>
      <path d="M4 12h16M13 5l7 7-7 7" />
    </g>
  </svg>
);

export default Arrow;
