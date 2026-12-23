import { projects, siteMeta } from "../constants";

/** Pages end in a slash, as GitHub Pages serves them, so links need no redirect. */
export const projectPath = (id) => `/project/${id}/`;

/** Every page that exists, with what search engines and link previews see. */
export const pages = [
  {
    path: "/",
    title: `${siteMeta.fullName} | ${siteMeta.role}`,
    description:
      "Dhia Eddine Mandhouj (Dia Mandouj) is a full-stack developer in Tunisia. React, NestJS and Python: school platforms, route planning, robot arms.",
    image: "share.jpg",
    imageAlt: `${siteMeta.fullName}, full-stack developer, above a field of violet points`,
  },
  ...projects.map((project) => ({
    path: projectPath(project.id),
    title: `${project.name}: ${project.kind} | ${siteMeta.fullName}`,
    description: project.seo,
    image: `share-${project.id}.jpg`,
    imageAlt: project.hero.alt,
    project,
  })),
];

export const notFoundPage = {
  title: `Page not found | ${siteMeta.fullName}`,
  description: "This page does not exist.",
};
