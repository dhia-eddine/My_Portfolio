/* eslint-disable react/prop-types -- presentational */

/**
 * A rule, a label with its number, then the title rising out of its line.
 * Anything inside it stands beside the title where there is room.
 */
const SectionHeading = ({ index, label, lines, children }) => (
  <div>
    <div className="flex items-baseline justify-between border-t border-line pt-5">
      <p className="eyebrow">{label}</p>
      <p className="label" aria-hidden="true">
        /{index}
      </p>
    </div>
    <div className={children ? "mt-8 grid gap-y-10 lg:grid-cols-[5fr_8fr] lg:gap-x-10" : "mt-8"}>
      <h2 className="display text-title" data-reveal="">
        {lines.map((line, i) => (
          <span key={line} className="mask" style={{ "--i": i }}>
            <span>{line} </span>
          </span>
        ))}
      </h2>
      {children}
    </div>
  </div>
);

export default SectionHeading;
