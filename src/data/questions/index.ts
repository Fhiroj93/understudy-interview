import type { TopicId } from "../topics";
import type { Question } from "../types";
import { aboutYou } from "./about-you";
import { analysis } from "./analysis";
import { backend } from "./backend";
import { business } from "./business";
import { dataStructures } from "./data-structures";
import { databases } from "./databases";
import { design } from "./design";
import { devops } from "./devops";
import { javascript } from "./javascript";
import { machineLearning } from "./machine-learning";
import { marketing } from "./marketing";
import { motivation } from "./motivation";
import { people } from "./people";
import { peopleStories } from "./people-stories";
import { programming } from "./programming";
import { sales } from "./sales";
import { systems } from "./systems";
import { terms } from "./terms";
import { testing } from "./testing";
import { troubleStories } from "./trouble-stories";
import { web } from "./web";

export type Bank = Partial<Record<TopicId, readonly Question[]>>;

/** All questions by topic. The site loads this file only when a rehearsal starts. */
export const BANK: Bank = {
  "about-you": aboutYou,
  motivation,
  "people-stories": peopleStories,
  "trouble-stories": troubleStories,
  terms,
  programming,
  "data-structures": dataStructures,
  databases,
  systems,
  javascript,
  web,
  backend,
  devops,
  testing,
  analysis,
  "machine-learning": machineLearning,
  business,
  design,
  marketing,
  sales,
  people,
};
