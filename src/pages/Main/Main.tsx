import LeftBlock from "../../components/LeftBlock/LeftBlock"
import MiddleBlock from "../../components/MiddleBlock/MiddleBlock"
import './Main.css'
import RightBlock from "../../components/RightBlock/RightBlock";
import { useEffect, useState } from "react";
import { type Group } from '../../components/LeftBlock/Groups/Groups';







function Main() {
    const [groups, setGroups] = useState<Group[]>(() => {
      const savedGroups = localStorage.getItem('groups');
      if(savedGroups){
        return JSON.parse(savedGroups)}
      else{
        return [{ id: 1, title: "Мои задачи", selected: true }]
      }
    });
    
      const addGroup = (newGroup: Group) => {
        setGroups((prev) => [...prev, newGroup]);
      };
    
      const toggleGroup = (id: number) => {
        setGroups((prev) =>
          prev.map((group) =>
            group.id === id ? { ...group, selected: !group.selected } : group
          )
        );
      };
    
      const allSelected = groups.length > 0 && groups.every((g) => g.selected);
    
      const toggleAllGroups = () => {
        const nextValue = !allSelected;
        setGroups((prev) => prev.map((group) => ({ ...group, selected: nextValue })));
      };

      useEffect(() => {
          localStorage.setItem('groups', JSON.stringify(groups));
      }, [groups]);
    return (
        <div className="Main">
            <LeftBlock 
                groups={groups} 
                onAddGroup={addGroup} 
                onToggleGroup={toggleGroup} 
                onToggleAll={toggleAllGroups} />
            <MiddleBlock groups={groups}/>
            <RightBlock />
        </div>
    );
}

export default Main