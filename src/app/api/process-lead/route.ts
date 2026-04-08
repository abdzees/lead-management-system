import { NextResponse } from "next/server";
import { addLead } from "@/lib/store";
import { processLeadWithAI } from "@/lib/ai-service";

export async function POST(request: Request) {
  const body = await request.json();
  const { name, email, message } = body;

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: "name, email, and message are required" },
      { status: 400 }
    );
  }

  const result = await processLeadWithAI(name, email, message);

  addLead({
    name,
    email,
    message,
    ai_response: result.response,
    status: result.status,
  });

  return NextResponse.json(result);
}
