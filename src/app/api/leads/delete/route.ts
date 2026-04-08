import { NextResponse } from "next/server";
import { deleteLeads } from "@/lib/store";

export async function POST(request: Request) {
  const { ids } = await request.json();

  if (!Array.isArray(ids) || ids.length === 0) {
    return NextResponse.json({ error: "ids array is required" }, { status: 400 });
  }

  deleteLeads(ids);
  return NextResponse.json({ deleted: ids.length });
}
