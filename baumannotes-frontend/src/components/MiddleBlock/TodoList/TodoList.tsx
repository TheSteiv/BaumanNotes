import TodoItem from "../TodoItem/TodoItem"
import "./TodoList.css"
import {type Task } from "../MiddleBlock"
import { Button } from "@/components/ui/button"
import { usePopup } from '@/providers/PopupProvider/PopupContext';
import { type Group } from '../../../components/LeftBlock/Groups/Groups';
import { NewTaskForm } from "../NewTaskForm/NewTaskForm";



type TodoListProps = {
  tasks: Task[]
  changeCompletedTask: (id: number, completed: boolean) => void
  groups: Group[]
  onAddTask: (newTask: Task) => void
  onDeleteTask: (deletedTask: Task) => void
}

function TodoList({ tasks, changeCompletedTask, groups, onAddTask, onDeleteTask}: TodoListProps) {
  const { openPopup } = usePopup();

  return (
    <div className="flex flex-col gap-3">
      <div className="middleHead">
        <h2 className="text-lg font-semibold text-zinc-100">Список задач</h2>
        <Button 
        onClick={() => openPopup(<NewTaskForm groups={groups} onAdd={onAddTask}/>)}
        className="newTaskButton">Добавить задачу</Button>
      </div>
      {(tasks.length === 0) ? 
        (<div className="text-zinc-400">Задач в выбранных группах нету</div>) :
      (
      <ul className="flex flex-col gap-2">
        {tasks.map((task, index) => {
          const prevTask = tasks[index - 1]

          const isNewDate =
            !prevTask ||
            prevTask.year !== task.year ||
            prevTask.month !== task.month ||
            prevTask.day !== task.day

          const formattedDate = 
            `${String(task.day).padStart(2, "0")}.${String(task.month).padStart(2, "0")}.${task.year}`
          
          const hasDate =
            task.year !== null &&
            task.month !== null &&
            task.day !== null;

          return (
            <li key={task.id}>
              {hasDate && isNewDate && (
                <h3 className="mt-2 mb-1 text-sm font-medium text-zinc-400">
                  {formattedDate}
                </h3>
              )}
              <TodoItem
                task={task}
                changeCompletedTask={changeCompletedTask}
                onDeleteTask={onDeleteTask}
              />
            </li>
          )
        })}
      </ul>
      )}
    </div>
  )
}

export default TodoList
