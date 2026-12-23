import portrait from "../assets/portrait-lg.webp";
import portraitSmall from "../assets/portrait-sm.webp";
import { siteMeta } from "../constants";
import Arrow from "./Arrow";
import Dunes from "./Dunes";

const Hero = () => (
  <section className="hero relative flex min-h-[100svh] flex-col overflow-hidden">
    <div className="absolute inset-x-0 bottom-0 h-[72%]" aria-hidden="true">
      <Dunes />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-bg to-transparent" />
    </div>

    <div className="arrive page pointer-events-none relative flex flex-1 flex-col justify-between gap-8 pb-6 pt-24 sm:pt-28 lg:pt-32 flat:gap-4 flat:pb-4 flat:pt-[4.5rem] [&_a]:pointer-events-auto">
      <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-start flat:grid-cols-[1fr_auto]">
        <h1 className="select-none font-name text-name font-medium uppercase lg:text-name-wide flat:text-[min(8.4vw,20vh)]">
          <span className="mask">
            <span>
              Dhia <span className="outline-text">Eddine</span>{" "}
            </span>
          </span>
          <span className="mask" style={{ "--i": 1 }}>
            <span>
              Mandhouj<span className="text-accent">.</span>
            </span>
          </span>
        </h1>

        <div
          className="arrive-photo relative mx-auto w-[min(50vw,17rem)] lg:mx-0 lg:mr-3 lg:w-[clamp(17rem,25vw,25rem)] flat:mx-0 flat:w-[min(38vh,20vw)]"
        >
          <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-xl border border-line" />
          <img
            src={portrait}
            srcSet={`${portraitSmall} 400w, ${portrait} 720w`}
            sizes="(min-width: 1024px) 25vw, min(50vw, 17rem)"
            alt="Dhia Eddine Mandhouj, smiling, in a navy jacket and white shirt"
            width="720"
            height="720"
            className="relative h-auto w-full rounded-xl"
          />
        </div>
      </div>

      <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto] flat:grid-cols-[1fr_auto]">
        <div className="arrive-late quiet w-fit" style={{ "--i": 2 }}>
          <p className="eyebrow">{siteMeta.role}</p>
          <p className="mt-4 max-w-[29rem] text-[clamp(1.0625rem,1.4vw,1.25rem)] leading-relaxed text-mute flat:mt-2 flat:text-base">
            I build web applications end to end, from{" "}
            <span className="text-fg">NestJS backends</span> to{" "}
            <span className="text-fg">React and Three.js frontends</span>.
          </p>
        </div>
        <div
          className="arrive-late quiet flex w-fit flex-wrap items-center gap-x-7 gap-y-3 flat:flex-col flat:items-end flat:gap-1"
          style={{ "--i": 3 }}
        >
          <a href="#work" className="button button-solid group px-7">
            View selected work
            <Arrow
              to="down"
              className="transition-transform duration-500 ease-expo group-hover:translate-y-0.5"
            />
          </a>
          <div className="flex gap-x-7">
            <a
              href={siteMeta.cv}
              download
              className="label flex min-h-[2.75rem] items-center text-fg"
            >
              <span className="sweep">Download CV</span>
            </a>
            <a
              href="#contact"
              className="label flex min-h-[2.75rem] items-center text-fg"
            >
              <span className="sweep">Get in touch</span>
            </a>
          </div>
        </div>
      </div>

      <div
        className="arrive-late flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-5 flat:pt-3"
        style={{ "--i": 4 }}
      >
        <p className="label">Based in {siteMeta.location}, working worldwide</p>
        <p className="label flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-emerald" />
          {siteMeta.availability}
        </p>
      </div>
    </div>
  </section>
);

export default Hero;
