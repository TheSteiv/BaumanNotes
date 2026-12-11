import LeftBlock from "../../components/LeftBlock/LeftBlock"
import MiddleBlock from "../../components/MiddleBlock/MiddleBlock"
import './Main.css'
import RightBlock from "../../components/RightBlock/RightBlock";
import { useEffect, useState } from "react";
import { type Group } from '../../components/LeftBlock/Groups/Groups';
import { useTasks } from '../../providers/TasksProvider/TasksProvider'



function Main() {
      const { groups, addGroup, toggleGroup, toggleAllGroups } = useTasks();

    return (
        <div className="Main">
            <LeftBlock 
                groups={groups} 
                onAddGroup={addGroup} 
                onToggleGroup={toggleGroup} 
                onToggleAll={toggleAllGroups} />
            <MiddleBlock/>
            <RightBlock />
        </div>
    );
}

export default Main