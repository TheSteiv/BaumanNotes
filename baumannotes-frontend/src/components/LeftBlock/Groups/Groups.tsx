import { useState } from "react";
import { GroupList } from "./GroupList/GroupList";
import { NewGroupForm } from "./NewGroupForm/NewGroupForm";
import { AddToGroupForm } from "./AddToGroupForm/AddToGroupForm";
import { usePopup } from '@/providers/PopupProvider/PopupContext';
import { Button } from "@/components/ui/button"
import "./Groups.css"



export type GroupMemberInfo = {
  userId: number;
  login: string;
  canEdit: boolean;
  isOwner: boolean;
};

export type Group = {
  id: number;
  title: string;
  selected: boolean;
  inviteCode?: string;
  isDefault?: boolean;
  isOwner?: boolean;
  canEdit?: boolean;
  members?: GroupMemberInfo[];
};


type GroupsProps = {
  groups: Group[];
  onAddGroup: (newGroup: Group) => void;
  onToggleGroup: (id: number) => void;
  onToggleAll: (nextValue: boolean) => void;
};

export function Groups({ groups, onAddGroup, onToggleGroup, onToggleAll }: GroupsProps){
    const { openPopup, closePopup } = usePopup();

    const allSelected = groups.length > 0 && groups.every((g) => g.selected);

    return (
        <div className="groups_block">
          <div className="newaddGroup">
            <Button onClick={() => openPopup(<NewGroupForm onAdd={onAddGroup}/>)} 
                    className='createGroupButton'>
              Создать
            </Button>
            <Button onClick={() => openPopup(<AddToGroupForm/>)} 
                    className='addtoGroupButton'>
              Вступить
            </Button>
          </div>
          <div>
            <div className="selectAllDiv">
                <Button
                size="icon"
                className="size-5 rounded-md border border-zinc-700 bg-zinc-800 text-zinc-200 transition-colors hover:border-zinc-600 hover:bg-zinc-700 hover:text-white group-data-[completed=true]/item:bg-zinc-800/50 group-data-[completed=true]/item:text-zinc-400"
                onClick={() => onToggleAll(!allSelected)}>
                    {allSelected ? "✓" : ""}
                </Button>
                <span>Выбрать все</span>
            </div>
            <GroupList groups={groups} onToggle={onToggleGroup}/>
          </div>
        </div>
    )
}