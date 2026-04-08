"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Lead {
  id: string;
  name: string;
  email: string;
  message: string;
  ai_response: string;
  status: "Hot" | "Warm" | "Cold";
  created_at: string;
}

const statusStyles: Record<Lead["status"], string> = {
  Hot: "bg-green-100 text-green-700",
  Warm: "bg-yellow-100 text-yellow-700",
  Cold: "bg-gray-100 text-gray-600",
};

export default function LeadTable({ leads: initialLeads }: { leads: Lead[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [deleting, setDeleting] = useState(false);

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (selected.size === initialLeads.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(initialLeads.map((l) => l.id)));
    }
  }

  async function handleDelete() {
    if (selected.size === 0) return;
    setDeleting(true);

    await fetch("/api/leads/delete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: Array.from(selected) }),
    });

    setSelected(new Set());
    setDeleting(false);
    router.refresh();
  }

  if (initialLeads.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
        <p className="text-gray-400">No leads yet. Submit one to get started.</p>
      </div>
    );
  }

  return (
    <div>
      {selected.size > 0 && (
        <div className="mb-4 flex items-center gap-3 rounded-lg bg-red-50 border border-red-200 px-4 py-2.5">
          <span className="text-sm text-red-700">
            {selected.size} lead{selected.size !== 1 ? "s" : ""} selected
          </span>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="ml-auto rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
          >
            {deleting ? "Deleting..." : "Delete Selected"}
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-4 py-3 w-10">
                  <input
                    type="checkbox"
                    checked={selected.size === initialLeads.length && initialLeads.length > 0}
                    onChange={toggleAll}
                    className="h-4 w-4 rounded border-gray-300 accent-blue-600"
                  />
                </th>
                <th className="px-4 py-3 font-medium text-gray-600">Name</th>
                <th className="px-4 py-3 font-medium text-gray-600">Email</th>
                <th className="px-4 py-3 font-medium text-gray-600">Message</th>
                <th className="px-4 py-3 font-medium text-gray-600">AI Response</th>
                <th className="px-4 py-3 font-medium text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {initialLeads.map((lead) => (
                <tr
                  key={lead.id}
                  className={`hover:bg-gray-50 transition-colors ${selected.has(lead.id) ? "bg-blue-50" : ""}`}
                >
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selected.has(lead.id)}
                      onChange={() => toggleOne(lead.id)}
                      className="h-4 w-4 rounded border-gray-300 accent-blue-600"
                    />
                  </td>
                  <td className="px-4 py-3 font-medium whitespace-nowrap">{lead.name}</td>
                  <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{lead.email}</td>
                  <td className="px-4 py-3 text-gray-600 max-w-[200px] truncate">{lead.message}</td>
                  <td className="px-4 py-3 text-gray-600 max-w-[300px] whitespace-normal">{lead.ai_response}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[lead.status]}`}
                    >
                      {lead.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
