import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { getErrorMessage } from "../api";

const empty = { companyName: "", adminName: "", email: "", mobile: "", password: "" };
const labels = { companyName: "Company name", adminName: "Admin name", email: "Admin email", mobile: "Admin mobile", password: "Password" };

function AdminCompanies() {
  const [companies, setCompanies] = useState([]);
  const [salons, setSalons] = useState([]);
  const [form, setForm] = useState(empty);

  function load() {
    Promise.all([api.get("/admin/companies"), api.get("/admin/salons")])
      .then(([c, s]) => {
        setCompanies(c.data.data);
        setSalons(s.data.data);
      })
      .catch((error) => toast.error(getErrorMessage(error)));
  }

  useEffect(load, []);

  async function run(request) {
    try {
      const res = await request;
      toast.success(res.data.message);
      load();
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error));
      return false;
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (await run(api.post("/admin/companies", form))) setForm(empty);
  }

  return (
    <div>
      <h1>Companies</h1>
      <form className="card" onSubmit={handleSubmit}>
        <h3>Add company admin</h3>
        {Object.keys(empty).map((key) => (
          <label key={key}>{labels[key]}
            <input required type={key === "password" ? "password" : key === "email" ? "email" : "text"} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
          </label>
        ))}
        <button className="btn">Add Admin</button>
      </form>

      {companies.map((c) => <p key={c._id}><strong>{c.name}</strong> <span className="grey small">{c.admins.join(", ")}</span></p>)}

      <h3>Assign salons to companies</h3>
      {salons.map((salon) => (
        <p key={salon._id} className="row">
          <span>{salon.name}</span>
          <select className="inline-input" aria-label={"Company of " + salon.name} value={salon.company || ""} onChange={(e) => run(api.put("/admin/salons/" + salon._id + "/company", { companyId: e.target.value }))}>
            <option value="">No company</option>
            {companies.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </p>
      ))}
    </div>
  );
}

export default AdminCompanies;
