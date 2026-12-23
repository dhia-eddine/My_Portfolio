/* eslint-disable react/prop-types -- project shape from constants */
import { Fragment } from "react";

const Part = ({ part: [name, tool, does] }) => (
  <li className="flex flex-col justify-center rounded-lg border border-line bg-bg p-5">
    <p className="display text-heading">{name}</p>
    <p className="label mt-1.5 text-accent-text">{tool}</p>
    <p className="mt-3 text-mute">{does}</p>
  </li>
);

/** On a wide screen every box in a column has the same height, so its middle is easy to find. */
const Wires = ({ links, from, to }) => (
  <div className="wires" aria-hidden="true">
    <svg viewBox="0 0 100 100" preserveAspectRatio="none">
      {links.map(([a, b]) => {
        const start = ((a + 0.5) / from) * 100;
        const end = ((b + 0.5) / to) * 100;
        const path = `M0 ${start}C55 ${start} 45 ${end} 100 ${end}`;
        return (
          <Fragment key={path}>
            <path d={path} />
            <path d={path} className="pulse" />
          </Fragment>
        );
      })}
    </svg>
  </div>
);

/** What talks to what: columns of parts, with the wires between them. */
const System = ({ columns, links }) => (
  <div className="system">
    {columns.map((parts, i) => (
      <Fragment key={parts[0][0]}>
        {i > 0 && (
          <Wires links={links[i - 1]} from={columns[i - 1].length} to={parts.length} />
        )}
        <ul className="grid gap-4 lg:auto-rows-fr">
          {parts.map((part) => (
            <Part key={part[0]} part={part} />
          ))}
        </ul>
      </Fragment>
    ))}
  </div>
);

export default System;
