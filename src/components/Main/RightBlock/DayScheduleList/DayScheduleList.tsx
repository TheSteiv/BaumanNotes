import LessonItem from "../LessonItem/LessonItem"

type DayScheduleListProps = {
    startTime: string
    endTime: string
    room: string
    type: string
    teacher: string
    subject: string
    onAddTask?: () => void
}

function DayScheduleList({
    startTime,
    endTime,
    room,
    type,
    teacher,
    subject,
    onAddTask
}: DayScheduleListProps) {
    return (
        <div>
            <ul>
                <LessonItem
                    startTime={startTime}
                    endTime={endTime}
                    room={room}
                    type={type}
                    teacher={teacher}
                    subject={subject}
                />
            </ul>
        </div>
    )
}

export default DayScheduleList