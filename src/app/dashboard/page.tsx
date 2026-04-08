import { getAllLeads } from "@/lib/store";
import LeadTable from "./lead-table";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const leads = getAllLeads();

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Lead Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {leads.length} lead{leads.length !== 1 ? "s" : ""} captured
          </p>
        </div>
        <a
          href="/"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 transition-colors"
        >
          + New Lead
        </a>
      </div>

      <LeadTable leads={leads} />
    </main>
  );
}
