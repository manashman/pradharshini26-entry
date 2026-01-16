"use client";

import { useState } from "react";

export default function VerifyPage({ params }) {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const verifyTicket = async () => {
    setLoading(true);

    const res = await fetch("/api/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketId: params.ticketId })
    });

    const data = await res.json();
    setResult(data);
    setLoading(false);
  };

  return (
    <div style={{ padding: 30, textAlign: "center" }}>
      <h2>Ticket ID</h2>
      <p>{params.ticketId}</p>

      {!result && (
        <button
          onClick={verifyTicket}
          disabled={loading}
          style={{
            padding: "15px 25px",
            fontSize: 18,
            cursor: "pointer"
          }}
        >
          {loading ? "Checking…" : "VERIFY ENTRY"}
        </button>
      )}

      {result?.status === "allowed" && (
        <div style={{ color: "green", marginTop: 20 }}>
          <h1>✅ ENTRY ALLOWED</h1>
          <p><b>Name:</b> {result.name}</p>
          <p><b>College:</b> {result.college}</p>
        </div>
      )}

      {result?.status === "invalid_or_used" && (
        <div style={{ color: "red", marginTop: 20 }}>
          <h1>❌ DUPLICATE / INVALID ENTRY</h1>
        </div>
      )}

      {result?.status === "error" && (
        <div style={{ color: "red", marginTop: 20 }}>
          <h1>❌ ERROR VERIFYING TICKET</h1>
        </div>
      )}
    </div>
  );
}
