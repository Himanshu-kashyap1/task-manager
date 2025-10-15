"use client";

import { useEffect, useState } from "react";
import TaskCard from "../../components/TaskCard";

/**
 * Dashboard page
 * - Retrieves tasks using GET /api/tasks
 * - Supports basic filtering (status, priority) and sorting by dueDate
 * - Displays pagination (prev/next)
 *
 * NOTE: This is a simple client-side implementation. For large datasets, server-side pagination is preferred.
 */

export default function DashboardPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [sortBy, setSortBy] = useState("dueDate"); // dueDate or createdAt
  const [page, setPage] = useState(1);
  const [limit] = useState(8); // items per page

  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, priorityFilter, sortBy, page]);

  async function fetchTasks() {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      // Build query params
      const params = new URLSearchParams();
      if (statusFilter) params.append("status", statusFilter);
      if (priorityFilter) params.append("priority", priorityFilter);
      if (sortBy) params.append("sort", sortBy);
      params.append("page", page);
      params.append("limit", limit);

      const res = await fetch(`/api/tasks?${params.toString()}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });

      const data = await res.json();
      if (!res.ok) {
        console.error(data);
        setTasks([]);
      } else {
        setTasks(data.tasks || []);
      }
    } catch (err) {
      console.error(err);
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Tasks</h1>
        <div className="flex items-center gap-3">
          <a href="/dashboard/new" className="bg-green-600 text-white px-3 py-2 rounded">+ New Task</a>
        </div>
      </div>

      <div className="bg-white p-4 rounded shadow-sm flex items-center gap-4">
        <select className="border p-2 rounded" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          <option value="todo">Todo</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        <select className="border p-2 rounded" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="normal">Normal</option>
          <option value="high">High</option>
        </select>

        <select className="border p-2 rounded" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="dueDate">Sort by Due Date</option>
          <option value="createdAt">Sort by Created</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="text-center py-8">Loading...</div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-8 text-gray-600">No tasks found.</div>
        ) : (
          tasks.map((task) => <TaskCard key={task._id} task={task} />)
        )}
      </div>

      {/* simple pagination controls */}
      <div className="flex items-center justify-between">
        <button
          className="px-3 py-1 border rounded disabled:opacity-50"
          disabled={page <= 1}
          onClick={() => setPage((p) => Math.max(1, p - 1))}
        >
          Previous
        </button>
        <div>Page {page}</div>
        <button
          className="px-3 py-1 border rounded"
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
