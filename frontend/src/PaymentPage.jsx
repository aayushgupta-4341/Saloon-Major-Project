import { useEffect, useState } from "react";
import "./payment-orders.css";

const API_URL = import.meta.env.VITE_API_URL;
const TOKEN = import.meta.env.VITE_CUSTOMER_TOKEN;

export const ADVANCE_PERCENT = 50;

async function submitPayment(payload) {
  await new Promise((r) => setTimeout(r, 800));
  return { ok: true, ...payload };
}

export default function PaymentPage({ total: totalProp = 0, appointmentId, status: statusProp = "ACCEPTED", onPaid, onBack }) {
  const [method, setMethod] = useState("now");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [booking, setBooking] = useState(null);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    if (!appointmentId || !API_URL || !TOKEN) return;
    let cancelled = false;
    fetch(`${API_URL}/api/appointments/${appointmentId}`, {
      headers: { Authorization: `Bearer ${TOKEN}` },
    })
      .then((r) => r.json())
      .then((res) => {
        if (cancelled) return;
        if (res.success) setBooking(res.data);
        else setLoadError(res.error?.message || "Could not load the booking.");
      })
      .catch(() => {
        if (!cancelled) setLoadError("Could not load the booking.");
      });
    return () => { cancelled = true; };
  }, [appointmentId]);

  const total = booking ? booking.totalAmount : totalProp;
  const status = loadError ? "UNAVAILABLE" : booking ? booking.status : statusProp;

  const advance = Math.round((total * ADVANCE_PERCENT) / 100);
  const payable = method === "now" ? total : advance;
  const remaining = total - payable;

  async function handleAgree() {
    if (!navigator.onLine) return setMsg({ type: "er", text: "E001: Mobile not connected to internet" });
    setBusy(true);
    setMsg(null);
    try {
      const result = await submitPayment({ appointmentId, method, amount: payable, remaining });
      if (!result.ok) {
        setMsg({ type: "er", text: "Payment failed. Please try again." });
        return;
      }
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
      {loadError && <p className="po-note">{loadError}</p>}

      <div className="po-methods" role="radiogroup" aria-label="Payment method">
        <button role="radio" disabled={status !== "ACCEPTED"} aria-checked={method === "now"} className={method === "now" ? "on" : ""} onClick={() => setMethod("now")}>
          <b>Pay Now</b><span>Rs {total}</span>
        </button>
        <button role="radio" disabled={status !== "ACCEPTED"} aria-checked={method === "advance"} className={method === "advance" ? "on" : ""} onClick={() => setMethod("advance")}>
          <b>Pay Advance</b><span>Rs {advance}</span>
        </button>
      </div>

      {method === "advance" && status === "ACCEPTED" && (
        <>
          <p className="po-banner">You have selected pay advance method</p>
          <p className="po-note">You should pay the remaining amount after completion of the service</p>
        </>
      )}

      {status === "ACCEPTED" ? (
        <button className="po-btn" disabled={busy || total <= 0} onClick={handleAgree}>
          {busy ? "Processing..." : "Agree"}
        </button>
      ) : status === "PAID" ? (
        <p className="po-mu">This booking is already paid.</p>
      ) : (
        <p className="po-note">Payment is available only after the salon accepts your request.</p>
      )}
      {msg && <p className={`po-msg ${msg.type}`}>{msg.text}</p>}
    </section>
  );
}