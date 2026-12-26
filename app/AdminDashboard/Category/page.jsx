"use client";

import { useEffect, useState } from "react";
import { Search, Tags, Plus, Pencil, Trash2, X, AlertTriangle } from "lucide-react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

export default function CategoryPage() {
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await apiRequest("/categories", { method: "GET" });
        const list = Array.isArray(response?.categories)
          ? response.categories
          : Array.isArray(response?.data?.categories)
          ? response.data.categories
          : null;
        if (!list) throw new Error("Invalid categories response.");
        if (mounted) setCategories(list);
      } catch (err) {
        if (mounted) setError(err.message || "Unable to load categories.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchCategories();
    return () => { mounted = false; };
  }, []);

  const filteredCategories = categories.filter((category) =>
    `${category.name} ${category.description || ""}`.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async () => {
    if (!selectedCategory?._id || deleting) return;
    try {
      setDeleting(true);
      setDeleteError("");
      await apiRequest(`/categories/${encodeURIComponent(selectedCategory._id)}`, { method: "DELETE", includeAuth: true });
      setCategories((items) => items.filter((item) => item._id !== selectedCategory._id));
      setSelectedCategory(null);
    } catch (err) {
      setDeleteError(err.message || "Unable to delete this category.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
          <p className="mt-2 text-gray-600">Organize and manage product categories.</p>
        </div>
        <button type="button" onClick={() => router.push("/AdminDashboard/Category/CreateCategory")} className="flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-white hover:bg-blue-800">
          <Plus size={18} /> Add Category
        </button>
      </div>

      <div className="rounded-xl bg-white p-4 shadow-sm sm:p-6">
        <div className="relative mb-5 max-w-sm">
          <Search size={18} className="absolute left-3 top-3 text-gray-400" />
          <input type="search" placeholder="Search categories..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-lg border py-2 pl-10 pr-3 outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600"><tr><th className="p-3">Category Name</th><th className="p-3">Description</th><th className="p-3">Action</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={3} className="p-6 text-center text-gray-500">Loading categories...</td></tr>
                : error ? <tr><td colSpan={3} className="p-6 text-center text-red-600">{error}</td></tr>
                : filteredCategories.length ? filteredCategories.map((category) => (
                  <tr key={category._id} className="border-b">
                    <td className="p-3">{category.name}</td>
                    <td className="p-3">{category.description || "—"}</td>
                    <td className="p-3"><div className="flex items-center gap-2">
                      <button type="button" title="Edit category" aria-label={`Edit ${category.name}`} onClick={() => router.push(`/AdminDashboard/Category/Edit/${encodeURIComponent(category._id)}`)} className="rounded-md p-2 text-blue-700 hover:bg-blue-50"><Pencil size={17} /></button>
                      <button type="button" title="Delete category" aria-label={`Delete ${category.name}`} onClick={() => { setDeleteError(""); setSelectedCategory(category); }} className="rounded-md p-2 text-red-600 hover:bg-red-50"><Trash2 size={17} /></button>
                    </div></td>
                  </tr>
                )) : <tr><td colSpan={3} className="p-6 text-center text-gray-500">No categories to display.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex items-center gap-2 text-sm text-gray-500"><Tags size={18} /> Total categories: {categories.length}</div>
      </div>

      {selectedCategory && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => !deleting && setSelectedCategory(null)}>
        <div role="dialog" aria-modal="true" aria-labelledby="delete-category-title" className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl" onClick={(event) => event.stopPropagation()}>
          <div className="mb-4 flex items-start justify-between">
            <div className="flex items-center gap-3"><span className="rounded-full bg-red-100 p-2 text-red-600"><AlertTriangle size={20} /></span><h2 id="delete-category-title" className="text-lg font-semibold">Delete Category</h2></div>
            <button type="button" aria-label="Close" disabled={deleting} onClick={() => setSelectedCategory(null)} className="rounded p-1 text-gray-500 hover:bg-gray-100"><X size={19} /></button>
          </div>
          <p className="text-gray-600">Are you sure want to delete this category</p>
          {deleteError && <p className="mt-3 text-sm text-red-600">{deleteError}</p>}
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" disabled={deleting} onClick={() => setSelectedCategory(null)} className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50">No</button>
            <button type="button" disabled={deleting} onClick={handleDelete} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60">{deleting ? "Deleting..." : "Yes"}</button>
          </div>
        </div>
      </div>}
    </section>
  );
}
