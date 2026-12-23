import { Fragment } from "react";
import { services, stats } from "../constants";
import SectionHeading from "./SectionHeading";

/** Word by word, so each can light up on its own. The second part stands out. */
const statement = [
  ["I build the software other people run their day on:", false],
  ["a school's office, a snowplow crew, a robot arm.", true],
].flatMap(([text, bright]) => text.split(" ").map((word) => ({ word, bright })));

const About = () => (
  <section id="about" className="page scroll-mt-16 py-20 lg:py-24">
    <SectionHeading index="01" label="About me" lines={["Overview"]}>
      <div className="lg:pt-2">
        <p className="lit font-display text-statement">
          {statement.map(({ word, bright }, i) => (
            <Fragment key={i}>
              <span className={bright ? "text-accent-text" : ""} style={{ "--i": i }}>
                {word}
              </span>{" "}
            </Fragment>
          ))}
        </p>
        <p className="mt-8 max-w-[38rem] text-lead text-mute">
          I&apos;ve worked on the web since 2022. Angular and Django first, then
          Java and Spring Boot, and these days TypeScript from the database to
          the phone, with Python where a robot is involved.
        </p>
      </div>
    </SectionHeading>

    <dl
      className="mt-16 grid grid-cols-2 border-l border-t border-line lg:mt-20 lg:grid-cols-4"
      data-reveal=""
    >
      {stats.map(({ value, label }) => (
        <div
          key={label}
          className="flex flex-col-reverse justify-end border-b border-r border-line p-5 sm:p-8"
        >
          <dt className="label mt-3">{label}</dt>
          <dd className="display text-4xl sm:text-5xl">{value}</dd>
        </div>
      ))}
    </dl>

    <h3 className="eyebrow mt-16 lg:mt-20">What I do</h3>
    <ul className="mt-8">
      {services.map(({ title, description, keywords }, i) => (
        <li
          key={title}
          className="group relative border-t border-line last:border-b"
          data-reveal=""
        >
          <div className="absolute inset-0 origin-bottom scale-y-0 bg-surface transition-transform duration-500 ease-expo group-hover:scale-y-100" />
          <div className="relative grid gap-x-6 gap-y-3 py-7 sm:grid-cols-12 sm:py-9">
            <p className="label text-accent-text sm:col-span-1 sm:pt-2" aria-hidden="true">
              0{i + 1}
            </p>
            <h4 className="display text-heading transition-transform duration-500 ease-expo group-hover:translate-x-2 sm:col-span-4">
              {title}
            </h4>
            <p className="max-w-[34rem] text-mute sm:col-span-5">{description}</p>
            <p className="label flex flex-wrap gap-x-4 gap-y-1 sm:col-span-2 sm:flex-col sm:items-end">
              {keywords.map((keyword) => (
                <span key={keyword}>{keyword}</span>
              ))}
            </p>
          </div>
        </li>
      ))}
    </ul>
  </section>
);

export default About;
