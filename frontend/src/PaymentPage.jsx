import { useState } from "react";
import "./payment-orders.css";

// Spec: "Select Payment Method" -> Pay Now (full) / Pay Advance (50%) -> Agree.
export const ADVANCE_PERCENT = 50;

// TODO: replace with your real backend call / payment gateway.
async function submitPayment(payload) {
  // e.g. const res = await fetch("http://localhost:5000/api/payments", {
  //   method: "POST", headers: { "Content-Type": "application/json" },
  //   body: JSON.stringify(payload) });
  // if (!res.ok) throw new Error("Payment failed");
  // return res.json();
  await new Promise((r) => setTimeout(r, 800)); // fake delay
  return { ok: true, ...payload };
}

export default function PaymentPage({ total = 0, appointmentId, onPaid, onBack }) {
  const [method, setMethod] = useState("now");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const advance = Math.round((total * ADVANCE_PERCENT) / 100);
  const payable = method === "now" ? total : advance;
  const remaining = total - payable;

  async function handleAgree() {
    if (!navigator.onLine) return setMsg({ type: "er", text: "E001: Mobile not connected to internet" });
    setBusy(true);
    setMsg(null);
    try {
      const result = await submitPayment({ appointmentId, method, amount: payable, remaining });
      setMsg({ type: "ok", text: "MSG03: You have successfully placed the order regarding your appointment" });
      onPaid?.(result);
    } catch {
      setMsg({ type: "er", text: "Payment failed. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="po-page">
      <header className="po-head">
        {onBack && <button aria-label="Back" onClick={onBack}>‹</button>}
        <h1>Select payment method</h1>
      </header>

      <div className="po-methods" role="radiogroup" aria-label="Payment method">
        <button role="radio" aria-checked={method === "now"} className={method === "now" ? "on" : ""} onClick={() => setMethod("now")}>
          <b>Pay Now</b><span>Rs {total}</span>
        </button>
        <button role="radio" aria-checked={method === "advance"} className={method === "advance" ? "on" : ""} onClick={() => setMethod("advance")}>
          <b>Pay Advance</b><span>Rs {advance}</span>
        </button>
      </div>

      {method === "advance" && (
        <p className="po-note">MSG01: You should pay the remaining Rs {remaining} after the service is completed.</p>
      )}

      <button className="po-btn" disabled={busy || total <= 0} onClick={handleAgree}>
        {busy ? "Processing..." : `Agree and pay Rs ${payable}`}
      </button>
      {msg && <p className={`po-msg ${msg.type}`}>{msg.text}</p>}
    </section>
  );
}
