import { useState, useEffect } from 'react';
import './MiddleBlock.css'
import TodoList from './TodoList/TodoList';
import { type Group } from '../../components/LeftBlock/Groups/Groups';


export type Task = {
    id: number,
    title: string,
    completed: boolean,
    year: number,
    month: number,
    day: number,
    time: number,
    group: number,
}

const defaultTasks: Task[] = [
    { id: 1, title: "Задача 1", completed: false, year: 2026, month: 6, day: 14, time: 14, group: 1 },
    { id: 2, title: "Задача 2", completed: false, year: 2026, month: 11, day: 26, time: 16, group: 1 },
    { id: 3, title: "Задача 3", completed: false, year: 2026, month: 11, day: 26, time: 14, group: 1 },
]

type MiddleBlockProps = {
  groups: Group[];
};

function MiddleBlock({ groups }: MiddleBlockProps) {
    
    const sortTasks = (tasks: Task[]) => {
        return tasks.toSorted((a, b) =>
        (a.year - b.year) ||
        (a.month - b.month) ||
        (a.day - b.day) ||
        (a.time - b.time)
        );
    }

    const [tasks, setTasks] = useState<Task[]>(() => {
        const savedTasks = localStorage.getItem('tasks');
        return savedTasks ? JSON.parse(savedTasks) : defaultTasks;
    });

    const addTask = (newTask: Task) => {
        setTasks((prev) => sortTasks([...prev, newTask]));
    };

    const deleteTask = (deletedTask: Task) => {
        setTasks((prev) => prev.filter((task) => task != deletedTask));
    };

    const changeCompletedTask = (id: number, completed: boolean) => {
        setTasks((tasks) =>
            sortTasks(
            tasks.map((task) => {
                if (task.id === id) {
                    return { ...task, completed: !completed }
                }   
                return task;
            }))
        )
    }

    const selectedGroupIds = groups
        .filter((group) => group.selected)
        .map((group) => group.id);

    const filteredTasks = tasks.filter((task) => 
        selectedGroupIds.includes(task.group)
    );    

    useEffect(() => {
        console.log("Сохраняем данные в хранилище:", tasks);
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }, [tasks]);

    return (
        <div className="MiddleBlock">
            <TodoList tasks={filteredTasks} 
            changeCompletedTask={changeCompletedTask} 
            groups={groups}
            onAddTask={addTask}
            onDeleteTask={deleteTask}
            />
        </div>
    );
}

export default MiddleBlock;
