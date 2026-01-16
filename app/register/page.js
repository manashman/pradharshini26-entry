"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import QRCode from "qrcode";
import { v4 as uuidv4 } from "uuid";

export default function RegisterPage() {
  const [form, setForm] = useState({});
  const [qr, setQr] = useState(null);
  const [ticketId, setTicketId] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Duplicate check
    const { data: existing } = await supabase
      .from("audience_entries")
      .select("id")
      .eq("phone", form.phone)
      .maybeSingle();

    if (existing) {
      alert("You have already registered.");
      setLoading(false);
      return;
    }

    // Generate ticket + QR
    const ticket = `ZHG25-${uuidv4().slice(0, 6).toUpperCase()}`;
    const qrUrl = await QRCode.toDataURL(
      `${window.location.origin}/verify/${ticket}`
    );

    // ✅ Convert base64 QR to Blob (browser-safe)
const res = await fetch(qrUrl);
const qrBlob = await res.blob();

const fileName = `${ticket}.png`;

// ✅ Upload to Supabase Storage
const { error: uploadError } = await supabase.storage
  .from("qrs")
  .upload(fileName, qrBlob, {
    contentType: "image/png",
    upsert: true
  });

if (uploadError) {
  console.error("QR upload failed:", uploadError);
}

// ✅ Get public URL
const { data: publicUrlData } = supabase
  .storage
  .from("qrs")
  .getPublicUrl(fileName);

const qrPublicUrl = publicUrlData.publicUrl;



 // insert into DB
const { error } = await supabase.from("audience_entries").insert({
  ticket_id: ticket,
  phone: form.phone,
  email: form.email,
  name: form.name,
  college: form.college,
  date: form.date
});

if (error) {
  alert("Registration failed");
  setLoading(false);
  return;
}

// 📧 SEND EMAIL (RIGHT HERE)

console.log("EMAIL QR URL:", qrPublicUrl);

await fetch("/api/email", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    email: form.email,
    name: form.name,
    date: form.date,
    qr: qrPublicUrl
  })
});

// ✅ now show QR on screen
setTicketId(ticket);
setQr(qrPublicUrl);
setLoading(false);

try {
  await fetch("/api/email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: form.email,
      name: form.name,
      date: form.date,
      qr: qrUrl
    })
  });
} catch (e) {
  console.error("Email failed, continuing anyway");
}

  };
console.log("QR VALUE:", qr);

  return (
  <div
    style={{
      minHeight: "100vh",
      backgroundColor: "#f1f3f4",
      display: "flex",
      justifyContent: "center",
      paddingTop: 40,
      fontFamily: "Arial, sans-serif"
    }}
  >
    <div
      style={{
        width: "100%",
        maxWidth: 520,
        backgroundColor: "#ffffff",
        padding: 32,
        borderRadius: 8,
        boxShadow: "0 1px 3px rgba(0,0,0,0.15)"
      }}
    >
      {!qr && (
        <>
          <h2 style={{ marginBottom: 8 }}>
            Zhagaram – Audience Entry
          </h2>

          <p style={{ color: "#5f6368", marginBottom: 24 }}>
            Please fill the details below to get your entry QR.
          </p>

          <form style={{ display: "flex", flexDirection: "column", gap: 18 }} onSubmit={submit}>
            {[
              { label: "Full Name", type: "text", key: "name" },
              { label: "College Name", type: "text", key: "college" },
              { label: "Phone Number", type: "text", key: "phone" },
              { label: "Email Address", type: "email", key: "email" }
            ].map(field => (
              <div key={field.key}>
                <label style={{ fontSize: 14, color: "#202124" }}>
                  {field.label}
                </label>
                <input
                  required
                  type={field.type}
                  onChange={e => setForm({ ...form, [field.key]: e.target.value })}
                  style={{
                    width: "100%",
                    marginTop: 6,
                    padding: "10px 12px",
                    borderRadius: 4,
                    border: "1px solid #dadce0",
                    fontSize: 14
                  }}
                />
              </div>
            ))}

            <div>
              <label style={{ fontSize: 14 }}>Date of Attendance</label>
              <input
                type="date"
                required
                onChange={e => setForm({ ...form, date: e.target.value })}
                style={{
                  width: "100%",
                  marginTop: 6,
                  padding: "10px 12px",
                  borderRadius: 4,
                  border: "1px solid #dadce0"
                }}
              />
            </div>

            <button
              disabled={loading}
              style={{
                marginTop: 10,
                width: "120px",
                padding: "10px",
                backgroundColor: "#1a73e8",
                color: "#fff",
                border: "none",
                borderRadius: 4,
                fontSize: 14,
                cursor: "pointer"
              }}
            >
              {loading ? "Submitting…" : "Submit"}
            </button>
          </form>
        </>
      )}

      {qr && (
        <div>
          <h2 style={{ color: "#188038" }}>
            Response recorded
          </h2>

          <p style={{ color: "#202124", marginTop: 10 }}>
            Your entry has been successfully registered.
          </p>

          <p style={{ marginTop: 16, color: "#d93025", fontWeight: "bold" }}>
            Please take a screenshot of the QR below.
          </p>

          {qr && (
            <img
              src={qr}
              alt="Entry QR"
              style={{
                marginTop: 20,
                width: 220,
                border: "1px solid #dadce0",
                padding: 8
              }}
            />
          )}

          <p style={{ marginTop: 16, fontSize: 14 }}>
            Ticket ID: <b>{ticketId}</b>
          </p>

          <p style={{ marginTop: 10, fontSize: 13, color: "#5f6368" }}>
            A copy of this QR has also been sent to your email.
          </p>
        </div>
      )}
    </div>
  </div>
);

}
