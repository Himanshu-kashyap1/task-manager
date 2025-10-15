"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Create Task:
 * - Accepts title, description, status, priority, dueDate, assignedTo, up to 3 PDF files
 * - Sends POST to /api/tasks using multipart/form-data
 * - backend must handle file uploads and associate with created task
 */

export default function NewTaskPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("todo");
  const [priority, setPriority] = useState("normal");
  const [dueDate, setDueDate] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function onFileChange(e) {
    const list = Array.from(e.target.files || []);
    // only keep up to 3 files and only PDFs
    const filtered = list.filter(f => f.type === "application/pdf").slice(0, 3);
    setFiles(filtered);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError("");

    if (!title) {
      setError("Title is required.");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("status", status);
      formData.append("priority", priority);
      formData.append("dueDate", dueDate);
      formData.append("assignedTo", assignedTo);
      files.forEach((f, idx) => formData.append("documents", f)); // server expects multiple documents

      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: formData
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to create task");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
    } catch (err) {
      console.error(err);
      setError("Unexpected error, check console.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-xl font-semibold mb-4">Create New Task</h2>
      {error && <div className="bg-red-50 text-red-700 p-2 rounded mb-3">{error}</div>}
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="text-sm">Title</label>
          <input className="w-full border p-2 rounded mt-1" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>

        <div>
          <label className="text-sm">Description</label>
          <textarea className="w-full border p-2 rounded mt-1" value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="text-sm">Status</label>
            <select className="w-full border p-2 rounded mt-1" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="todo">Todo</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div>
            <label className="text-sm">Priority</label>
            <select className="w-full border p-2 rounded mt-1" value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label className="text-sm">Due Date</label>
            <input className="w-full border p-2 rounded mt-1" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
        </div>

        <div>
          <label className="text-sm">Assign To (user id or email)</label>
          <input className="w-full border p-2 rounded mt-1" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} placeholder="User _id or email" />
        </div>

        <div>
          <label className="text-sm">Attach PDFs (up to 3)</label>
          <input className="w-full mt-1" type="file" accept="application/pdf" onChange={onFileChange} multiple />
          <p className="text-xs text-gray-500 mt-1">{files.length} file(s) selected</p>
        </div>

        <div className="flex gap-3">
          <button className="bg-indigo-600 text-white px-4 py-2 rounded" disabled={loading}>
            {loading ? "Saving..." : "Create Task"}
          </button>
          <a className="px-4 py-2 border rounded" href="/dashboard">Cancel</a>
        </div>
      </form>
    </div>
  );
}
