import './RightBlock.css';
import LessonItem from './LessonItem/LessonItem';
import { fetchShedule, type GroupScheduleData, type WeekType } from '@/api/mgtu_shedule.api';
import { useEffect, useState } from 'react';

type RightBlockProps = {
    selectedDate: Date | undefined;
};

const ACT_TYPES: Record<string, string> = {
    lecture: 'Лекция',
    seminar: 'Семинар',
    lab: 'Лабораторная',
    generated: 'Самостоятельная',
};

function getWeekType(date: Date): Exclude<WeekType, 'all'> {
    const year = date.getFullYear();
    const isSpringSemester = date.getMonth() >= 1 && date.getMonth() <= 6; // Февраль - Июль
    const semesterStart = isSpringSemester
        ? new Date(year, 1, 9)
        : new Date(year, 8, 1);

    const startDay = semesterStart.getDay() || 7;
    const firstMonday = new Date(semesterStart);
    firstMonday.setDate(semesterStart.getDate() - (startDay - 1));
    firstMonday.setHours(0, 0, 0, 0);

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    const diffDays = Math.floor((targetDate.getTime() - firstMonday.getTime()) / (1000 * 60 * 60 * 24));
    const weekNumber = Math.floor(diffDays / 7);

    return Math.abs(weekNumber) % 2 === 0 ? 'ch' : 'zn';
}

function RightBlock({ selectedDate }: RightBlockProps) {
    const [schedule, setSchedule] = useState<GroupScheduleData | null>(null);

    useEffect(() => {
        fetchShedule().then((data) => {
            setSchedule(data);
        });
    }, []);

    if (!schedule) {
        return <div className="RightBlock">Загрузка расписания...</div>;
    }

    if (!selectedDate) {
        return (
            <div className="RightBlock">
                <h2>Выберите дату в календаре</h2>
            </div>
        );
    }

    const dayOfWeek = selectedDate.getDay() === 0 ? 7 : selectedDate.getDay();
    const currentWeekType = getWeekType(selectedDate);

    const formattedDate = selectedDate.toLocaleDateString('ru-RU', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    });
    const capitalizedDate = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);
    const weekLabel = currentWeekType === 'ch' ? 'числитель' : 'знаменатель';

    const filteredLessons = schedule.schedule
        .filter(
            (item) =>
                item.day === dayOfWeek &&
                (item.week === 'all' || item.week === currentWeekType)
        )
        .sort((a, b) => a.time - b.time);

    return (
        <div className="RightBlock">
            <div className="RightBlock-header">
                <h2 className="RightBlock-date">{capitalizedDate}</h2>
                <span className="week-type-badge">{weekLabel}</span>
            </div>


            {filteredLessons.length === 0 ? (
                <p className="no-lessons">В этот день занятий нет</p>
            ) : (
                filteredLessons.map((item, index) => {
                    const room = item.audiences.map((a) => a.name).join(', ') || '—';

                    const type = item.discipline.actType
                        ? ACT_TYPES[item.discipline.actType] || item.discipline.actType
                        : 'Занятие';

                    const teacher =
                        item.teachers
                            .map((t) => `${t.lastName} ${t.firstName[0]}.${t.middleName[0]}.`)
                            .join(', ') || 'Не указан';

                    return (
                        <LessonItem
                            key={`${item.time}-${index}`}
                            startTime={item.startTime}
                            endTime={item.endTime}
                            room={room}
                            type={type}
                            teacher={teacher}
                            subject={item.discipline.fullName}
                        />
                    );
                })
            )}
        </div>
    );
}

export default RightBlock;
