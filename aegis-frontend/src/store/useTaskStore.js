import { create } from 'zustand';
import axios from 'axios';

const API_BASE_URL = '/api/tasks';
const AUTH_URL = '/api/auth';

// Auto-inject token into all requests if it exists
axios.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('aegis_user'));
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// Helper to get initial state safely on page load
const getInitialUser = () => JSON.parse(localStorage.getItem('aegis_user')) || null;
const getInitialStreak = (user) => {
  if (!user) return 0;
  return parseInt(localStorage.getItem(`aegis_streak_${user._id}`) || '0', 10);
};

const initialUser = getInitialUser();

export const useTaskStore = create((set, get) => ({
  user: initialUser,
  authError: null,
  
  tasks: [],
  isLoading: false,
  error: null,
  isDecluttered: false,
  
  // Initialize streak based on the specific logged-in user
  tasksResolved: getInitialStreak(initialUser),

  microTaskMode: false,
  activeMicroSteps: [],
  currentMicroStepIndex: 0,
  parentTaskContext: null,

  // --- AUTHENTICATION ACTIONS ---
  registerUser: async (email, password) => {
    set({ isLoading: true, authError: null });
    try {
      const response = await axios.post(`${AUTH_URL}/register`, { email, password });
      localStorage.setItem('aegis_user', JSON.stringify(response.data));
      // Brand new user always starts with 0 streak
      set({ user: response.data, tasksResolved: 0, isLoading: false });
      return true;
    } catch (error) {
      set({ authError: error.response?.data?.message || 'Registration failed', isLoading: false });
      return false;
    }
  },

  loginUser: async (email, password) => {
    set({ isLoading: true, authError: null });
    try {
      const response = await axios.post(`${AUTH_URL}/login`, { email, password });
      const userData = response.data;
      localStorage.setItem('aegis_user', JSON.stringify(userData));
      
      // Fetch the specific user's streak from local storage
      const userStreak = parseInt(localStorage.getItem(`aegis_streak_${userData._id}`) || '0', 10);
      
      set({ user: userData, tasksResolved: userStreak, isLoading: false });
      return true;
    } catch (error) {
      set({ authError: error.response?.data?.message || 'Login failed', isLoading: false });
      return false;
    }
  },

  logoutUser: () => {
    localStorage.removeItem('aegis_user');
    // Clear user and streak on logout
    set({ user: null, tasks: [], tasksResolved: 0 }); 
  },

  // --- TASK ACTIONS ---
  getHighestUrgencyTask: () => {
    const { tasks } = get();
    if (tasks.length === 0) return null;
    return tasks[0]; 
  },

  getVisibleTasks: () => {
    const { tasks, isDecluttered } = get();
    if (isDecluttered) {
      return tasks.filter(task => task.metadata.lastUrgencyScore >= 1.5);
    }
    return tasks;
  },

  toggleDeclutter: () => set((state) => ({ isDecluttered: !state.isDecluttered })),

  incrementResolvedCount: () => set((state) => {
    if (!state.user) return state; // Safety check
    const newCount = state.tasksResolved + 1;
    // Save streak tied specifically to this user's ID
    localStorage.setItem(`aegis_streak_${state.user._id}`, newCount.toString());
    return { tasksResolved: newCount };
  }),

  enterMicroTaskTunnel: (parentTask, subTasks) => {
    set({
      microTaskMode: true,
      parentTaskContext: parentTask,
      activeMicroSteps: subTasks,
      currentMicroStepIndex: 0
    });
  },

  advanceMicroStep: () => {
    const { currentMicroStepIndex, activeMicroSteps } = get();
    if (currentMicroStepIndex < activeMicroSteps.length - 1) {
      set({ currentMicroStepIndex: currentMicroStepIndex + 1 });
      return false; 
    } else {
      set({ microTaskMode: false, activeMicroSteps: [], parentTaskContext: null, currentMicroStepIndex: 0 });
      return true; 
    }
  },

  exitMicroTaskTunnel: () => {
    set({ microTaskMode: false, activeMicroSteps: [], parentTaskContext: null, currentMicroStepIndex: 0 });
  },

  fetchTasks: async () => {
    if (!get().user) return; 
    set({ isLoading: true, error: null });
    try {
      const response = await axios.get(API_BASE_URL);
      set({ tasks: response.data, isLoading: false });
    } catch (error) {
      console.error('Error fetching tasks:', error);
      if (error.response?.status === 401) {
        get().logoutUser();
      } else {
        set({ error: 'Failed to synchronize with Aegis.', isLoading: false });
      }
    }
  },

  fetchTaskDetails: async (taskId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/${taskId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching details:', error);
      throw error;
    }
  },

  createNewTask: async (taskData) => {
    try {
      const createRes = await axios.post(API_BASE_URL, taskData);
      const newTaskId = createRes.data._id;
      await axios.post(`${API_BASE_URL}/process/${newTaskId}`);
      await get().fetchTasks();
      return true;
    } catch (error) {
      console.error('Error creating new task:', error);
      throw error;
    }
  },

  markTaskComplete: async (taskId) => {
    try {
      await axios.patch(`${API_BASE_URL}/${taskId}/complete`);
      await get().fetchTasks(); 
      return true;
    } catch (error) {
      console.error('Error completing task:', error);
      return false;
    }
  },

  syncEmailTasks: async (emailText) => {
    set({ isLoading: true });
    try {
      await axios.post(`${API_BASE_URL}/sync-mail`, { emailText });
      await get().fetchTasks();
    } catch (error) {
      console.error("Error syncing mail", error);
      set({ isLoading: false });
    }
  }
}));