import { useState } from "react";
import "./NewTaskForm.css"
import { usePopup } from '@/providers/PopupProvider/PopupContext';
import { type Group } from '@/components/LeftBlock/Groups/Groups';
import {type Task } from "../MiddleBlock"

type NewTaskFormProps = {
  groups: Group[];
  onAdd:(newTask: Task) => void;
};

export function NewTaskForm({groups, onAdd}: NewTaskFormProps){
    const { openPopup, closePopup } = usePopup();
    

    function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        closePopup();
        
        const elements = e.currentTarget.elements;


        const dateValue = (elements.namedItem('date') as HTMLInputElement).value; // вернет "2026-11-28"
        const timeValue = (elements.namedItem('time') as HTMLInputElement).value;

        const [year, month, day] = dateValue.split('-').map(Number);
        const [time] = timeValue.split(':').map(Number);

        const newTask = {
            title: (elements.namedItem('title') as HTMLInputElement).value.trim(),
            group: Number((elements.namedItem('group') as HTMLInputElement).value.trim()),
            id: Date.now(), // Простой способ получить уникальный ID
            completed: false,
            year: year,
            month: month,
            day: day,
            time: time,
        };

        onAdd(newTask);
        console.log(newTask);
    }

    const editableGroups = groups.filter((g) => g.canEdit !== false);
    return(
        <form onSubmit={handleSubmit}>
            <h2>Новая задача</h2>
            <input id="newGroupName" 
                type="text" name="title" 
                placeholder="Введите название" 
                className="nameInput"/>
            <br />
            <label htmlFor="group-select">Выберите группу: </label>
            <select id="group-select" className="group-select" name="group">
                {editableGroups.map((group) => (
                <option key={group.id} value={group.id}>
                    {group.title}
                </option>
                ))}
            </select>
            <label htmlFor="dateInp">Выберите дату и время: </label>
            <div className="date-time-row">
                <input id="dateInp" type="date" name="date" className="date-time-input"/>
                <input type="time" name="time"className="date-time-input"/>
            </div>
            <input type='submit' value="Cоздать" className="submitButton"/>
        </form>
    )
}