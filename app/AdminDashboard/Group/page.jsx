
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Layers,
  X,
  Image as ImageIcon,
  RefreshCw,
  Tag,
} from "lucide-react";
import Image from "next/image";
import { apiRequest, resolveAssetUrl } from "@/lib/api";
import toast from "react-hot-toast";

export default function GroupPage() {
  const [groups, setGroups] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    image: "",
    categoryId: "",
    status: "Active",
  });

  // =====================================
  // FETCH GROUPS
  // =====================================
  const loadGroups = useCallback(async () => {
    try {
      const response = await apiRequest("/groups", {
        method: "GET",
        includeAuth: true,
      });

      setGroups(Array.isArray(response?.groups) ? response.groups : []);
    } catch (error) {
      console.error("Fetch Groups Error:", error);
      toast.error(error.message || "Failed to load groups");
    } finally {
      setLoading(false);
    }
  }, []);
  const fetchGroups = useCallback(() => {
    loadGroups();
  }, [loadGroups]);

  // =====================================
  // FETCH CATEGORIES
  // =====================================
  const loadCategories = useCallback(async () => {
    try {
      const response = await apiRequest("/categories", {
        method: "GET",
        includeAuth: true,
      });

      setCategories(Array.isArray(response?.categories) ? response.categories : []);
    } catch (error) {
      console.error("Fetch Categories Error:", error);
      toast.error("Failed to load categories");
    }
  }, []);

  useEffect(() => {
    const run = () => {
      loadGroups();
      loadCategories();
    };
    run();
  }, [loadGroups, loadCategories]);

  // =====================================
  // INPUT CHANGE
  // =====================================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================
  // RESET FORM
  // =====================================
  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      image: "",
      categoryId: "",
      status: "Active",
    });

    setEditId(null);
    setShowForm(false);
  };

  // =====================================
  // OPEN ADD FORM
  // =====================================
  const handleAdd = () => {
    resetForm();
    setShowForm(true);
  };

  // =====================================
  // OPEN EDIT FORM
  // =====================================
  const handleEdit = (group) => {
    setFormData({
      name: group.name || "",
      description: group.description || "",
      image: group.image || "",
      categoryId:
        group.categoryId?._id || group.categoryId || "",
      status: group.status || "Active",
    });

    setEditId(group._id);
    setShowForm(true);
  };

  // =====================================
  // CREATE / UPDATE GROUP
  // =====================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Please enter group name");
      return;
    }

    if (formData.name.trim().length < 2) {
      toast.error("Group name must contain at least 2 characters");
      return;
    }

    if (!formData.description.trim()) {
      toast.error("Please enter group description");
      return;
    }

    if (formData.description.length > 500) {
      toast.error("Description cannot exceed 500 characters");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        image: formData.image.trim(),
        categoryId: formData.categoryId || null,
        status: formData.status,
      };

      if (editId) {
        await apiRequest(`/groups/${encodeURIComponent(editId)}`, {
          method: "PUT",
          data: payload,
          includeAuth: true,
        });

        toast.success("Group updated successfully");
      } else {
        await apiRequest("/groups", {
          method: "POST",
          data: payload,
          includeAuth: true,
        });

        toast.success("Group created successfully");
      }

      resetForm();
      await fetchGroups();
    } catch (error) {
      console.error("Save Group Error:", error);
      toast.error(error.message || "Failed to save group");
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // DELETE GROUP
  // =====================================
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this group?"
    );

    if (!confirmDelete) return;

    try {
      await apiRequest(`/groups/${encodeURIComponent(id)}`, {
        method: "DELETE",
        includeAuth: true,
      });

      toast.success("Group deleted successfully");

      await fetchGroups();
    } catch (error) {
      console.error("Delete Group Error:", error);
      toast.error(error.message || "Failed to delete group");
    }
  };

  // =====================================
  // SEARCH GROUPS
  // =====================================
  const filteredGroups = groups.filter((group) => {
    const searchText = search.toLowerCase();

    return (
      group.name?.toLowerCase().includes(searchText) ||
      group.description?.toLowerCase().includes(searchText) ||
      (group.categoryId?.name || "")
        .toLowerCase()
        .includes(searchText)
    );
  });

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">

      {/* PAGE HEADER */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            Group Management
          </h1>

          <p className="mt-1 text-sm text-gray-600">
            Create and manage your product groups.
          </p>
        </div>

        <button
          onClick={handleAdd}
          className="flex items-center justify-center gap-2 rounded-lg bg-black px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-700"
        >
          <Plus size={20} />
          Add Group
        </button>
      </div>

      {/* GROUP SUMMARY */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-gray-100 p-3">
              <Layers size={24} />
            </div>

            <div>
              <p className="text-sm text-gray-500">Total Groups</p>
              <h2 className="text-2xl font-bold text-gray-900">
                {groups.length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-3 text-green-700">
              <Tag size={24} />
            </div>

            <div>
              <p className="text-sm text-gray-500">Active Groups</p>
              <h2 className="text-2xl font-bold text-gray-900">
                {groups.filter((g) => g.status === "Active").length}
              </h2>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-red-100 p-3 text-red-700">
              <Layers size={24} />
            </div>

            <div>
              <p className="text-sm text-gray-500">Inactive Groups</p>
              <h2 className="text-2xl font-bold text-gray-900">
                {groups.filter((g) => g.status === "Inactive").length}
              </h2>
            </div>
          </div>
        </div>

      </div>

      {/* ADD / EDIT FORM */}
      {showForm && (
        <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">

          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">
              {editId ? "Edit Group" : "Create New Group"}
            </h2>

            <button
              onClick={resetForm}
              type="button"
              className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            >
              <X size={22} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* GROUP NAME */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Group Name *
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter group name"
                minLength={2}
                maxLength={100}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-black"
              />
            </div>

            {/* DESCRIPTION */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Description *
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter group description"
                rows={4}
                maxLength={500}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-black"
              />

              <p className="mt-1 text-right text-xs text-gray-500">
                {formData.description.length}/500 characters
              </p>
            </div>

            {/* CATEGORY */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Select Category
              </label>

              <select
                name="categoryId"
                value={formData.categoryId}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-black"
              >
                <option value="">No Category</option>

                {categories.map((category) => (
                  <option
                    key={category._id}
                    value={category._id}
                  >
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* IMAGE URL */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Group Image URL / Path
              </label>

              <input
                type="text"
                name="image"
                value={formData.image}
                onChange={handleChange}
                placeholder="Enter image URL or path"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-black"
              />

              {formData.image && (
                <div className="mt-3">
                  <p className="mb-2 text-sm text-gray-500">
                    Image Preview
                  </p>

                  <Image
                    src={resolveAssetUrl(formData.image)}
                    alt="Group preview"
                    width={112}
                    height={112}
                    unoptimized
                    className="h-28 w-28 rounded-lg border border-gray-200 object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}
            </div>

            {/* STATUS */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Status
              </label>

              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-black"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            {/* FORM BUTTONS */}
            <div className="flex flex-wrap gap-3 pt-2">

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-black px-6 py-3 font-semibold text-white transition hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Plus size={18} />
                    {editId ? "Update Group" : "Create Group"}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-100"
              >
                Cancel
              </button>

            </div>
          </form>
        </div>
      )}

      {/* SEARCH BAR */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">

        <div className="relative flex-1">
          <Search
            size={20}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search group by name, description or category..."
            className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 outline-none focus:border-black"
          />
        </div>

        <button
          onClick={() => { setLoading(true); fetchGroups(); }}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-100"
        >
          <RefreshCw size={18} />
          Refresh
        </button>

      </div>

      {/* GROUP TABLE */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

        <div className="overflow-x-auto">

          <table className="w-full min-w-[850px] text-left">

            <thead className="bg-gray-100">
              <tr>
                <th className="px-5 py-4 text-sm font-semibold text-gray-700">
                  Image
                </th>

                <th className="px-5 py-4 text-sm font-semibold text-gray-700">
                  Group Name
                </th>

                <th className="px-5 py-4 text-sm font-semibold text-gray-700">
                  Description
                </th>

                <th className="px-5 py-4 text-sm font-semibold text-gray-700">
                  Category
                </th>

                <th className="px-5 py-4 text-sm font-semibold text-gray-700">
                  Status
                </th>

                <th className="px-5 py-4 text-center text-sm font-semibold text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">

              {loading ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-gray-500">
                    Loading groups...
                  </td>
                </tr>
              ) : filteredGroups.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center">

                    <div className="flex flex-col items-center">
                      <Layers size={40} className="mb-3 text-gray-300" />

                      <p className="font-semibold text-gray-600">
                        No groups found
                      </p>

                      <p className="mt-1 text-sm text-gray-400">
                        Add a new group to get started.
                      </p>
                    </div>

                  </td>
                </tr>
              ) : (
                filteredGroups.map((group) => (
                  <tr
                    key={group._id}
                    className="transition hover:bg-gray-50"
                  >

                    {/* IMAGE */}
                    <td className="px-5 py-4">
                      {group.image ? (
                        <Image
                          src={resolveAssetUrl(group.image)}
                          alt={group.name || "Group"}
                          width={48}
                          height={48}
                          unoptimized
                          className="h-12 w-12 rounded-lg border border-gray-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                          <ImageIcon size={22} />
                        </div>
                      )}
                    </td>

                    {/* NAME */}
                    <td className="px-5 py-4">
                      <span className="font-semibold text-gray-900">
                        {group.name}
                      </span>
                    </td>

                    {/* DESCRIPTION */}
                    <td className="max-w-[220px] px-5 py-4">
                      <p className="truncate text-sm text-gray-600">
                        {group.description}
                      </p>
                    </td>

                    {/* CATEGORY */}
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {group.categoryId?.name || "No Category"}
                    </td>

                    {/* STATUS */}
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          group.status === "Active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {group.status}
                      </span>
                    </td>

                    {/* ACTIONS */}
                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-2">

                        <button
                          onClick={() => handleEdit(group)}
                          title="Edit Group"
                          className="rounded-lg bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                        >
                          <Pencil size={18} />
                        </button>

                        <button
                          onClick={() => handleDelete(group._id)}
                          title="Delete Group"
                          className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                        >
                          <Trash2 size={18} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}

            </tbody>
          </table>

        </div>

        {/* TABLE FOOTER */}
        <div className="border-t border-gray-200 px-5 py-4">
          <p className="text-sm text-gray-500">
            Showing {filteredGroups.length} of {groups.length} groups
          </p>
        </div>

      </div>

    </div>
  );
}
