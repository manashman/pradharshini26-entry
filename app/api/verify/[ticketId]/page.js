"use client";

import { useEffect, useState } from "react";

export default function VerifyPage({ params }) {
  const [result, setResult] = useState("checking");

  useEffect(() => {
    fetch("/api/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketId: params.ticketId })
    })
      .then(res => res.json())
      .then(data => setResult(data));
  }, [params.ticketId]);

  if (result === "checking") return <h1>Checking ticket…</h1>;

  if (result.status === "allowed") {
    return (
  <div
    style={{
      minHeight: "100vh",
      backgroundColor: "#f1f3f4",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      fontFamily: "Arial, sans-serif"
    }}
  >
    <div
      style={{
        backgroundColor: "#ffffff",
        padding: 40,
        width: "100%",
        maxWidth: 480,
        borderRadius: 8,
        boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
        textAlign: "center"
      }}
    >
      <h3 style={{ marginBottom: 8 }}>Entry Verification</h3>
      <p style={{ fontSize: 13, color: "#5f6368", marginBottom: 24 }}>
        Ticket ID: {params.ticketId}
      </p>

      {!result && (
        <button
          onClick={verifyTicket}
          disabled={loading}
          style={{
            padding: "12px 28px",
            fontSize: 16,
            backgroundColor: "#1a73e8",
            color: "#fff",
            border: "none",
            borderRadius: 4,
            cursor: "pointer"
          }}
        >
          {loading ? "Verifying…" : "Verify Entry"}
        </button>
      )}

      {result?.status === "allowed" && (
        <div style={{ marginTop: 30, color: "#188038" }}>
          <h2>Entry Allowed</h2>
          <p>{result.name}</p>
          <p style={{ fontSize: 14 }}>{result.college}</p>
        </div>
      )}

      {result?.status === "invalid_or_used" && (
        <div style={{ marginTop: 30, color: "#d93025" }}>
          <h2>Duplicate / Invalid Entry</h2>
        </div>
      )}
    </div>
  </div>
);

  }

  return (
    <div style={{ color: "red" }}>
      <h1>❌ INVALID / DUPLICATE ENTRY</h1>
    </div>
  );
}
