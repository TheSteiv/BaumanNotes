import './RightBlock.css'
import DayScheduleList from './DayScheduleList/DayScheduleList';
function RightBlock() {
    return (
        <>
            <div className="RightBlock">
                <h2>Четверг</h2>
                <DayScheduleList
                    startTime="12:00"
                    endTime="12:30"
                    room="666х"
                    type="Лекция"
                    teacher="Афанаша"
                    subject="Теоретическая информатика"
                />
            </div>
        </>
    );
}

export default RightBlock