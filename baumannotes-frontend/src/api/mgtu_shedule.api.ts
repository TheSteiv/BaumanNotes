export type WeekType = 'all' | 'ch' | 'zn';
export type ActType = 'lecture' | 'seminar' | 'lab' | 'generated';

export interface Teacher {
  uuid: string;
  lastName: string;
  firstName: string;
  middleName: string;
}

export interface Audience {
  name: string;
  uuid: string | null;
  building?: string;
}

export interface Discipline {
  abbr: string;
  actType?: ActType;
  fullName: string;
  shortName: string;
}

export interface ScheduleItem {
  day: number;
  time: number;
  week: WeekType;
  startTime: string;
  endTime: string;
  discipline: Discipline;
  teachers: Teacher[];
  audiences: Audience[];
}

export interface GroupScheduleData {
  title: string;
  schedule: ScheduleItem[];
}

export async function fetchShedule(groupUuid: string) {
  const res = await fetch(`/api/shedule/${groupUuid}`); // <-- запрос на ваш бэкенд, а не /lks-api
  if (!res.ok) {
    throw new Error('Ошибка загрузки расписания');
  }
  return res.json();
}
