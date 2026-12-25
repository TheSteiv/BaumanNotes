import "./AddToGroupForm.css"
import { useTasks } from "@/providers/TasksProvider/TasksProvider"; 
import { usePopup } from '@/providers/PopupProvider/PopupContext';


export function AddToGroupForm(){
    const { closePopup } = usePopup();
    const { joinGroup } = useTasks();
    

    function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    closePopup();
    
    const elements = e.currentTarget.elements;


    const data = {
        invite_code: (elements.namedItem('invite_code') as HTMLInputElement).value.trim(),
    };

    joinGroup(data.invite_code);

    console.log(data);


    }

    return(
        <form onSubmit={handleSubmit}>
            <h2>Код для присоединения</h2>
            <input id="newGroupName" 
                type="text" name="invite_code" 
                placeholder="Введите код" 
                className="nameInput"/>
            <br />
            <input type='submit' value="Вступить" className="submitButton"/>
        </form>
    )
} 