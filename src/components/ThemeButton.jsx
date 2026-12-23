/* eslint-disable react/prop-types -- className only */
import { toggleTheme } from "../lib/theme";

const change = () => {
  if (document.startViewTransition) document.startViewTransition(toggleTheme);
  else toggleTheme();
};

/**
 * Both icons are in the page and CSS shows the right one, so the prerendered
 * button is correct before any script runs.
 */
const ThemeButton = ({ className = "" }) => (
  <button
    type="button"
    onClick={change}
    className={`theme-button grid h-11 w-11 place-items-center rounded-full border ${className}`}
  >
    <span className="when-dark">
      <span className="sr-only">Switch to light mode</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4.25" />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
      </svg>
    </span>
    <span className="when-light">
      <span className="sr-only">Switch to dark mode</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.5 14.2A8.75 8.75 0 0 1 9.8 3.5a8.75 8.75 0 1 0 10.7 10.7Z" />
      </svg>
    </span>
  </button>
);

export default ThemeButton;
