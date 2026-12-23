import { useEffect, useState } from "react";
import { siteMeta, socials } from "../constants";
import Arrow from "./Arrow";
import Dunes from "./Dunes";

/** Time in Tunisia, filled in after load because the page is prerendered. */
const useLocalTime = () => {
  const [time, setTime] = useState(null);
  useEffect(() => {
    const update = () =>
      setTime(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: siteMeta.timezone,
        }).format(new Date()),
      );
    update();
    const timer = setInterval(update, 15_000);
    return () => clearInterval(timer);
  }, []);
  return time;
};

const linkClass = "label inline-flex min-h-[2.75rem] items-center hover:text-fg";

const Contact = () => {
  const time = useLocalTime();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(siteMeta.email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${siteMeta.email}`;
    }
  };

  return (
    <footer id="contact" className="relative scroll-mt-0 overflow-hidden">
      <div className="absolute inset-x-0 bottom-0 h-[34rem] max-h-[65%]" aria-hidden="true">
        <Dunes />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-bg to-transparent" />
      </div>

      <div className="page relative pb-8 pt-20 lg:pt-28">
        <div className="flex items-baseline justify-between border-t border-line pt-5">
          <p className="eyebrow">Contact</p>
          <p className="label" aria-hidden="true">
            /05
          </p>
        </div>

        <h2 className="display mt-12 text-close lg:mt-16" data-reveal="">
          <span className="mask">
            <span>Let&apos;s build </span>
          </span>
          <span className="mask" style={{ "--i": 1 }}>
            <span>something great.</span>
          </span>
        </h2>

        <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-4 lg:mt-16">
          <a
            href={`mailto:${siteMeta.email}`}
            className="group inline-flex items-center gap-3 font-display text-[clamp(1.25rem,3vw,2.5rem)] transition-colors duration-300 hover:text-accent-text"
          >
            <span className="sweep">{siteMeta.email}</span>
            <Arrow className="text-[0.6em] transition-transform duration-500 ease-expo group-hover:-translate-y-1 group-hover:translate-x-1" />
          </a>
          <button
            type="button"
            onClick={copy}
            className="label min-h-[2.75rem] rounded-full border border-line bg-bg/60 px-5 transition-colors duration-300 hover:border-accent hover:text-fg"
          >
            <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
          </button>
          <a
            href={siteMeta.cv}
            download
            className="label group inline-flex min-h-[2.75rem] items-center gap-2 rounded-full border border-line bg-bg/60 px-5 transition-colors duration-300 hover:border-accent hover:text-fg"
          >
            Download CV
            <Arrow
              to="down"
              className="transition-transform duration-500 ease-expo group-hover:translate-y-0.5"
            />
          </a>
        </div>

        <dl className="mt-20 grid gap-10 border-t border-line pt-10 sm:grid-cols-3 lg:mt-28">
          <div>
            <dt className="label">Phone</dt>
            <dd className="mt-4">
              {siteMeta.phone}
              <span className="mt-1 flex gap-6">
                <a href={`tel:${siteMeta.phoneHref}`} className={linkClass}>
                  <span className="sweep">Call</span>
                </a>
                <a
                  href={`https://wa.me/${siteMeta.phoneHref.slice(1)}`}
                  target="_blank"
                  rel="noreferrer"
                  className={linkClass}
                >
                  <span className="sweep">WhatsApp</span>
                </a>
              </span>
            </dd>
          </div>
          <div>
            <dt className="label">Socials</dt>
            <dd className="mt-2 flex flex-col items-start">
              {socials.map(({ label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="me noreferrer"
                  className="group inline-flex min-h-[2.75rem] items-center gap-2 sm:min-h-[2.25rem]"
                >
                  <span className="sweep">{label}</span>
                  <Arrow className="text-xs text-mute transition-transform duration-500 ease-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              ))}
            </dd>
          </div>
          <div>
            <dt className="label">Location</dt>
            <dd className="mt-4">
              {siteMeta.location}
              {time && (
                <span className="text-mute">
                  , where it&apos;s <time>{time}</time>
                </span>
              )}
              <span className="mt-3 flex items-center gap-2.5 text-mute">
                <span className="h-2 w-2 rounded-full bg-emerald" />
                {siteMeta.availability}
              </span>
            </dd>
          </div>
        </dl>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-x-6 border-t border-line pt-3 lg:mt-20">
          <p className="label">© 2026 {siteMeta.fullName}</p>
          <a href="#main" className="label group flex min-h-[2.75rem] items-center gap-2 hover:text-fg">
            Back to top
            <Arrow
              to="up"
              className="transition-transform duration-500 ease-expo group-hover:-translate-y-1"
            />
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Contact;
