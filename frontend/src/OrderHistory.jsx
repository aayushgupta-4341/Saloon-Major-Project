import "./payment-orders.css";

const LABEL = {
  PENDING: "Waiting for the salon",
  ACCEPTED: "Accepted",
  PAID: "Paid",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
  EXPIRED: "Expired",
};

const UPCOMING = ["PENDING", "ACCEPTED", "PAID"];
const PAST = ["COMPLETED", "REJECTED", "CANCELLED", "EXPIRED"];
const NO_DUE = ["PENDING", "REJECTED", "CANCELLED", "EXPIRED"];

export const SAMPLE_ORDERS = [
  { id: "a1", stylist: "Putin", services: ["Hair cut", "Hair dye"], total: 800, paid: 400, when: "24 Dec 2026, 10:30 AM", status: "PAID" },
  { id: "a4", stylist: "Anita", services: ["Manicure"], total: 600, paid: 0, when: "26 Dec 2026, 3:00 PM", status: "PENDING" },
  { id: "a2", stylist: "Henna", services: ["Head massage"], total: 300, paid: 300, when: "02 Dec 2026, 11:00 AM", status: "COMPLETED", rated: false },
  { id: "a3", stylist: "Rahul", services: ["Facial"], total: 150, paid: 150, when: "18 Nov 2026, 4:00 PM", status: "COMPLETED", rated: true },
];

function OrderCard({ o, onRate }) {
  const due = Math.max(o.total - (o.paid ?? 0), 0);
  return (
    <article className="po-card">
      <div className="po-row">
        <b>{o.stylist}</b>
        <span className={`po-tag s-${o.status}`}>{LABEL[o.status] ?? o.status}</span>
      </div>
      <p className="po-mu">{o.services.join(", ")}</p>
      <p className="po-mu">{o.when}</p>
      <p className="po-mu">
        Total Rs {o.total} · Paid Rs {o.paid ?? 0}
        {due > 0 && !NO_DUE.includes(o.status) ? ` · Due Rs ${due}` : ""}
      </p>
      {o.status === "COMPLETED" &&
        (o.rated ? <p className="po-mu">Thanks for rating</p> : <button className="po-chip" onClick={() => onRate?.(o)}>Rate stylist</button>)}
    </article>
  );
}

export default function OrderHistory({ orders = SAMPLE_ORDERS, onRate, onBack }) {
  const upcoming = orders.filter((o) => UPCOMING.includes(o.status));
  const past = orders.filter((o) => PAST.includes(o.status));
  return (
    <section className="po-page">
      <header className="po-head">
        {onBack && <button aria-label="Back" onClick={onBack}>‹</button>}
        <h1>Order history</h1>
      </header>

      <h2>Upcoming orders</h2>
      {upcoming.length ? upcoming.map((o) => <OrderCard key={o.id} o={o} />) : <p className="po-mu">No upcoming orders. Book a stylist to get started.</p>}

      <h2>Recently completed orders</h2>
      {past.length ? past.map((o) => <OrderCard key={o.id} o={o} onRate={onRate} />) : <p className="po-mu">No completed orders yet.</p>}
    </section>
  );
}