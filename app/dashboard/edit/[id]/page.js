"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";

/**
 * Edit task:
 * - Fetches task details from GET /api/tasks/:id
 * - Allows editing fields and attaching up to 3 additional PDFs
 * - Submits PUT /api/tasks/:id with multipart/form-data
 */

export default function EditTaskPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTask();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function fetchTask() {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/tasks/${id}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to load task");
      } else {
        setTask(data.task);
      }
    } catch (err) {
      console.error(err);
      setError("Unexpected error");
    } finally {
      setLoading(false);
    }
  }

  function onFileChange(e) {
    const list = Array.from(e.target.files || []);
    const filtered = list.filter(f => f.type === "application/pdf").slice(0, 3);
    setFiles(filtered);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("title", task.title);
      formData.append("description", task.description || "");
      formData.append("status", task.status || "todo");
      formData.append("priority", task.priority || "normal");
      formData.append("dueDate", task.dueDate ? new Date(task.dueDate).toISOString() : "");
      if (task.assignedTo) formData.append("assignedTo", task.assignedTo);
      files.forEach(f => formData.append("documents", f));

      const res = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Update failed");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Unexpected error");
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="text-center py-8">Loading...</div>;
  if (!task) return <div className="text-center py-8 text-gray-600">Task not found</div>;

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Edit Task</h2>
      {error && <div className="bg-red-50 text-red-700 p-2 rounded mb-3">{error}</div>}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="text-sm">Title</label>
          <input className="w-full border p-2 rounded mt-1" value={task.title} onChange={(e) => setTask({ ...task, title: e.target.value })} />
        </div>

        <div>
          <label className="text-sm">Description</label>
          <textarea className="w-full border p-2 rounded mt-1" value={task.description || ""} onChange={(e) => setTask({ ...task, description: e.target.value })} />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-sm">Status</label>
            <select className="w-full border p-2 rounded mt-1" value={task.status} onChange={(e) => setTask({ ...task, status: e.target.value })}>
              <option value="todo">Todo</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div>
            <label className="text-sm">Priority</label>
            <select className="w-full border p-2 rounded mt-1" value={task.priority} onChange={(e) => setTask({ ...task, priority: e.target.value })}>
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label className="text-sm">Due Date</label>
            <input className="w-full border p-2 rounded mt-1" type="date" value={task.dueDate ? task.dueDate.slice(0, 10) : ""} onChange={(e) => setTask({ ...task, dueDate: e.target.value })} />
          </div>
        </div>

        <div>
          <label className="text-sm">Attach PDFs (adds to existing; up to 3 at a time)</label>
          <input className="w-full mt-1" type="file" accept="application/pdf" onChange={onFileChange} multiple />
          <p className="text-xs text-gray-500 mt-1">{files.length} new file(s) selected</p>
        </div>

        <div className="flex gap-3">
          <button className="bg-indigo-600 text-white px-4 py-2 rounded" disabled={loading}>
            {loading ? "Updating..." : "Save Changes"}
          </button>
          <a className="px-4 py-2 border rounded" href="/dashboard">Cancel</a>
        </div>
      </form>

      {/* show existing documents if any */}
      {task.documents && task.documents.length > 0 && (
        <div className="mt-6">
          <h3 className="font-semibold mb-2">Existing Documents</h3>
          <ul className="space-y-2">
            {task.documents.map((doc, idx) => (
              <li key={idx}>
                <a className="text-indigo-600 hover:underline" href={doc.url} target="_blank" rel="noreferrer">View Document #{idx + 1}</a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
