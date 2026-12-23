/* eslint-disable react/prop-types -- thin wrapper around Link */
import { flushSync } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";

const MORPH = "project-picture";

/**
 * A router link that cross-fades between pages where the browser supports
 * view transitions, and is a plain link everywhere else. A picture inside the
 * link that is marked data-morph grows into the one marked so on the new page.
 */
const PageLink = ({ to, onClick, ...rest }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleClick = (event) => {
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
    const name = (element, value) => {
      if (element) element.style.viewTransitionName = value;
    };
    const from = event.currentTarget.querySelector("[data-morph]");
    let into = null;
    name(from, MORPH);
    const change = document.startViewTransition(() => {
      name(from, "");
      flushSync(() => navigate(to));
      if (from) into = document.querySelector("main [data-morph-into]");
      name(into, MORPH);
    });
    change.finished.finally(() => name(into, ""));
  };

  return <Link to={to} onClick={handleClick} {...rest} />;
};

export default PageLink;
