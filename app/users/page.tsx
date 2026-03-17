"use client"; // ✅ Must be at the very top

import { useEffect, useState } from "react";
import Link from "next/link";

type User = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
  approved: boolean;
  createdAt: string;
};

export default function UserDashboardPage() {




  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

 

  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"id" | "name" | "email" | "phone">("id");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const [editingUser, setEditingUser] = useState<Partial<User>>({});

  // ================== Fetch users from API ==================
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/users?search=${encodeURIComponent(search)}&sortBy=${sortBy}&sortOrder=${sortOrder}`
      );
      const data: User[] = await res.json();
      setUsers(data);
    } catch (err) {
      console.error("Failed to fetch users", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, sortBy, sortOrder]);

  // ================== Sorting ==================
  const toggleSort = (field: "id" | "name" | "email" | "phone") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const renderSortLabel = (field: "id" | "name" | "email" | "phone", label: string) => {
    const isActive = sortBy === field;
    return (
      <span className="flex items-center gap-1 select-none">
        <span className={isActive ? "font-semibold text-blue-700" : ""}>{label}</span>
        <span className="text-xs">{isActive ? (sortOrder === "asc" ? "↑" : "↓") : "↑↓"}</span>
      </span>
    );
  };

  // ================== Create user ==================
  const createUser = async () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      alert("Name, Email & Password are required");
      return;
    }

    try {
      await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newUser,
          role: "member",
          approved: false,
        }),
      });
      setNewUser({ name: "", email: "", phone: "", password: "" });
      setShowCreateForm(false);
      fetchUsers(); // refresh immediately
    } catch (err) {
      console.error("Failed to create user", err);
    }
  };

  // ================== Toggle approved ==================
  const toggleApproved = async (user: User) => {
    try {
      await fetch(`/api/users/${user.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved: !user.approved }),
      });

      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, approved: !u.approved } : u))
      );
    } catch (err) {
      console.error("Failed to update approval", err);
    }
  };

  // ================== Save edit ==================
  const saveEdit = async (id: number) => {
    try {
      await fetch(`/api/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingUser),
      });
      setEditingUserId(null);
      fetchUsers();
    } catch (err) {
      console.error("Failed to save user edit", err);
    }
  };

  // ================== Delete user ==================
  const deleteUser = async (id: number) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      await fetch(`/api/users/${id}`, { method: "DELETE" });
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      console.error("Failed to delete user", err);
    }
  };

  const clearSearch = () => setSearch("");

  return (
   
  <>
    {mounted && (
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-4">User Management</h1>

        {/* ================== Create User Form ================== */}
        {showCreateForm && (
          <div className="border p-4 rounded mb-6 bg-white shadow">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                placeholder="Name"
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                className="border p-2 rounded"
              />
              <input
                placeholder="Email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="border p-2 rounded"
              />
              <input
                placeholder="Phone"
                value={newUser.phone}
                onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                className="border p-2 rounded"
              />
              <input
                type="password"
                placeholder="Password"
                value={newUser.password}
                onChange={(e) =>
                  setNewUser({ ...newUser, password: e.target.value })
                }
                className="border p-2 rounded"
              />
            </div>
            <button
              onClick={createUser}
              className="mt-3 bg-green-600 text-white px-4 py-2 rounded"
            >
              Save User
            </button>
          </div>
        )}

        {/* ================== Search & Create Toggle ================== */}
        <div className="flex gap-3 items-center mb-4">
          <input
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border px-4 py-2 rounded flex-1"
          />
          <button
            onClick={clearSearch}
            className="bg-gray-600 text-white px-4 py-2 rounded"
          >
            Clear Search
          </button>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            Create New User
          </button>
        </div>

        {/* ================== Users Table ================== */}
        <table className="w-full border shadow">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              {[
                { key: "id", label: "ID", align: "text-center" },
                { key: "name", label: "NAME", align: "text-left" },
                { key: "email", label: "EMAIL", align: "text-left" },
                { key: "phone", label: "PHONE", align: "text-left" },
              ].map(({ key, label, align }) => (
                <th
                  key={key}
                  onClick={() => toggleSort(key as any)}
                  className={`px-4 py-3 border cursor-pointer select-none hover:bg-gray-200 ${align}`}
                >
                  {renderSortLabel(key as any, label)}
                </th>
              ))}
              <th className="border px-4 py-3 text-center">ROLE</th>
              <th className="border px-4 py-3 text-center">APPROVED</th>
              <th className="border px-4 py-3 text-center">ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} className="text-center py-4">
                  Loading...
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="border-t hover:bg-gray-50">
                  <td className="px-3 py-2 text-center font-medium">
                    {u.id}
                  </td>
                  <td className="px-3 py-2 text-left">
                    {editingUserId === u.id ? (
                      <input
                        value={editingUser.name ?? ""}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            name: e.target.value,
                          })
                        }
                        className="border px-2 py-1 rounded"
                      />
                    ) : (
                      u.name
                    )}
                  </td>
                  <td className="px-3 py-2 text-left">
                    {editingUserId === u.id ? (
                      <input
                        value={editingUser.email ?? ""}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            email: e.target.value,
                          })
                        }
                        className="border px-2 py-1 rounded"
                      />
                    ) : (
                      u.email
                    )}
                  </td>
                  <td className="px-3 py-2 text-left">
                    {editingUserId === u.id ? (
                      <input
                        value={editingUser.phone ?? ""}
                        onChange={(e) =>
                          setEditingUser({
                            ...editingUser,
                            phone: e.target.value,
                          })
                        }
                        className="border px-2 py-1 rounded"
                      />
                    ) : (
                      u.phone || "-"
                    )}
                  </td>
                  <td className="px-3 py-2 text-center">{u.role}</td>
                  <td className="px-3 py-2 text-center">
                    <button
                      onClick={() => toggleApproved(u)}
                      className={`px-3 py-1 rounded text-white ${
                        u.approved ? "bg-green-500" : "bg-gray-500"
                      }`}
                    >
                      {u.approved ? "Approved" : "Not Approved"}
                    </button>
                  </td>
                  <td className="px-3 py-2 text-center space-x-2">
                    {editingUserId === u.id ? (
                      <>
                        <button
                          onClick={() => saveEdit(u.id)}
                          className="bg-green-600 text-white px-2 py-1 rounded"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingUserId(null)}
                          className="bg-gray-500 text-white px-2 py-1 rounded"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            setEditingUserId(u.id);
                            setEditingUser(u);
                          }}
                          className="bg-yellow-500 text-white px-2 py-1 rounded"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => deleteUser(u.id)}
                          className="bg-red-500 text-white px-2 py-1 rounded"
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    )}
  </>
);
}
