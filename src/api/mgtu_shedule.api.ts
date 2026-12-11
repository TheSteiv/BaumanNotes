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

export async function fetchShedule(){
    const response = await fetch('/lks-api/lks-back/api/v1/schedules/groups/e3b8e718-2c26-11f1-aacb-005056aae53e/public');
    if (!response.ok) {
        throw new Error(`Ошибка загрузки расписания: ${response.status}`);
    }

    const json = await response.json();
 
    return {
        title: json.data.title,
        schedule: json.data.schedule,
    };
}