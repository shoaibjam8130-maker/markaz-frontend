"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AlignLeft, ArrowLeft, Loader2, Save, Tag } from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function EditCategoryPage() {
  const { id } = useParams();
  const router = useRouter();
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadCategory = useCallback(async () => {
    try {
      const response = await apiRequest(`/categories/${encodeURIComponent(id)}`, { method: "GET" });
      const category = response?.category || response?.data?.category;
      if (!category) throw new Error("Category not found.");
      setFormData({ name: category.name || "", description: category.description || "" });
    } catch (err) {
      setError(err.message || "Unable to load category.");
    } finally {
      setLoading(false);
    }
  }, [id]);
  const fetchCategory = useCallback(() => {
    loadCategory();
  }, [loadCategory]);

  useEffect(() => {
    const run = () => {
      if (id) fetchCategory();
    };
    run();
  }, [id, fetchCategory]);

  const handleChange = (event) => setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    const name = formData.name.trim();
    const description = formData.description.trim();
    if (!name) { setError("Please enter category name."); return; }
    if (name.length > 100) { setError("Category name cannot exceed 100 characters."); return; }
    if (description.length > 1000) { setError("Description cannot exceed 1000 characters."); return; }
    try {
      setSaving(true);
      setError("");
      await apiRequest(`/categories/${encodeURIComponent(id)}`, {
        method: "PUT",
        data: { name, description },
        includeAuth: true,
        successMessage: "Category updated successfully!",
      });
      router.push("/AdminDashboard/Category");
    } catch (err) {
      setError(err.message || "Unable to update category.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/AdminDashboard/Category" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"><ArrowLeft size={18} /> Back to Categories</Link>
        <div className="mb-6"><h1 className="text-2xl font-bold text-slate-900">Edit Category</h1><p className="mt-1 text-sm text-slate-500">Update this category’s details.</p></div>
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-5"><h2 className="text-lg font-semibold text-slate-800">Category Information</h2></div>
          {loading ? <div className="p-8 text-center text-slate-500">Loading category...</div> : (
            <form onSubmit={handleSubmit}>
              <div className="space-y-6 p-6">
                {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
                <div>
                  <label htmlFor="name" className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"><Tag size={16} /> Category Name <span className="text-red-500">*</span></label>
                  <input id="name" name="name" value={formData.name} onChange={handleChange} required maxLength={100} disabled={saving} className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100" />
                </div>
                <div>
                  <label htmlFor="description" className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"><AlignLeft size={16} /> Description</label>
                  <textarea id="description" name="description" value={formData.description} onChange={handleChange} rows={5} maxLength={1000} disabled={saving} className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100" />
                </div>
              </div>
              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-5 sm:flex-row">
                <Link href="/AdminDashboard/Category" aria-disabled={saving} className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100">Cancel</Link>
                <button type="submit" disabled={saving || !formData.name.trim()} className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">{saving ? <><Loader2 size={18} className="animate-spin" /> Saving...</> : <><Save size={18} /> Save Changes</>}</button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
