import { createContext, useContext, useState, useCallback } from "react";
import api from "../utils/api";
import toast from "react-hot-toast";

const TaskContext = createContext(null);

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ status: "", priority: "", search: "" });

  // Fetch all tasks (with optional filters)
  const fetchTasks = useCallback(async (customFilters = null) => {
    setLoading(true);
    try {
      const f = customFilters || filters;
      const params = new URLSearchParams();
      if (f.status) params.append("status", f.status);
      if (f.priority) params.append("priority", f.priority);
      if (f.search) params.append("search", f.search);

      const { data } = await api.get(`/tasks?${params.toString()}`);
      setTasks(data.tasks);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Create a task
  const createTask = useCallback(async (taskData) => {
    const { data } = await api.post("/tasks", taskData);
    setTasks((prev) => [data.task, ...prev]);
    toast.success("Task created!");
    return data.task;
  }, []);

  // Update a task
  const updateTask = useCallback(async (id, taskData) => {
    const { data } = await api.put(`/tasks/${id}`, taskData);
    setTasks((prev) => prev.map((t) => (t.id === id ? data.task : t)));
    toast.success("Task updated!");
    return data.task;
  }, []);

  // Toggle complete/incomplete
  const toggleTask = useCallback(async (id) => {
    const { data } = await api.patch(`/tasks/${id}/toggle`);
    setTasks((prev) => prev.map((t) => (t.id === id ? data.task : t)));
  }, []);

  // Delete a task
  const deleteTask = useCallback(async (id) => {
    await api.delete(`/tasks/${id}`);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    toast.success("Task deleted");
  }, []);

  return (
    <TaskContext.Provider value={{ tasks, loading, filters, setFilters, fetchTasks, createTask, updateTask, toggleTask, deleteTask }}>
      {children}
    </TaskContext.Provider>
  );
};

export const useTasks = () => {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error("useTasks must be used within TaskProvider");
  return ctx;
};
