import type { Lesson } from "../types";
import { day01 } from "./days/day01";
import { day02 } from "./days/day02";
import { day03 } from "./days/day03";
import { day04 } from "./days/day04";
import { day05 } from "./days/day05";
import { day06 } from "./days/day06";
import { day07 } from "./days/day07";
import { day08 } from "./days/day08";
import { day09 } from "./days/day09";
import { day10 } from "./days/day10";
import { day11 } from "./days/day11";
import { day12 } from "./days/day12";
import { day13 } from "./days/day13";
import { day14 } from "./days/day14";
import { day15 } from "./days/day15";
import { day16 } from "./days/day16";
import { day17 } from "./days/day17";
import { day18 } from "./days/day18";
import { day19 } from "./days/day19";
import { day20 } from "./days/day20";
import { day21 } from "./days/day21";
import { day22 } from "./days/day22";
import { day23 } from "./days/day23";
import { day24 } from "./days/day24";
import { day25 } from "./days/day25";
import { day26 } from "./days/day26";
import { day27 } from "./days/day27";
import { day28 } from "./days/day28";
import { day29 } from "./days/day29";
import { day30 } from "./days/day30";
import { day31 } from "./days/day31";
import { day32 } from "./days/day32";
import { day33 } from "./days/day33";
import { day34 } from "./days/day34";
import { day35 } from "./days/day35";
import { day36 } from "./days/day36";
import { day37 } from "./days/day37";
import { day38 } from "./days/day38";
import { day39 } from "./days/day39";
import { day40 } from "./days/day40";

export const LESSONS: Lesson[] = [
  day01,
  day02,
  day03,
  day04,
  day05,
  day06,
  day07,
  day08,
  day09,
  day10,
  day11,
  day12,
  day13,
  day14,
  day15,
  day16,
  day17,
  day18,
  day19,
  day20,
  day21,
  day22,
  day23,
  day24,
  day25,
  day26,
  day27,
  day28,
  day29,
  day30,
  day31,
  day32,
  day33,
  day34,
  day35,
  day36,
  day37,
  day38,
  day39,
  day40,
];

export const LESSON_BY_DAY = new Map(LESSONS.map((lesson) => [lesson.day, lesson]));

export function getLesson(day: number): Lesson | undefined {
  return LESSON_BY_DAY.get(day);
}

export function lessonsForWeek(week: number): Lesson[] {
  return LESSONS.filter((lesson) => lesson.week === week);
}

export { COMPLETE_DAYS, TOTAL_WEEKS, WEEKS, DAY_TITLES, weekMeta } from "./constants";
export { buildAllAssessments, getAssessment, buildDailyAssessment, buildWeeklyAssessment, buildFinalAssessment } from "./assessments";
export { PROJECTS } from "./projects";
export { RESOURCES } from "./resources";
export { WEEKLY_EXTRAS } from "./assessments";
