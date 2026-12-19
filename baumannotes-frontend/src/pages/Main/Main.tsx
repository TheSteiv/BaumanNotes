import LeftBlock from "../../components/LeftBlock/LeftBlock";
import MiddleBlock from "../../components/MiddleBlock/MiddleBlock";
import RightBlock from "../../components/RightBlock/RightBlock";
import './Main.css';
import { useState } from "react";
import { useTasks } from '../../providers/TasksProvider/TasksProvider';

function Main() {
    const { groups, addGroup, toggleGroup, toggleAllGroups } = useTasks();

    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

    return (
        <div className="Main">
            <LeftBlock 
                groups={groups} 
                onAddGroup={addGroup} 
                onToggleGroup={toggleGroup} 
                onToggleAll={toggleAllGroups}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
            />
            <MiddleBlock />
            <RightBlock selectedDate={selectedDate} />
        </div>
    );
}

export default Main;
