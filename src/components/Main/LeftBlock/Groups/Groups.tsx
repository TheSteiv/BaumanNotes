import { useState } from "react";
import { GroupList } from "./GroupList/GroupList";
import { NewGroupForm } from "./NewGroupForm/NewGroupForm";
import { usePopup } from '@/components/PopupContext/PopupContext';
import { Button } from "@/components/ui/button"
import "./Groups.css"



type Group = {
  id: number;
  title: string;
  selected: boolean;
};


export function Groups(){
    const { openPopup, closePopup } = usePopup();

    const [groups, setGroups] = useState<Group[]>([
    { id: 1, title: "Мои задачи", selected: false },
  ]);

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

  const toggleAll = () => {
    const nextValue = !allSelected;
    setGroups((prev) => prev.map((group) => ({ ...group, selected: nextValue })));
  };
    return (
        <div className="groups_block">
          <Button onClick={() => openPopup(<NewGroupForm onAdd={addGroup}/>)} className='newGroupButton'>
            Добавить группу
          </Button>
          <div>
            <div className="selectAllDiv">
                <Button
                size="icon"
                className="size-5 rounded-md border border-zinc-700 bg-zinc-800 text-zinc-200 transition-colors hover:border-zinc-600 hover:bg-zinc-700 hover:text-white group-data-[completed=true]/item:bg-zinc-800/50 group-data-[completed=true]/item:text-zinc-400"
                onClick={() => toggleAll()}>
                    {allSelected ? "✓" : ""}
                </Button>
                <span>Выбрать все</span>
            </div>
            <GroupList groups={groups} onToggle={toggleGroup}/>
          </div>
        </div>
    )
}