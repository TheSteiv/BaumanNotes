const API_URL = import.meta.env.DEV ? 'http://localhost:5000/api' : '/api';

export type ApiGroupMember = {
  userId: number;
  login: string;
  canEdit: boolean;
  isOwner: boolean;
};

export type ApiGroup = {
  id: number;
  name: string;
  isDefault: boolean;
  inviteCode: string;
  ownerId: number;
  isOwner: boolean;
  canEdit: boolean;
  members: ApiGroupMember[];
};


async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    if (res.status === 401) {
      localStorage.removeItem('token');
    }
    throw new Error(data.message || 'Ошибка запроса');
  }

  return data;
}

export const api = {
  register: (login: string, password: string, bmstuGroupId?: string) =>
    request<{ token: string; user: { id: number; login: string; bmstuGroupId?: string | null } }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ login, password, bmstuGroupId }),
    }),

  login: (login: string, password: string) =>
    request<{ token: string; user: { id: number; login: string; bmstuGroupId?: string | null } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ login, password }),
    }),

  getMe: () =>
    request<{ user: { id: number; login: string; bmstuGroupId?: string | null } }>('/auth/me'),

    getGroups: () => request<ApiGroup[]>('/groups'),

  createGroup: (name: string) =>
    request<ApiGroup>('/groups', {
      method: 'POST',
      body: JSON.stringify({ name }),
    }),

  joinGroup: (code: string) =>
    request<ApiGroup>('/groups/join', {
      method: 'POST',
      body: JSON.stringify({ code }),
    }),

  setMemberAdmin: (groupId: number, targetUserId: number, canEdit: boolean) =>
    request<{ groupId: number; userId: number; canEdit: boolean }>(
      `/groups/${groupId}/members/${targetUserId}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ canEdit }),
      }
    ),

  deleteGroup: (id: number) =>
    request<{ id: number }>(`/groups/${id}`, { method: 'DELETE' }),

  
  getTasks: () =>
    request<Array<{
      id: number;
      title: string;
      isCompleted: boolean;
      year: number | null;
      month: number | null;
      day: number | null;
      time: string | null;
      groupId: number;
    }>>('/tasks'),

  createTask: (task: {
    title: string;
    groupId: number;
    year?: number | null;
    month?: number | null;
    day?: number | null;
    time?: string | null;
  }) =>
    request<{
      id: number;
      title: string;
      isCompleted: boolean;
      year: number | null;
      month: number | null;
      day: number | null;
      time: string | null;
      groupId: number;
    }>('/tasks', { method: 'POST', body: JSON.stringify(task) }),

  updateTask: (id: number, updates: Partial<{ title: string; isCompleted: boolean }>) =>
    request<{
      id: number;
      title: string;
      isCompleted: boolean;
      year: number | null;
      month: number | null;
      day: number | null;
      time: string | null;
      groupId: number;
    }>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(updates) }),

  deleteTask: (id: number) =>
    request<{ id: number }>(`/tasks/${id}`, { method: 'DELETE' }),
};
