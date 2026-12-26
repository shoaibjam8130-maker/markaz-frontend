
"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Users,
  UserPlus,
  RefreshCw,
  Pencil,
  Trash2,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function UsersPage() {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // Find the token saved during login.
  const getAuthToken = () => {
    const keys = [
      "token",
      "adminToken",
      "accessToken",
      "authToken",
      "access_token",
      "jwt",
    ];

    for (const storage of [localStorage, sessionStorage]) {
      for (const key of keys) {
        const value = storage.getItem(key);

        if (!value || value === "null" || value === "undefined") {
          continue;
        }

        try {
          const parsed = JSON.parse(value);

          if (typeof parsed === "string" && parsed) {
            return parsed;
          }

          if (parsed && typeof parsed === "object") {
            const nestedToken =
              parsed.token ||
              parsed.accessToken ||
              parsed.access_token;

            if (nestedToken) return nestedToken;
          }
        } catch {
          return value;
        }
      }
    }

    return null;
  };

  // Fetch all admins.
  const loadUsers = useCallback(async () => {
    try {
      const token = getAuthToken();

      if (!token) {
        throw new Error(
          "Authentication token not found. Please check your login token storage."
        );
      }

      const response = await apiRequest("/admins/", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      console.log("Admins API response:", response);

      const userList = Array.isArray(response)
        ? response
        : Array.isArray(response?.admins)
        ? response.admins
        : Array.isArray(response?.users)
        ? response.users
        : Array.isArray(response?.data?.admins)
        ? response.data.admins
        : Array.isArray(response?.data?.users)
        ? response.data.users
        : Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response?.data?.data)
        ? response.data.data
        : null;

      if (!userList) {
        throw new Error(
          "Invalid API response. Expected an array of admins."
        );
      }

      setUsers(userList);
    } catch (err) {
      console.error("Fetch admins error:", err);
      setUsers([]);
      setError(err.message || "Failed to fetch admins.");
    } finally {
      setLoading(false);
    }
  }, []);
  const fetchUsers = useCallback(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    const run = () => fetchUsers();
    run();
  }, [fetchUsers]);

  // Delete an admin.
  const handleDelete = async (user) => {
    const id = user._id || user.id;

    if (!id) {
      setError("Cannot delete this admin because its ID is missing.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${user.username || user.email || "this admin"}?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      const token = getAuthToken();

      if (!token) {
        throw new Error(
          "Authentication token not found. Please log in again."
        );
      }

      await apiRequest(`/admins/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Remove the deleted admin from the table.
      setUsers((currentUsers) =>
        currentUsers.filter(
          (item) => (item._id || item.id) !== id
        )
      );
    } catch (err) {
      console.error("Delete admin error:", err);
      setError(err.message || "Failed to delete admin.");
    } finally {
      setDeletingId(null);
    }
  };

  // Search admins.
  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return users.filter((user) =>
      `${user.username || ""} ${user.email || ""} ${
        user.role || "admin"
      }`
        .toLowerCase()
        .includes(query)
    );
  }, [users, search]);

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Users
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-4">
            <p className="text-gray-600">
              View and manage registered admins.
            </p>

            <button
              type="button"
              onClick={() =>
                router.push("/AdminDashboard/Users/CreateAdmin")
              }
              className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
            >
              <UserPlus size={17} />
              Create Admin
            </button>
          </div>
        </div>

        {/* Admin count */}
        <div className="flex items-center gap-2 rounded-lg bg-blue-100 px-4 py-3 text-blue-700">
          <Users size={20} />
          <span className="font-semibold">
            {loading ? "Loading..." : `${users.length} admins`}
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl bg-white p-4 shadow-sm sm:p-6">
        {/* Search and refresh */}
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <div className="relative w-full max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-3 text-gray-400"
            />

            <input
              type="search"
              placeholder="Search admins..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />
          </div>

          <button
            type="button"
            onClick={() => { setLoading(true); setError(""); fetchUsers(); }}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <p>{error}</p>

            <button
              type="button"
              onClick={() => { setLoading(true); setError(""); fetchUsers(); }}
              className="mt-2 font-semibold underline"
            >
              Try again
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="p-3 font-semibold">Username</th>
                <th className="p-3 font-semibold">Email</th>
                <th className="p-3 font-semibold">Role</th>
                <th className="p-3 text-center font-semibold">
                  Action
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="p-8 text-center text-gray-500"
                  >
                    Loading admins...
                  </td>
                </tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((user, index) => {
                  const id = user._id || user.id;
                  const isDeleting = deletingId === id;

                  return (
                    <tr
                      key={id || user.email || index}
                      className="border-b border-gray-100 transition hover:bg-gray-50"
                    >
                      <td className="p-3 font-medium text-gray-900">
                        {user.username || "N/A"}
                      </td>

                      <td className="p-3 text-gray-600">
                        {user.email || "N/A"}
                      </td>

                      <td className="p-3">
                        <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold capitalize text-blue-800">
                          {user.role || "admin"}
                        </span>
                      </td>

                      {/* Edit and Delete actions */}
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            title="Edit admin"
                            aria-label={`Edit ${user.username || "admin"}`}
                            onClick={() =>
                              router.push(
                                `/AdminDashboard/Users/Edit/${encodeURIComponent(id)}`
                              )
                            }
                            disabled={!id || isDeleting}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Pencil size={15} />
                            Edit
                          </button>

                          <button
                            type="button"
                            title="Delete admin"
                            aria-label={`Delete ${user.username || "admin"}`}
                            onClick={() => handleDelete(user)}
                            disabled={!id || isDeleting}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={15} />
                            {isDeleting ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={4}
                    className="p-8 text-center text-gray-500"
                  >
                    {error
                      ? "Unable to load admins. Check authentication and API configuration."
                      : search
                      ? "No matching admins found."
                      : "No admins to display."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {!loading && !error && (
          <div className="mt-4 border-t border-gray-100 pt-4 text-sm text-gray-500">
            Showing {filteredUsers.length} of {users.length} admins
          </div>
        )}
      </div>
    </section>
  );
}
