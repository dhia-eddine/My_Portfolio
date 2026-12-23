/* eslint-disable react/prop-types -- role shape from constants */
import { experiences } from "../constants";
import { projectPath } from "../lib/pages";
import Arrow from "./Arrow";
import PageLink from "./PageLink";
import SectionHeading from "./SectionHeading";

const linkClass = "label group inline-flex min-h-[2.75rem] items-center gap-2 text-fg";

const Role = ({ role, open }) => (
  <li className="border-t border-line last:border-b" data-reveal="">
    <details className="role group/role" open={open}>
      <summary className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-3 py-6 sm:grid-cols-[3fr_8fr_auto] sm:py-8">
        <span className="label order-3 col-span-2 sm:order-1 sm:col-span-1">
          {role.date}
        </span>
        <span className="order-1 flex items-center gap-4 sm:order-2">
          <span className="display grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-white text-sm text-night">
            {role.logo ? (
              <img
                src={role.logo}
                alt=""
                loading="lazy"
                width="26"
                height="26"
                className="h-[1.625rem] w-[1.625rem] object-contain"
              />
            ) : (
              <span aria-hidden="true">DM</span>
            )}
          </span>
          <span>
            <h3 className="display text-heading transition-colors duration-300 group-hover/role:text-accent-text">
              {role.title}
            </h3>
            <span className="mt-0.5 block text-mute">
              {role.company}
              {role.product && (
                <span className="text-accent-text">, {role.product}</span>
              )}
            </span>
          </span>
        </span>
        <span className="order-2 grid h-9 w-9 place-items-center rounded-full border border-line transition-colors duration-300 group-hover/role:border-accent sm:order-3">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
            className="transition-transform duration-500 ease-expo group-open/role:rotate-45"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
      </summary>

      <div className="grid gap-x-6 pb-9 sm:grid-cols-[3fr_8fr_2.25rem]">
        <div className="max-w-[46rem] sm:col-start-2">
          <p className="text-lead">{role.summary}</p>
          {role.points && (
            <ul className="mt-5 space-y-3 text-mute">
              {role.points.map((point) => (
                <li key={point} className="flex gap-3">
                  <span className="mt-[0.75em] w-3 shrink-0 border-t border-accent" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          )}
          {role.tools.length > 0 && (
            <p className="label mt-6 leading-relaxed">{role.tools.join(", ")}</p>
          )}
          {(role.caseStudy || role.link) && (
            <p className="mt-3 flex flex-wrap gap-x-8">
              {role.caseStudy && (
                <PageLink to={projectPath(role.caseStudy)} className={linkClass}>
                  <span className="sweep">Case study</span>
                  <Arrow to="right" />
                </PageLink>
              )}
              {role.link && (
                <a
                  href={role.link.href}
                  target="_blank"
                  rel="noreferrer"
                  className={linkClass}
                >
                  <span className="sweep">{role.link.label}</span>
                  <Arrow />
                </a>
              )}
            </p>
          )}
        </div>
      </div>
    </details>
  </li>
);

const Experience = () => (
  <section id="experience" className="page scroll-mt-16 py-20 lg:py-24">
    <SectionHeading index="03" label="Career" lines={["Work", "Experience"]} />
    <ol className="mt-14 lg:mt-16">
      {experiences.map((role, i) => (
        <Role key={role.id} role={role} open={i === 0} />
      ))}
    </ol>
  </section>
);

export default Experience;
