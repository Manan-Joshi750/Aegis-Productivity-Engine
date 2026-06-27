import { create } from 'zustand';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api/tasks';

export const useTaskStore = create((set, get) => ({
  tasks: [],
  isLoading: false,
  error: null,
  isDecluttered: false,
  
  tasksResolved: parseInt(localStorage.getItem('aegis_streak') || '0', 10),

  microTaskMode: false,
  activeMicroSteps: [],
  currentMicroStepIndex: 0,
  parentTaskContext: null,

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
    const newCount = state.tasksResolved + 1;
    localStorage.setItem('aegis_streak', newCount.toString());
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
    set({ isLoading: true, error: null });
    try {
      const response = await axios.get(API_BASE_URL);
      set({ tasks: response.data, isLoading: false });
    } catch (error) {
      console.error('Error fetching tasks:', error);
      set({ error: 'Failed to synchronize with Aegis.', isLoading: false });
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

  // Completion Loop & Mail Sniper Actions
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

  // Accept dynamic payload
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