import { Button } from "@/components/ui/button";
import { useTasks } from "@/providers/TasksProvider/TasksProvider";

import "./TodoItem.css"
import {
    Item,
    ItemActions,
    ItemContent,
    ItemDescription,
    ItemTitle,
} from "@/components/ui/item"
import {type Task } from "../MiddleBlock"

type TodoItemProps = {
    task: Task
    changeCompletedTask: (id: number, completed: boolean) => void
    onDeleteTask: (deletedTask: Task) => void
};

function TodoItem({ task, changeCompletedTask, onDeleteTask}: TodoItemProps) {
    const { groups } = useTasks();
    const group = groups.find((g) => g.id === task.group);
    const canDelete = group?.canEdit !== false;

    return (
        <>
            <Item
                data-completed={task.completed}
                className=" item border border-zinc-700/80 bg-zinc-900 transition-colors hover:border-zinc-400 data-[completed=true]:opacity-60"
            >
                <ItemContent>
                    <ItemTitle className="text-base text-zinc-100 group-data-[completed=true]/item:text-zinc-400 group-data-[completed=true]/item:line-through">
                        {task.title}
                    </ItemTitle>

                    <ItemDescription className="text-zinc-400 group-data-[completed=true]/item:text-zinc-500">
                        id:{task.id}, {task.completed ? 'Выполнено' : 'В работе'}, year:{task.year}, month:{task.month}, day:{task.day}, time:{task.time}, group:{task.group}
                    </ItemDescription>
                </ItemContent>

                <ItemActions>
                    <Button
                        size="icon"
                        className="doneTaskButton size-8 rounded-md border border-zinc-700 bg-zinc-800 text-zinc-200 transition-colors hover:border-zinc-600 hover:bg-zinc-700 hover:text-white group-data-[completed=true]/item:bg-zinc-800/50 group-data-[completed=true]/item:text-zinc-400"
                        onClick={() => changeCompletedTask(task.id, task.completed)}
                    >
                        {task.completed ? "✓" : ""}
                    </Button>
                    {canDelete? (
                        <button 
                            type="button" 
                            className="deleteTaskButton" 
                            aria-label="Удалить задачу"
                            onClick={() => onDeleteTask(task)}
                            >
                            <svg 
                                width="25" 
                                height="25" 
                                viewBox="0 0 24 24" 
                                fill="none" 
                                stroke="currentColor" 
                                strokeWidth="2" 
                                strokeLinecap="round" 
                                strokeLinejoin="round"
                            >
                                <path d="M3 6h18" />
                                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                            </svg>
                        </button>
                    ) : ("")}
                    

                </ItemActions>
                
            </Item>
        </>
    );
}

export default TodoItem