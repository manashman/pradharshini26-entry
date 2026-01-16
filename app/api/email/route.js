import { Resend } from "resend";
import { NextResponse } from "next/server";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req) {
  const { email, name, qr, date } = await req.json();

  await resend.emails.send({
    from: "Pradharshini <onboarding@resend.dev>",
    to: email,
    subject: "Your Pradharshini Entry QR",
    html: `
      <h2>Pradharshini Entry Pass</h2>
      <p>Name: ${name}</p>
      <p>Date: ${date}</p>
      <p>Please keep this QR ready at entry.</p>
      <img src="${qr}" />
    `
  });

  return NextResponse.json({ success: true });
}
