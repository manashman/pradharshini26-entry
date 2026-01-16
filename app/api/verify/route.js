import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export async function POST(req) {
  const { ticketId } = await req.json();

  const { data, error } = await supabase
    .from("audience_entries")
    .update({
      status: "used",
      used_at: new Date()
    })
    .eq("ticket_id", ticketId)
    .eq("status", "unused")
    .select();

  if (error) {
    return NextResponse.json({ status: "error" }, { status: 500 });
  }

  if (data.length === 0) {
    return NextResponse.json({ status: "invalid_or_used" });
  }

  return NextResponse.json({
    status: "allowed",
    name: data[0].name,
    college: data[0].college
  });
}
