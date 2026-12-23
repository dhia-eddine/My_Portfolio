import { useState } from "react";
import { useParams } from "react-router-dom";
import { projects } from "../constants";
import { projectPath } from "../lib/pages";
import { HERO_SIZES } from "../lib/shots";
import Contact from "./Contact";
import GlueDemo from "./GlueDemo";
import NotFound from "./NotFound";
import PageLink from "./PageLink";
import Shot from "./Shot";
import System from "./System";
import Viewer from "./Viewer";

const demos = {
  "enova-robotics-cobot": GlueDemo,
};

const ProjectPage = () => {
  const { id } = useParams();
  const position = projects.findIndex((project) => project.id === id);
  const project = projects[position];
  const [open, setOpen] = useState(null);

  if (!project) return <NotFound />;

  const Demo = demos[id];
  const next = projects[(position + 1) % projects.length];
  const shots = project.galleries.flatMap((gallery) => gallery.shots);
  const facts = [
    ["Company", project.company],
    ["Year", project.year],
    ["Role", project.role],
    ["Built with", project.tools.join(", ")],
  ];

  return (
    <>
      <main id="main">
        <header className="bg-raised">
          <div className="page pb-[clamp(7rem,17vw,17rem)] pt-28 lg:pt-36">
            <h1 className="display text-title">
              {project.name}
              <span className="text-accent" aria-hidden="true">.</span>
            </h1>
            <p className="mt-4 max-w-[34rem] text-heading text-mute">
              {project.tagline}
            </p>
          </div>
        </header>

        <div className="page">
          <div data-morph-into="" className="relative -mt-[clamp(4.5rem,14vw,14rem)]">
            <Shot
              name={project.hero.image}
              alt={project.hero.alt}
              sizes={HERO_SIZES}
              eager
              className="shot-frame rounded-xl bg-surface"
            />
          </div>

          <div className="grid gap-x-14 gap-y-10 py-16 lg:grid-cols-[1.6fr_1fr] lg:py-24">
            <div>
              <p className="max-w-[42rem] text-[clamp(1.25rem,1.8vw,1.625rem)] leading-snug tracking-tight">
                {project.description}
              </p>
              {project.link && (
                <a
                  href={project.link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="button button-solid mt-8"
                >
                  {project.link.label}
                </a>
              )}
            </div>
            <dl className="grid content-start gap-x-6 gap-y-4 xs:grid-cols-2 lg:grid-cols-1">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt className="label">{label}</dt>
                  <dd className="mt-1.5">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <section className="bg-surface">
          <div className="page py-16 lg:py-24">
            <dl className="grid gap-x-14 gap-y-10 lg:grid-cols-3">
              {project.story.map(({ title, text }) => (
                <div key={title} className="max-w-[36rem]">
                  <dt className="display text-heading">{title}</dt>
                  <dd className="mt-3 text-lead text-mute">{text}</dd>
                </div>
              ))}
            </dl>
            <h2 className="display mt-20 text-title lg:mt-28">How it fits together</h2>
            <div className="mt-10 lg:mt-12">
              <System {...project.system} />
            </div>
            <h2 className="display mt-20 text-title lg:mt-28">What I built</h2>
            <dl
              className={`mt-10 grid gap-x-14 gap-y-9 md:grid-cols-2 lg:mt-12 ${
                project.built.length > 4 ? "lg:grid-cols-3" : ""
              }`}
            >
              {project.built.map(({ title, text }) => (
                <div key={title} className="max-w-[36rem]">
                  <dt className="display text-heading">{title}</dt>
                  <dd className="mt-2 text-mute">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {Demo && (
          <section className="page py-16 lg:py-24">
            <h2 className="display text-title">{project.demo.title}</h2>
            <p className="mt-4 max-w-[42rem] text-lead text-mute">{project.demo.text}</p>
            <div className="mt-10 lg:mt-12">
              <Demo />
            </div>
          </section>
        )}

        {project.galleries.map((gallery) => {
          const phones = gallery.layout === "phones";
          return (
            <section key={gallery.title} className="page py-16 lg:py-24">
              <h2 className="display text-title">{gallery.title}</h2>
              {gallery.note && (
                <p className="mt-3 text-mute">{gallery.note}</p>
              )}
              <ul
                className={`mt-10 grid gap-x-5 gap-y-8 lg:mt-12 ${
                  phones
                    ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
                    : "sm:grid-cols-2 lg:gap-x-8 lg:gap-y-12"
                }`}
              >
                {gallery.shots.map(([name, caption]) => (
                    <li key={name}>
                      <button
                        type="button"
                        className="group block w-full text-left"
                        onClick={() =>
                          setOpen(shots.findIndex((entry) => entry[0] === name))
                        }
                      >
                        <Shot
                          name={name}
                          alt={`${project.name}: ${caption}`}
                          sizes={
                            phones
                              ? "(min-width: 1024px) 15vw, (min-width: 640px) 30vw, 45vw"
                              : "(min-width: 640px) 46vw, 92vw"
                          }
                          className={
                            phones
                              ? "phone"
                              : "shot-frame aspect-[8/5] rounded-lg bg-surface object-cover object-top"
                          }
                        />
                        <span className="mt-3 block text-mute group-hover:text-fg" aria-hidden="true">
                          {caption}
                        </span>
                      </button>
                    </li>
                ))}
              </ul>
            </section>
          );
        })}

        <PageLink
          to={projectPath(next.id)}
          hero={next.hero.image}
          className="group block border-t border-line transition-colors duration-500 hover:bg-surface"
        >
          <span className="page grid items-center gap-x-14 gap-y-8 py-12 sm:grid-cols-[1fr_minmax(0,24rem)] lg:py-16">
            <span>
              <span className="eyebrow">Next project</span>
              <span className="display mt-4 block text-title">{next.name}</span>
              <span className="mt-3 block max-w-[30rem] text-lead text-mute">{next.tagline}</span>
            </span>
            <span data-morph="" className="block">
              <Shot
                name={next.hero.image}
                alt=""
                sizes="(min-width: 640px) 24rem, 92vw"
                className="shot-frame rounded-lg bg-surface"
              />
            </span>
          </span>
        </PageLink>
      </main>
      <Contact />

      {open !== null && (
        <Viewer
          shots={shots}
          index={open}
          onMove={setOpen}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  );
};

export default ProjectPage;
