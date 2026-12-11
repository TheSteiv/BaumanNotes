import { useState } from "react";
import "./NewGroupForm.css"
import { usePopup } from '@/providers/PopupProvider/PopupContext';

type Group = {
  id: number;
  title: string;
  selected: boolean;
};

type NewGroupFormProps = {
  onAdd: (newGroup: Group) => void;
};

export function NewGroupForm({ onAdd }: NewGroupFormProps){
    const { openPopup, closePopup } = usePopup();
    

    function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    closePopup();
    
    const elements = e.currentTarget.elements;


    const data = {
        name: (elements.namedItem('name') as HTMLInputElement).value.trim(),
    };

    if (data.name){
        onAdd({
        id: Date.now(),
        title: data.name.trim(),
        selected: false,
        });
    }
    
    console.log(data);
    }

    return(
        <form onSubmit={handleSubmit}>
            <h2>Новая группа</h2>
            <input id="newGroupName" 
                type="text" name="name" 
                placeholder="Введите название" 
                className="nameInput"/>
            <br />
            <input type='submit' value="Cоздать" className="submitButton"/>
        </form>
    )
}