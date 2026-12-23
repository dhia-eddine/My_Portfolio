/* eslint-disable react/prop-types -- presentational */
import { techGroups, technologies } from "../constants";
import SectionHeading from "./SectionHeading";

const Dot = ({ now }) => (
  <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${now ? "bg-accent" : "border border-mute"}`} />
);

const Stack = () => (
  <section id="stack" className="scroll-mt-16 overflow-hidden py-20 lg:py-24">
    <div className="page">
      <SectionHeading index="04" label="Toolbox" lines={["Tech Stack"]} />
    </div>

    {/* The same names are in the lists below, so this is only for the eye. */}
    <div className="mt-14 border-y border-line lg:mt-16" aria-hidden="true">
      <div className="marquee">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {technologies.map((name) => (
              <span key={name} className="flex items-center gap-7 py-5 pr-7 sm:gap-9 sm:pr-9">
                <span className="display whitespace-nowrap text-2xl uppercase text-fg/50 transition-colors duration-300 hover:text-fg sm:text-3xl">
                  {name}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>

    <div className="page mt-10 lg:mt-14">
      <ul className="label flex flex-wrap gap-x-8 gap-y-2">
        <li className="flex items-center gap-3 text-fg">
          <Dot now />
          Used this year
        </li>
        <li className="flex items-center gap-3">
          <Dot />
          Used before
        </li>
      </ul>
      <div className="mt-8 grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-4 lg:gap-x-10">
        {techGroups.map(({ label, now, before }, i) => (
          <div key={label} className="border-t border-line pt-6" data-reveal="">
            <div className="mb-6 flex items-baseline justify-between gap-3">
              <h3 className="display text-heading">{label}</h3>
              <span className="label" aria-hidden="true">
                /0{i + 1}
              </span>
            </div>
            <ul className="space-y-2.5">
              {[...now, ...before].map((item, at) => (
                <li
                  key={item}
                  className={`flex items-center gap-3 ${at < now.length ? "" : "text-mute"}`}
                >
                  <Dot now={at < now.length} />
                  {item}
                  {at >= now.length && <span className="sr-only">, used before</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default Stack;
