"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

/**
 * View Task details:
 * - GET /api/tasks/:id
 * - Shows task fields and links to attached documents (open in new tab)
 */

export default function ViewTaskPage() {
  const params = useParams();
  const { id } = params;

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);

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
      if (res.ok) setTask(data.task);
      else setTask(null);
    } catch (err) {
      console.error(err);
      setTask(null);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="text-center py-8">Loading...</div>;
  if (!task) return <div className="text-center py-8">Task not found.</div>;

  return (
    <div className="bg-white p-6 rounded shadow max-w-2xl mx-auto">
      <h2 className="text-xl font-semibold">{task.title}</h2>
      <p className="text-sm text-gray-600">Status: {task.status} • Priority: {task.priority}</p>
      <p className="mt-4">{task.description}</p>

      <div className="mt-4">
        <p className="text-sm text-gray-500">Assigned to: {task.assignedTo || "-"}</p>
        <p className="text-sm text-gray-500">Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "-"}</p>
      </div>

      {task.documents && task.documents.length > 0 && (
        <div className="mt-6">
          <h3 className="font-semibold">Documents</h3>
          <ul className="list-disc pl-5 mt-2">
            {task.documents.map((d, i) => (
              <li key={i}><a className="text-indigo-600 hover:underline" href={d.url} target="_blank" rel="noreferrer">Document #{i + 1}</a></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
