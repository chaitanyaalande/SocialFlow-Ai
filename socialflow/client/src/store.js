import { create } from 'zustand';
import { authService, workspaceService, contentService, scheduleService } from './api';

// ── Auth Store ─────────────────────────────────────────────────────────────────
export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('sf_token'),
  loading: true,
  error: null,

  init: async () => {
    const token = localStorage.getItem('sf_token');
    if (!token) { set({ loading: false }); return; }
    try {
      const { data } = await authService.getMe();
      set({ user: data.user, token, loading: false });
    } catch {
      localStorage.removeItem('sf_token');
      set({ user: null, token: null, loading: false });
    }
  },

  login: async (email, password) => {
    set({ error: null });
    const { data } = await authService.login({ email, password });
    localStorage.setItem('sf_token', data.token);
    set({ user: data.user, token: data.token });
    return data;
  },

  signup: async (name, email, password) => {
    set({ error: null });
    const { data } = await authService.signup({ name, email, password });
    localStorage.setItem('sf_token', data.token);
    set({ user: data.user, token: data.token });
    return data;
  },

  logout: () => {
    localStorage.removeItem('sf_token');
    set({ user: null, token: null });
  },

  updateProfile: async (profileData) => {
    const { data } = await authService.updateProfile(profileData);
    set({ user: data.user });
    return data;
  },

  setUser: (user) => set({ user }),
}));

// ── Workspace Store ────────────────────────────────────────────────────────────
export const useWorkspaceStore = create((set, get) => ({
  workspaces: [],
  loading: false,

  fetch: async () => {
    set({ loading: true });
    try {
      const { data } = await workspaceService.getAll();
      set({ workspaces: data.workspaces, loading: false });
    } catch { set({ loading: false }); }
  },

  create: async (wsData) => {
    const { data } = await workspaceService.create(wsData);
    set(state => ({ workspaces: [data.workspace, ...state.workspaces] }));
    return data.workspace;
  },

  update: async (id, wsData) => {
    const { data } = await workspaceService.update(id, wsData);
    set(state => ({ workspaces: state.workspaces.map(w => w._id === id ? data.workspace : w) }));
    return data.workspace;
  },

  delete: async (id) => {
    await workspaceService.delete(id);
    set(state => ({ workspaces: state.workspaces.filter(w => w._id !== id) }));
  },
}));

// ── Content Store ──────────────────────────────────────────────────────────────
export const useContentStore = create((set, get) => ({
  content: [],
  stats: null,
  pagination: null,
  loading: false,

  fetch: async (params = {}) => {
    set({ loading: true });
    try {
      const { data } = await contentService.getAll(params);
      set({ content: data.content, pagination: data.pagination, loading: false });
    } catch { set({ loading: false }); }
  },

  fetchStats: async () => {
    try {
      const { data } = await contentService.getStats();
      set({ stats: data.stats });
    } catch {}
  },

  save: async (contentData) => {
    const { data } = await contentService.save(contentData);
    set(state => ({ content: [data.content, ...state.content] }));
    return data.content;
  },

  update: async (id, contentData) => {
    const { data } = await contentService.update(id, contentData);
    set(state => ({ content: state.content.map(c => c._id === id ? data.content : c) }));
    return data.content;
  },

  delete: async (id) => {
    await contentService.delete(id);
    set(state => ({ content: state.content.filter(c => c._id !== id) }));
  },
}));

// ── Schedule Store ─────────────────────────────────────────────────────────────
export const useScheduleStore = create((set, get) => ({
  scheduled: {}, // { day: [posts] }
  loading: false,

  fetch: async (params = {}) => {
    set({ loading: true });
    try {
      const { data } = await scheduleService.getAll(params);
      set({ scheduled: data.scheduled, loading: false });
    } catch { set({ loading: false }); }
  },

  add: async (postData) => {
    const { data } = await scheduleService.create(postData);
    const post = data.post;
    const day = new Date(post.scheduledDate).getDate();
    set(state => ({
      scheduled: {
        ...state.scheduled,
        [day]: [...(state.scheduled[day] || []), post],
      },
    }));
    return post;
  },

  remove: async (id, day) => {
    await scheduleService.delete(id);
    set(state => ({
      scheduled: {
        ...state.scheduled,
        [day]: (state.scheduled[day] || []).filter(p => p._id !== id),
      },
    }));
  },
}));
