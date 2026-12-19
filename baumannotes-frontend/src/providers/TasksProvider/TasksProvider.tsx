import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../AuthProvider/AuthProvider';
import { type Group } from '../../components/LeftBlock/Groups/Groups';

export type Task = {
  id: number;
  title: string;
  description?: string;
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
  joinGroup: (code: string) => Promise<void>;
  toggleGroup: (id: number) => void;
  toggleAllGroups: () => void;
  addTask: (newTask: Task) => Promise<void>;
  deleteTask: (deletedTask: Task) => Promise<void>;
  changeCompletedTask: (id: number, completed: boolean) => Promise<void>;
  toggleMemberAdmin: (groupId: number, targetUserId: number, currentCanEdit: boolean) => Promise<void>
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
  const { user, isAuthLoading } = useAuth();

  const [groups, setGroups] = useState<Group[]>(() => {
    const savedGroups = localStorage.getItem('groups');
    return savedGroups
      ? JSON.parse(savedGroups)
      : [{ id: 1, title: 'Мои задачи', selected: true }];
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const savedTasks = localStorage.getItem('tasks');
    return savedTasks ? JSON.parse(savedTasks) : [];
  });


  useEffect(() => {
    if (isAuthLoading){return};
    

    Promise.all([api.getGroups(), api.getTasks()])
      .then(([serverGroups, serverTasks]) => {
        setGroups(
          serverGroups.map((g) => ({
            id: g.id,
            title: g.name,
            selected: true,
            isDefault: g.isDefault, // <-- и сюда
            inviteCode: g.inviteCode,
            isOwner: g.isOwner,
            canEdit: g.canEdit,
            members: g.members,
          }))
        );


        setTasks(
          sortTasks(
            serverTasks.map((t) => ({
              id: t.id,
              title: t.title,
              description: (t as { description?: string }).description ?? '',
              completed: t.isCompleted,
              year: t.year ?? 0,
              month: t.month ?? 0,
              day: t.day ?? 0,
              time: t.time !== null && t.time !== undefined ? Number(t.time) : -1,
              group: t.groupId,
            }))
          )
        );
      })
      .catch((err) => console.error('Ошибка загрузки данных:', err));
  }, [user, isAuthLoading]);


  const addGroup = async (newGroup: Group) => {

    if (!user) {
    alert('Войдите в аккаунт, чтобы создавать группы!');
    return;
  }

  const created = await api.createGroup(newGroup.title);
  setGroups((prev) => [
    ...prev,
    {
      id: created.id,
      title: created.name,
      selected: true,
      inviteCode: created.inviteCode,
      isOwner: created.isOwner,
      canEdit: created.canEdit,
      members: created.members,
    },
  ]);
  console.log(    {
      id: created.id,
      title: created.name,
      selected: true,
      inviteCode: created.inviteCode,
      isOwner: created.isOwner,
      canEdit: created.canEdit,
      members: created.members,
    });
};


  const joinGroup = async (code: string) => {
    if (!user) {
      alert('Войдите в аккаунт!');
      return;
    }

    const joined = await api.joinGroup(code);
    setGroups((prev) => {
      const exists = prev.some((g) => g.id === joined.id);
      if (exists) return prev;

      return [
        ...prev,
        {
          id: joined.id,
          title: joined.name,
          selected: true,
          inviteCode: joined.inviteCode,
          isOwner: joined.isOwner,
          canEdit: joined.canEdit,
          members: joined.members,
        },
      ];
    });

    // Сразу подгружаем задачи из новой общей группы
    const serverTasks = await api.getTasks();
    setTasks(
      sortTasks(
        serverTasks.map((t) => ({
          id: t.id,
          title: t.title,
          description: (t as { description?: string }).description ?? '',
          completed: t.isCompleted,
          year: t.year ?? 0,
          month: t.month ?? 0,
          day: t.day ?? 0,
          time: t.time ? Number(t.time) : 0,
          group: t.groupId,
        }))
      )
    );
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
      alert('Войдите в аккаунт, чтобы сохранять задачи!');
      return;
    }

    const created = await api.createTask({
      title: newTask.title,
      description: newTask.description,
      groupId: newTask.group,
      year: newTask.year || null,
      month: newTask.month || null,
      day: newTask.day || null,
      time: newTask.time >= 0 ? String(newTask.time) : null,
    });



    const formattedTask: Task = {
      id: created.id,
      title: created.title,
      description: newTask.description ?? '',
      completed: created.isCompleted,
      year: created.year ?? 0,
      month: created.month ?? 0,
      day: created.day ?? 0,
      time: created.time !== null && created.time !== undefined ? Number(created.time) : -1,
      group: created.groupId,
    };

    setTasks((prev) => sortTasks([...prev, formattedTask]));
  };

  const deleteTask = async (deletedTask: Task) => {
    if (!user) {
      alert('Войдите в аккаунт, чтобы сохранять задачи!');
      return;
    }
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

  const toggleMemberAdmin = async (groupId: number, targetUserId: number, currentCanEdit: boolean) => {
  const nextCanEdit = !currentCanEdit;
  await api.setMemberAdmin(groupId, targetUserId, nextCanEdit);

  setGroups((prev) =>
    prev.map((group) => {
      if (group.id !== groupId) return group;
      return {
        ...group,
        members: group.members?.map((m) =>
          m.userId === targetUserId ? { ...m, canEdit: nextCanEdit } : m
        ),
      };
    })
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
        joinGroup,
        toggleGroup,
        toggleAllGroups,
        addTask,
        deleteTask,
        changeCompletedTask,
        toggleMemberAdmin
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
