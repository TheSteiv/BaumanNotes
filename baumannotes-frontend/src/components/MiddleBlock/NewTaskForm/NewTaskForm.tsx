import "./NewTaskForm.css";
import { usePopup } from '@/providers/PopupProvider/PopupContext';
import { type Group } from '@/components/LeftBlock/Groups/Groups';
import { type Task } from "../MiddleBlock";

type NewTaskFormProps = {
  groups: Group[];
  onAdd: (newTask: Task) => void;
  initialValues?: {
    title?: string;
    description?: string;
    groupId?: number;
    date?: string;
    time?: string;
  };
};

export function NewTaskForm({ groups, onAdd, initialValues }: NewTaskFormProps) {
    const { closePopup } = usePopup();

    function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        
        const elements = e.currentTarget.elements;
        const title = (elements.namedItem('title') as HTMLInputElement).value.trim();
        
        if (!title) return;

        const description = (elements.namedItem('description') as HTMLTextAreaElement).value.trim();
        const group = Number((elements.namedItem('group') as HTMLSelectElement).value);

        const dateValue = (elements.namedItem('date') as HTMLInputElement).value;
        const timeValue = (elements.namedItem('time') as HTMLInputElement).value;

        const [year, month, day] = dateValue
            ? dateValue.split('-').map(Number)
            : [null, null, null];

        const [hours, minutes] = timeValue
            ? timeValue.split(':').map(Number)
            : [-1, 0];
        const time = hours >= 0 ? hours * 60 + minutes : -1;

        const newTask: Task = {
            id: Date.now(),
            title,
            description,
            completed: false,
            year,
            month,
            day,
            time,
            group,
        };

        onAdd(newTask);
        closePopup();
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Новая задача</h2>

            <input
                id="newGroupName"
                type="text"
                name="title"
                placeholder="Введите название"
                defaultValue={initialValues?.title ?? ""}
                className="nameInput"
                required
            />

            <textarea
                name="description"
                placeholder="Введите описание (необязательно)"
                defaultValue={initialValues?.description ?? ""}
                className="nameInput descriptionInput"
                rows={3}
            />

            <label htmlFor="group-select">Выберите группу:</label>
            <select
                id="group-select"
                className="group-select"
                name="group"
                defaultValue={initialValues?.groupId ?? groups[0]?.id}
            >
                {groups.map((group) => (
                    <option key={group.id} value={group.id}>
                        {group.title}
                    </option>
                ))}
            </select>

            <label htmlFor="dateInp">Выберите дату и время:</label>
            <div className="date-time-row">
                <input
                    id="dateInp"
                    type="date"
                    name="date"
                    defaultValue={initialValues?.date ?? ""}
                    className="date-time-input"
                />
                <input
                    type="time"
                    name="time"
                    defaultValue={initialValues?.time ?? ""}
                    className="date-time-input"
                />
            </div>

            <input type="submit" value="Создать" className="submitButton" />
        </form>
    );
}
