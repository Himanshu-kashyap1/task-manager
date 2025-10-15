"use client";

import { useState, useEffect } from "react";

/**
 * Users page (admin-only)
 * - Fetches GET /api/users
 * - Allows deleting users via DELETE /api/users/:id
 *
 * Backend must validate admin role on these endpoints.
 */

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/users", {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Failed to load users");
      } else {
        setUsers(data.users || []);
      }
    } catch (err) {
      console.error(err);
      setError("Unexpected error");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this user?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`/api/users/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (!res.ok) {
        const data = await res.json();
        alert(data.message || "Delete failed");
      } else {
        fetchUsers();
      }
    } catch (err) {
      console.error(err);
      alert("Unexpected error");
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">Users</h1>
      {error && <div className="bg-red-50 text-red-700 p-2 rounded mb-3">{error}</div>}
      {loading ? (
        <div>Loading...</div>
      ) : users.length === 0 ? (
        <div>No users found.</div>
      ) : (
        <div className="bg-white rounded shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50 text-left">
              <tr>
                <th className="p-3 text-sm">Email</th>
                <th className="p-3 text-sm">Role</th>
                <th className="p-3 text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id} className="border-t">
                  <td className="p-3">{u.email}</td>
                  <td className="p-3">{u.role}</td>
                  <td className="p-3">
                    <a className="text-indigo-600 hover:underline mr-3" href={`/users/edit/${u._id}`}>Edit</a>
                    <button onClick={() => handleDelete(u._id)} className="text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
