import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const fetchTasks = async () => {
    try {
      const { data } = await api.get("/tasks");
      setTasks(data.data);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
      } else {
        setError("Failed to load tasks");
      }
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const payload = { title, description };
      if (dueDate) payload.dueDate = dueDate;
      const { data } = await api.post("/tasks", payload);
      setTasks([data.data, ...tasks]);
      setTitle("");
      setDescription("");
      setDueDate("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add task");
    }
  };

  const toggleComplete = async (task) => {
    try {
      const { data } = await api.patch(`/tasks/${task._id}`, {
        isCompleted: !task.isCompleted,
      });
      setTasks(tasks.map((t) => (t._id === task._id ? data.data : t)));
    } catch {
      setError("Failed to update task");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter((t) => t._id !== id));
    } catch {
      setError("Failed to delete task");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="container">
      <header>
        <h1>My Tasks</h1>
        <div>
          <span>{user?.name}</span>
          <button onClick={logout} className="secondary">
            Log out
          </button>
        </div>
      </header>

      {error && <p className="error">{error}</p>}

      <form onSubmit={handleAdd} className="task-form">
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <button type="submit">Add Task</button>
      </form>

      <ul className="task-list">
        {tasks.length === 0 ? (
          <p className="empty">No tasks yet. Add one above!</p>
        ) : (
          tasks.map((task) => (
            <li key={task._id} className={task.isCompleted ? "done" : ""}>
              <div onClick={() => toggleComplete(task)} className="task-info">
                <strong>{task.title}</strong>
                {task.description && <span>{task.description}</span>}
                {task.dueDate && (
                  <small>Due: {task.dueDate.slice(0, 10)}</small>
                )}
              </div>
              <button
                onClick={() => handleDelete(task._id)}
                className="danger"
              >
                Delete
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
