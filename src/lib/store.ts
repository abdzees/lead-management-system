import fs from "fs";
import path from "path";

export interface Lead {
  id: string;
  name: string;
  email: string;
  message: string;
  ai_response: string;
  status: "Hot" | "Warm" | "Cold";
  created_at: string;
}

const DATA_FILE = path.join(process.cwd(), "leads.json");

function readLeads(): Lead[] {
  try {
    const raw = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function writeLeads(leads: Lead[]): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(leads, null, 2));
}

export function addLead(data: Omit<Lead, "id" | "created_at">): Lead {
  const leads = readLeads();
  const lead: Lead = {
    ...data,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };
  leads.push(lead);
  writeLeads(leads);
  return lead;
}

export function getAllLeads(): Lead[] {
  return readLeads().sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export function deleteLeads(ids: string[]): void {
  const leads = readLeads().filter((l) => !ids.includes(l.id));
  writeLeads(leads);
}
