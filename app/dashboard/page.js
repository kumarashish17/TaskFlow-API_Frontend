"use client";
import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import API from "@/lib/api";

const PRIORITIES = ["low", "medium", "high"];
const FILTERS = ["all", "active", "completed", "high"];

const priorityStyles = {
  high:   { badge: "bg-red-50 text-red-800 border-red-200" },
  medium: { badge: "bg-amber-50 text-amber-800 border-amber-200" },
  low:    { badge: "bg-green-50 text-green-800 border-green-200" },
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const [tasks, setTasks]         = useState([]);
  const [title, setTitle]         = useState("");
  const [priority, setPriority]   = useState("medium");
  const [filter, setFilter]       = useState("all");
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const router = useRouter();

  const fetchTasks = async () => {
    try {
      const res = await API.get("/tasks");
      setTasks(res.data);
    } catch {
      setError("Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }
    fetchTasks();
  }, [router]);

  const total     = tasks.length;
  const done      = tasks.filter((t) => t.completed).length;
  const remaining = total - done;
  const highCount = tasks.filter((t) => t.priority === "high" && !t.completed).length;
  const pct       = total === 0 ? 0 : Math.round((done / total) * 100);

  const visible = useMemo(() => {
    if (filter === "active")    return tasks.filter((t) => !t.completed);
    if (filter === "completed") return tasks.filter((t) => t.completed);
    if (filter === "high")      return tasks.filter((t) => t.priority === "high");
    return tasks;
  }, [tasks, filter]);

  const handleCreate = async () => {
    if (!title.trim()) return;
    try {
      await API.post("/tasks", { title: title.trim(), priority });
      setTitle("");
      fetchTasks();
    } catch {
      setError("Failed to create task.");
    }
  };

  const handleToggle = async (id, completed) => {
    try {
      await API.patch(`/tasks/${id}`, { completed: !completed });
      setTasks((prev) =>
        prev.map((t) => (t._id === id ? { ...t, completed: !t.completed } : t))
      );
    } catch {
      setError("Failed to update task.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t._id !== id));
    } catch {
      setError("Failed to delete task.");
    }
  };

  const startEdit = (task) => {
    setEditingId(task._id);
    setEditValue(task.title);
  };

  const saveEdit = async (id) => {
    if (!editValue.trim()) { setEditingId(null); return; }
    try {
      await API.patch(`/tasks/${id}`, { title: editValue.trim() });
      setTasks((prev) =>
        prev.map((t) => (t._id === id ? { ...t, title: editValue.trim() } : t))
      );
    } catch {
      setError("Failed to update task.");
    } finally {
      setEditingId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/login");
  };

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric",
  });

  return (
    <div className="min-h-screen bg-gray-50 font-sans">

      {/* Navbar */}
      <header className="bg-white border-b border-gray-200 px-6 h-12 flex items-center justify-between">
        <span className="text-sm font-medium text-gray-900">My Workspace</span>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center text-xs font-medium text-blue-700">
            JS
          </div>
          <button
            onClick={handleLogout}
            className="text-xs text-gray-500 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50 transition-colors cursor-pointer bg-white"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">

        {/* Greeting */}
        <div className="mb-5">
          <p className="text-xs text-gray-400 mb-0.5">{today}</p>
          <h2 className="text-xl font-medium text-gray-900">{getGreeting()}</h2>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-4 gap-2 mb-4">
          {[
            { label: "Total tasks",   value: total,     sub: "all time", color: "text-gray-900"  },
            { label: "Completed",     value: done,      sub: "finished", color: "text-green-700" },
            { label: "Remaining",     value: remaining, sub: "to do",    color: "text-amber-700" },
            { label: "High priority", value: highCount, sub: "urgent",   color: "text-red-700"   },
          ].map(({ label, value, sub, color }) => (
            <div key={label} className="bg-white border border-gray-200 rounded-xl p-3">
              <p className="text-xs text-gray-400 mb-1">{label}</p>
              <p className={`text-2xl font-medium ${color}`}>{value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
            </div>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-medium text-gray-600">Overall progress</span>
            <span className="text-xs font-medium text-green-700">{pct}%</span>
          </div>
          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-4">
            {error}
          </div>
        )}

        {/* Input Row */}
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            placeholder="Add a new task..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            className="flex-1 h-9 px-3 text-sm border border-gray-300 rounded-lg outline-none focus:border-gray-400 transition-colors bg-white text-gray-900 placeholder-gray-400"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="h-9 px-2 text-xs border border-gray-300 rounded-lg outline-none bg-white text-gray-600"
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </option>
            ))}
          </select>
          <button
            onClick={handleCreate}
            className="h-9 px-4 text-sm font-medium border border-gray-300 rounded-lg bg-white text-gray-900 hover:bg-gray-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            + Add task
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-1.5 mb-4">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-colors cursor-pointer capitalize ${
                filter === f
                  ? "bg-gray-100 border-gray-300 text-gray-900 font-medium"
                  : "bg-white border-gray-200 text-gray-500 hover:bg-gray-50"
              }`}
            >
              {f === "high" ? "High priority" : f}
            </button>
          ))}
        </div>

        {/* Task List */}
        {loading ? (
          <p className="text-sm text-gray-400 text-center py-10">Loading tasks...</p>
        ) : visible.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-10">No tasks here.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {visible.map((task) => (
              <li
                key={task._id}
                className={`flex items-center gap-3 px-4 py-3 bg-white border rounded-xl transition-opacity ${
                  task.completed ? "border-gray-100 opacity-55" : "border-gray-200"
                }`}
              >
                <button
                  onClick={() => handleToggle(task._id, task.completed)}
                  aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
                  className={`w-[18px] h-[18px] rounded-full border flex-shrink-0 flex items-center justify-center cursor-pointer transition-colors ${
                    task.completed
                      ? "bg-green-50 border-green-400"
                      : "bg-white border-gray-300 hover:border-gray-400"
                  }`}
                >
                  {task.completed && (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path
                        d="M2 5l2.5 2.5L8 3"
                        stroke="#16a34a"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  {editingId === task._id ? (
                    <input
                      autoFocus
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onBlur={() => saveEdit(task._id)}
                      onKeyDown={(e) => e.key === "Enter" && saveEdit(task._id)}
                      className="w-full text-sm bg-transparent border-none outline-none text-gray-900"
                    />
                  ) : (
                    <p className={`text-sm truncate ${
                      task.completed ? "line-through text-gray-400" : "text-gray-800"
                    }`}>
                      {task.title}
                    </p>
                  )}
                </div>

                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium flex-shrink-0 ${
                  priorityStyles[task.priority]?.badge
                }`}>
                  {task.priority}
                </span>

                <button
                  onClick={() => startEdit(task)}
                  className="text-xs text-gray-400 hover:text-gray-700 cursor-pointer px-2 py-1 rounded hover:bg-gray-50 transition-colors"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(task._id)}
                  className="text-xs text-red-400 hover:text-red-600 cursor-pointer px-2 py-1 rounded hover:bg-red-50 transition-colors"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}