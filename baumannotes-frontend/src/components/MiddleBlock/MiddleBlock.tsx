import './MiddleBlock.css'
import TodoList from './TodoList/TodoList';
import { useTasks } from '../../providers/TasksProvider/TasksProvider';

export { type Task } from '../../providers/TasksProvider/TasksProvider';

function MiddleBlock() {
    const { filteredTasks, groups, changeCompletedTask, addTask, deleteTask } = useTasks(); 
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
