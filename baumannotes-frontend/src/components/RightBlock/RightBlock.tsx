import './RightBlock.css';
import LessonItem from './LessonItem/LessonItem';
import { fetchShedule, type GroupScheduleData, type ScheduleItem, type WeekType } from '@/api/mgtu_shedule.api';
import { useEffect, useState } from 'react';
import { usePopup } from '@/providers/PopupProvider/PopupContext';
import { useTasks } from '@/providers/TasksProvider/TasksProvider';
import { NewTaskForm } from '../MiddleBlock/NewTaskForm/NewTaskForm';
import { useAuth } from '@/providers/AuthProvider/AuthProvider';

type RightBlockProps = {
    selectedDate: Date | undefined;
};

const ACT_TYPES: Record<string, string> = {
    lecture: 'Лекция',
    seminar: 'Семинар',
    lab: 'Лабораторная',
    generated: 'Самостоятельная',
};

// Определяем числитель ('ch') или знаменатель ('zn') для выбранной даты
function getWeekType(date: Date): Exclude<WeekType, 'all'> {
    const year = date.getFullYear();
    const isSpringSemester = date.getMonth() >= 1 && date.getMonth() <= 6;
    const semesterStart = isSpringSemester
        ? new Date(year, 1, 9) // 9 февраля
        : new Date(year, 8, 1); // 1 сентября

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

// Форматируем Date в строку "YYYY-MM-DD" для <input type="date"> с учётом локального часового пояса
function formatDateForInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function RightBlock({ selectedDate }: RightBlockProps) {
    const [schedule, setSchedule] = useState<GroupScheduleData | null>(null);
    const { openPopup } = usePopup();
    const { groups, addTask } = useTasks();
    const { user, isAuthLoading } = useAuth();
    const [isLoading, setIsLoading] = useState(false);  
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isAuthLoading) return;
        if (!user?.bmstuGroupId) {
            setSchedule(null);
            return;
        } 

        let isCancelled = false;
        setIsLoading(true);
        setError(null);

        fetchShedule(user.bmstuGroupId)
            .then((data) => {
            if (!isCancelled) setSchedule(data);
            })
            .catch((err) => {
            if (!isCancelled) setError('Не удалось загрузить расписание');
            })
            .finally(() => {
            if (!isCancelled) setIsLoading(false);
        });
    }, [user?.bmstuGroupId, isAuthLoading]);

    if (isAuthLoading || isLoading) {
        return <div className="RightBlock">Загрузка расписания...</div>;
    }

    if (!selectedDate) {
        return (
            <div className="RightBlock">
                <h2>Выберите дату в календаре</h2>
            </div>
        );
    }

    if (error) {
        return <div className="RightBlock">{error}</div>;
    }

    if (!schedule) {
        return <div className="RightBlock">Нет расписания</div>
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

    // Обработчик нажатия на "+" в карточке занятия
    const handleAddLessonTask = (item: ScheduleItem) => {
        const myTasksGroup = groups.find(
            (g) => g.title.trim().toLowerCase() === 'мои задачи'
        );

        // Приводим startTime к формату "HH:MM" (на случай если API вернёт "8:30" без ведущего нуля)
        const normalizedTime = item.startTime
            ? item.startTime
                  .split(':')
                  .slice(0, 2)
                  .map((part) => part.padStart(2, '0'))
                  .join(':')
            : '';

        openPopup(
            <NewTaskForm
                groups={groups}
                onAdd={addTask}
                initialValues={{
                    title: item.discipline.fullName,
                    description: '',
                    groupId: myTasksGroup ? myTasksGroup.id : groups[0]?.id,
                    date: formatDateForInput(selectedDate),
                    time: normalizedTime,
                }}
            />
        );
    };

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
                            onAddTask={() => handleAddLessonTask(item)}
                        />
                    );
                })
            )}
        </div>
    );
}

export default RightBlock;
