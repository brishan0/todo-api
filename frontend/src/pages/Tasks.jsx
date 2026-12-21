import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editDueDate, setEditDueDate] = useState("");

  const navigate = useNavigate();
  const userName = localStorage.getItem("userName") || "User";

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/tasks");
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.tasks)
        ? data.tasks
        : Array.isArray(data?.data)
        ? data.data
        : [];
      setTasks(list);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");
    if (!title.trim()) return;
    try {
      const { data } = await api.post("/tasks", {
        title: title.trim(),
        description: description.trim(),
        dueDate: dueDate || undefined,
      });
      const newTask = data?.task || data?.data || data;
      setTasks((prev) => [newTask, ...(Array.isArray(prev) ? prev : [])]);
      setTitle("");
      setDescription("");
      setDueDate("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add task.");
    }
  };

  const handleToggle = async (task) => {
    setError("");
    try {
      const { data } = await api.patch(`/tasks/${task._id}`, {
        isCompleted: !task.isCompleted,
      });
      const updated = data?.task || data?.data || data;
      setTasks((prev) =>
        (Array.isArray(prev) ? prev : []).map((t) =>
          t._id === task._id ? updated : t
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update task.");
    }
  };

  const startEdit = (task) => {
    setEditingId(task._id);
    setEditTitle(task.title);
    setEditDescription(task.description || "");
    setEditDueDate(task.dueDate ? task.dueDate.slice(0, 10) : "");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditDescription("");
    setEditDueDate("");
  };

  const handleSaveEdit = async (taskId) => {
    setError("");
    if (!editTitle.trim()) {
      setError("Task title cannot be empty.");
      return;
    }
    try {
      const { data } = await api.patch(`/tasks/${taskId}`, {
        title: editTitle.trim(),
        description: editDescription.trim(),
        dueDate: editDueDate || null,
      });
      const updated = data?.task || data?.data || data;
      setTasks((prev) =>
        (Array.isArray(prev) ? prev : []).map((t) =>
          t._id === taskId ? updated : t
        )
      );
      cancelEdit();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save changes.");
    }
  };

  const handleDelete = async (taskId) => {
    setError("");
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks((prev) =>
        (Array.isArray(prev) ? prev : []).filter((t) => t._id !== taskId)
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete task.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userName");
    navigate("/login");
  };

  const safeTasks = Array.isArray(tasks) ? tasks : [];

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.heading}>My Tasks</h1>
          <div style={styles.userRow}>
            <span style={styles.userName}>{userName}</span>
            <button onClick={handleLogout} style={styles.logoutBtn}>
              Log out
            </button>
          </div>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleAdd} style={styles.form}>
          <input
            type="text"
            placeholder="Task title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            style={styles.input}
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={styles.input}
          />
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            style={styles.input}
          />
          <button type="submit" style={styles.addBtn}>
            Add Task
          </button>
        </form>

        {loading ? (
          <div style={styles.skeletonList}>
            {[1, 2, 3].map((n) => (
              <div key={n} style={styles.skeletonItem}>
                <div style={{ ...styles.skeletonBar, width: "60%" }} />
                <div style={{ ...styles.skeletonBar, width: "85%", height: 10 }} />
                <div style={{ ...styles.skeletonBar, width: "35%", height: 10 }} />
              </div>
            ))}
          </div>
        ) : safeTasks.length === 0 ? (
          <p style={styles.empty}>No tasks yet. Add one above!</p>
        ) : (
          <div style={styles.list}>
            {safeTasks.map((task) => (
              <div key={task._id} style={styles.item}>
                {editingId === task._id ? (
                  <div style={styles.editForm}>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      style={styles.input}
                      placeholder="Task title"
                    />
                    <input
                      type="text"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      style={styles.input}
                      placeholder="Description (optional)"
                    />
                    <input
                      type="date"
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                      style={styles.input}
                    />
                    <div style={styles.actions}>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(task._id)}
                        style={styles.saveBtn}
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={cancelEdit}
                        style={styles.cancelBtn}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div
                      onClick={() => handleToggle(task)}
                      style={{
                        ...styles.taskText,
                        textDecoration: task.isCompleted ? "line-through" : "none",
                        opacity: task.isCompleted ? 0.6 : 1,
                      }}
                    >
                      <div style={styles.taskTitle}>{task.title}</div>
                      {task.description && (
                        <div style={styles.taskDesc}>{task.description}</div>
                      )}
                      {task.dueDate && (
                        <div style={styles.taskDate}>
                          Due: {task.dueDate.slice(0, 10)}
                        </div>
                      )}
                    </div>
                    <div style={styles.actions}>
                      <button
                        type="button"
                        onClick={() => startEdit(task)}
                        style={styles.editBtn}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(task._id)}
                        style={styles.deleteBtn}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f3f4f6",
    display: "flex",
    justifyContent: "center",
    padding: "40px 16px",
    fontFamily: "system-ui, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: 520,
    background: "#fff",
    borderRadius: 12,
    padding: 28,
    boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
    alignSelf: "flex-start",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  heading: { margin: 0, fontSize: 28, color: "#111827" },
  userRow: { display: "flex", alignItems: "center", gap: 10 },
  userName: { fontSize: 14, color: "#374151" },
  logoutBtn: {
    background: "#6b7280",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    padding: "6px 12px",
    cursor: "pointer",
  },
  error: {
    background: "#fee2e2",
    color: "#b91c1c",
    padding: "10px 12px",
    borderRadius: 6,
    marginBottom: 14,
    fontSize: 14,
  },
  form: { display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 },
  input: {
    padding: "10px 12px",
    border: "1px solid #d1d5db",
    borderRadius: 6,
    fontSize: 14,
  },
  addBtn: {
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    padding: 10,
    fontSize: 15,
    cursor: "pointer",
  },
  skeletonList: { display: "flex", flexDirection: "column", gap: 10 },
  skeletonItem: {
    border: "1px solid #e5e7eb",
    borderRadius: 8,
    padding: 14,
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  skeletonBar: {
    height: 14,
    borderRadius: 4,
    background: "#e5e7eb",
  },
  empty: { textAlign: "center", color: "#6b7280", margin: "24px 0" },
  list: { display: "flex", flexDirection: "column", gap: 10 },
  item: {
    border: "1px solid #e5e7eb",
    borderRadius: 8,
    padding: 14,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  taskText: { flex: 1, cursor: "pointer" },
  taskTitle: { fontWeight: 600, color: "#111827", marginBottom: 4 },
  taskDesc: { fontSize: 13, color: "#4b5563", marginBottom: 4 },
  taskDate: { fontSize: 12, color: "#6b7280" },
  editForm: { display: "flex", flexDirection: "column", gap: 8, width: "100%" },
  actions: { display: "flex", gap: 6 },
  editBtn: {
    background: "#f59e0b",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    padding: "6px 10px",
    cursor: "pointer",
    fontSize: 13,
  },
  saveBtn: {
    background: "#16a34a",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    padding: "6px 12px",
    cursor: "pointer",
    fontSize: 13,
  },
  cancelBtn: {
    background: "#9ca3af",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    padding: "6px 12px",
    cursor: "pointer",
    fontSize: 13,
  },
  deleteBtn: {
    background: "#ef4444",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    padding: "6px 10px",
    cursor: "pointer",
    fontSize: 13,
  },
};