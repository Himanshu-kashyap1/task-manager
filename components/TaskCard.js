"use client";

import Link from "next/link";

/**
 * TaskCard displays basic details for a task:
 * - Title, status, priority, due date, assigned user
 * - Link to edit page
 *
 * This is purely presentational (client component).
 */

export default function TaskCard({ task }) {
  return (
    <div className="bg-white p-4 rounded shadow-sm flex items-center justify-between">
      <div>
        <h3 className="font-semibold">{task.title}</h3>
        <div className="text-sm text-gray-600">
          {task.description ? task.description.slice(0, 120) + (task.description.length > 120 ? "..." : "") : ""}
        </div>
        <div className="mt-2 text-xs flex gap-3">
          <span className="px-2 py-1 rounded border text-gray-700">{task.status || "todo"}</span>
          <span className="px-2 py-1 rounded border text-gray-700">{task.priority || "normal"}</span>
          <span className="px-2 py-1 rounded border text-gray-700">Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "—"}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Link className="text-sm text-indigo-600 hover:underline" href={`/dashboard/edit/${task._id}`}>Edit</Link>
        <a className="text-sm text-red-600 hover:underline" href={`/dashboard/view/${task._id}`}>View</a>
      </div>
    </div>
  );
}
