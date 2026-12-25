import { mongoDBUrl, sqlIconUrl } from "@/asset";
import {
  CPlusIcon, ExpressIcon, GraphQLIcon, JavaIcon, JavaScriptIcon, JqueryIcon, JWTIcon, MongooseIcon,
  NestJSIcon, NextJsIcon, NodeIcon, PHPIcon, PostgreSqlIcon, ReactIcon, ReduxIcon,
} from "@/asset/svg";

type Skill = { name: string; icon?: JSX.Element; iconUrl?: string };

/** Grouped by the level each skill already had on the site: Specialty, Intermediate, Elementary/Beginner. */
export const skillGroups: { title: string; text: string; skills: Skill[] }[] = [
  {
    title: "Core strengths",
    text: "What I use most and know best.",
    skills: [
      { name: "JavaScript / TypeScript", icon: <JavaScriptIcon /> },
      { name: "React", icon: <ReactIcon /> },
      { name: "Next.js", icon: <NextJsIcon /> },
      { name: "MongoDB", iconUrl: mongoDBUrl },
      { name: "PostgreSQL", icon: <PostgreSqlIcon /> },
    ],
  },
  {
    title: "Working experience",
    text: "Used in projects and at work.",
    skills: [
      { name: "Node.js", icon: <NodeIcon /> },
      { name: "Express.js", icon: <ExpressIcon /> },
      { name: "NestJS", icon: <NestJSIcon /> },
      { name: "SQL / NoSQL", iconUrl: sqlIconUrl },
      { name: "Redux Toolkit", icon: <ReduxIcon /> },
      { name: "Mongoose", icon: <MongooseIcon /> },
      { name: "JSON Web Token", icon: <JWTIcon /> },
      { name: "jQuery", icon: <JqueryIcon /> },
    ],
  },
  {
    title: "Foundations",
    text: "Languages and tools I know at a basic level and keep building on.",
    skills: [
      { name: "PHP", icon: <PHPIcon /> },
      { name: "C / C++", icon: <CPlusIcon /> },
      { name: "Java", icon: <JavaIcon /> },
      { name: "GraphQL", icon: <GraphQLIcon /> },
    ],
  },
];
