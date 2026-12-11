import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../AuthProvider/AuthProvider';
import { type Group } from '../../components/LeftBlock/Groups/Groups';

export type Task = {
  id: number;
  title: string;
  completed: boolean;
  year: number;
  month: number;
  day: number;
  time: number;
  group: number;
};

type TasksContextType = {
  groups: Group[];
  tasks: Task[];
  filteredTasks: Task[];
  addGroup: (newGroup: Group) => Promise<void>;
  toggleGroup: (id: number) => void;
  toggleAllGroups: () => void;
  addTask: (newTask: Task) => Promise<void>;
  deleteTask: (deletedTask: Task) => Promise<void>;
  changeCompletedTask: (id: number, completed: boolean) => Promise<void>;
};

const TasksContext = createContext<TasksContextType | null>(null);

const sortTasks = (tasks: Task[]) => {
  return [...tasks].sort(
    (a, b) =>
      a.year - b.year ||
      a.month - b.month ||
      a.day - b.day ||
      a.time - b.time
  );
};

export function TasksProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();

  const [groups, setGroups] = useState<Group[]>([
    { id: 1, title: 'Мои задачи', selected: true },
  ]);
  const [tasks, setTasks] = useState<Task[]>([]);

  // Загружаем группы и задачи при входе пользователя
  useEffect(() => {
    if (!user) {
      // Если пользователь вышел или не авторизован — читаем из localStorage
      const savedGroups = localStorage.getItem('groups');
      const savedTasks = localStorage.getItem('tasks');
      setGroups(savedGroups ? JSON.parse(savedGroups) : [{ id: 1, title: 'Мои задачи', selected: true }]);
      setTasks(savedTasks ? JSON.parse(savedTasks) : []);
      return;
    }

    Promise.all([api.getGroups(), api.getTasks()])
      .then(([serverGroups, serverTasks]) => {
        setGroups(
          serverGroups.map((g) => ({
            id: g.id,
            title: g.name,
            selected: true,
          }))
        );

        setTasks(
          sortTasks(
            serverTasks.map((t) => ({
              id: t.id,
              title: t.title,
              completed: t.isCompleted,
              year: t.year ?? 0,
              month: t.month ?? 0,
              day: t.day ?? 0,
              time: t.time ? Number(t.time) : 0,
              group: t.groupId,
            }))
          )
        );
      })
      .catch((err) => console.error('Ошибка загрузки данных:', err));
  }, [user]);

  const addGroup = async (newGroup: Group) => {
    if (!user) {
      setGroups((prev) => [...prev, newGroup]);
      return;
    }

    const created = await api.createGroup(newGroup.title);
    setGroups((prev) => [
      ...prev,
      { id: created.id, title: created.name, selected: true },
    ]);
  };

  const toggleGroup = (id: number) => {
    setGroups((prev) =>
      prev.map((group) =>
        group.id === id ? { ...group, selected: !group.selected } : group
      )
    );
  };

  const allSelected = groups.length > 0 && groups.every((g) => g.selected);

  const toggleAllGroups = () => {
    const nextValue = !allSelected;
    setGroups((prev) => prev.map((group) => ({ ...group, selected: nextValue })));
  };

  const addTask = async (newTask: Task) => {
    if (!user) {
      setTasks((prev) => sortTasks([...prev, newTask]));
      return;
    }

    const created = await api.createTask({
      title: newTask.title,
      groupId: newTask.group,
      year: newTask.year || null,
      month: newTask.month || null,
      day: newTask.day || null,
      time: newTask.time ? String(newTask.time) : null,
    });

    const formattedTask: Task = {
      id: created.id,
      title: created.title,
      completed: created.isCompleted,
      year: created.year ?? 0,
      month: created.month ?? 0,
      day: created.day ?? 0,
      time: created.time ? Number(created.time) : 0,
      group: created.groupId,
    };

    setTasks((prev) => sortTasks([...prev, formattedTask]));
  };

  const deleteTask = async (deletedTask: Task) => {
    if (user) {
      await api.deleteTask(deletedTask.id);
    }
    setTasks((prev) => prev.filter((task) => task.id !== deletedTask.id));
  };

  const changeCompletedTask = async (id: number, completed: boolean) => {
    const nextCompleted = !completed;

    if (user) {
      await api.updateTask(id, { isCompleted: nextCompleted });
    }

    setTasks((prev) =>
      sortTasks(
        prev.map((task) =>
          task.id === id ? { ...task, completed: nextCompleted } : task
        )
      )
    );
  };

  const selectedGroupIds = groups
    .filter((group) => group.selected)
    .map((group) => group.id);

  const filteredTasks = tasks.filter((task) =>
    selectedGroupIds.includes(task.group)
  );

  return (
    <TasksContext.Provider
      value={{
        groups,
        tasks,
        filteredTasks,
        addGroup,
        toggleGroup,
        toggleAllGroups,
        addTask,
        deleteTask,
        changeCompletedTask,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TasksContext);
  if (!context) {
    throw new Error('useTasks должен использоваться внутри TasksProvider');
  }
  return context;
}
