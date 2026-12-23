/* eslint-disable react/prop-types -- layout helpers */
import { useEffect, useRef } from "react";
import liveArm from "../assets/projects/cobot/live.mp4";
import { projects } from "../constants";
import { projectPath } from "../lib/pages";
import { shot } from "../lib/shots";
import Arrow from "./Arrow";
import PageLink from "./PageLink";
import RoutePlanner from "./RoutePlanner";
import SectionHeading from "./SectionHeading";
import Shot from "./Shot";

/** Loops while on screen, and stays a still image for reduced motion. */
const LiveArm = () => {
  const video = useRef(null);

  useEffect(() => {
    const element = video.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return undefined;
    const seen = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) element.play().catch(() => {});
      else element.pause();
    });
    seen.observe(element);
    return () => seen.disconnect();
  }, []);

  return (
    <video
      ref={video}
      src={liveArm}
      poster={shot("cobot/live-poster").src}
      width="960"
      height="600"
      muted
      loop
      playsInline
      preload="none"
      aria-label="The app's 3D view: a UR10e arm sprays glue around a gear"
      className="shot-frame h-auto w-full rounded-xl"
    />
  );
};

const media = {
  "iron-school": (
    <Shot
      name="iron-school/intro"
      alt="The admin dashboard with a school day's sessions, and the parents' phone app on its home screen"
      sizes="(min-width: 1024px) 56vw, 92vw"
      className="shot-frame rounded-xl"
    />
  ),
  "enova-robotics-cobot": <LiveArm />,
};

const Facts = ({ rows }) => (
  <dl className="mt-7 border-t border-line">
    {rows.map(([label, value]) => (
      <div key={label} className="flex justify-between gap-6 border-b border-line py-3.5">
        <dt className="label shrink-0 pt-0.5">{label}</dt>
        <dd className="text-balance text-right">{value}</dd>
      </div>
    ))}
  </dl>
);

const Number = ({ children }) => (
  <p className="label text-accent-text" aria-hidden="true">
    ({children})
  </p>
);

const Work = () => (
  <section id="work" className="page scroll-mt-16 py-20 lg:py-24">
    <SectionHeading
      index="02"
      label="Selected work"
      lines={["Featured", "Projects"]}
    />

    <div className="mt-14 grid gap-24 lg:mt-16 lg:gap-36">
      {projects.map((project, i) => (
        <article key={project.id} data-reveal="">
          <PageLink
            to={projectPath(project.id)}
            hero={project.hero.image}
            className="group grid items-center gap-x-14 gap-y-8 lg:grid-cols-12"
          >
            <div data-morph="" className={`relative lg:col-span-7 ${i % 2 ? "lg:order-2" : ""}`}>
              {media[project.id]}
            </div>
            <div className="lg:col-span-5">
              <Number>0{i + 1}</Number>
              <h3 className="display mt-4 text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.05]">
                {project.name}
              </h3>
              <p className="mt-3 max-w-[30rem] text-lead text-mute">
                {project.tagline}
              </p>
              <Facts
                rows={[
                  ["Year", project.year],
                  ["Role", project.role],
                  ["Stack", project.tools.join(", ")],
                  ...(project.demo ? [["Try it", project.demo.short]] : []),
                ]}
              />
              <span className="label mt-7 inline-flex items-center gap-3 text-fg">
                <span className="sweep">Open case study</span>
                <Arrow className="text-sm transition-transform duration-500 ease-expo group-hover:-translate-y-0.5 group-hover:translate-x-1" />
              </span>
            </div>
          </PageLink>
        </article>
      ))}

      <article>
        <div className="grid gap-x-14 gap-y-5 lg:grid-cols-12 lg:items-end" data-reveal="">
          <div className="lg:col-span-6">
            <Number>03</Number>
            <h3 className="display mt-4 text-[clamp(2rem,3.6vw,3.25rem)] leading-[1.05]">
              Routes for snowplows
            </h3>
          </div>
          <div className="max-w-[40rem] space-y-4 text-lead text-mute lg:col-span-6">
            <p>
              At Moonify-Tech I work on the software that sends snow removal
              crews around town. It belongs to a client, so I wrote this small
              planner to show the idea.
            </p>
            <p className="text-fg">
              Drag a property and the route replans. Shorten the shift and see
              who has to wait.
            </p>
          </div>
        </div>
        <div className="mt-10 lg:mt-12" data-reveal="">
          <RoutePlanner />
        </div>
      </article>
    </div>
  </section>
);

export default Work;
