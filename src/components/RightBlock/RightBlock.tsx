import './RightBlock.css'
import LessonItem from './LessonItem/LessonItem';
import { fetchShedule , type GroupScheduleData } from '@/api/mgtu_shedule.api';
import { useEffect } from 'react';
import { useState } from 'react';
function RightBlock() {
    const [schedule, setSchedule] = useState<GroupScheduleData | null>(null);
    useEffect(() => {fetchShedule().then((data) => {
        setSchedule(data);
        console.log('Данные загружены:', data);
    });}, [])

    const ACT_TYPES: Record<string, string> = {
        lecture: 'Лекция',
        seminar: 'Семинар',
        lab: 'Лабораторная',
        generated: 'Самостоятельная',
    };
    if (!schedule) {
        return <div>Загрузка расписания...</div>;
    }
    const filteredLessons = schedule.schedule.filter(
    (item) => item.day === 3
    );
    return (
        <div className="RightBlock">
            {filteredLessons.map((item, index) => {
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
                    key={index}
                    startTime={item.startTime}
                    endTime={item.endTime}
                    room={room}
                    type={type}
                    teacher={teacher}
                    subject={item.discipline.fullName}
                    />
                );
            })}
        </div>
    );
}

export default RightBlock