// src/pages/admin/UsersAdmin.jsx
import React, { useEffect, useMemo, useState } from "react";
import { listUsers } from "../../api/admin";

export default function UsersAdmin() {
  const [role, setRole] = useState("ALL"); // ALL | CUSTOMER | SHOP
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  async function load() {
    setLoading(true);
    setErr("");
    try {
      const data = await listUsers(role === "ALL" ? undefined : role);
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setErr(e?.message || "Failed to load users");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [role]);

  const filtered = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return rows;
    return rows.filter(u =>
      (u.fullName || "").toLowerCase().includes(n) ||
      (u.email || "").toLowerCase().includes(n)
    );
  }, [rows, q]);

  return (
    <div style={{ maxWidth: 1000 }}>
      <h2>Admin · Users</h2>

      <div style={{ display:"flex", gap:8, margin:"8px 0 16px", flexWrap:"wrap", alignItems:"center" }}>
        <div style={{ display:"flex", gap:6, background:"var(--surface)", border:"1px solid var(--border)", borderRadius:10, padding:6 }}>
          <button className="btn"
            onClick={() => setRole("ALL")}
            style={{ background: role==="ALL"?"var(--primary-subtle)":"transparent", border: role==="ALL"?"1px solid var(--primary-border)":"1px solid transparent" }}
          >All</button>
          <button className="btn"
            onClick={() => setRole("CUSTOMER")}
            style={{ background: role==="CUSTOMER"?"var(--primary-subtle)":"transparent", border: role==="CUSTOMER"?"1px solid var(--primary-border)":"1px solid transparent" }}
          >Customers</button>
          <button className="btn"
            onClick={() => setRole("SHOP")}
            style={{ background: role==="SHOP"?"var(--primary-subtle)":"transparent", border: role==="SHOP"?"1px solid var(--primary-border)":"1px solid transparent" }}
          >Shop Owners</button>
        </div>

        <input
          placeholder="Search name or email…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ flex: 1, minWidth: 220, padding: "8px 10px", borderRadius: 10, border: "1px solid var(--border)" }}
        />

        <button onClick={load} className="btn">Refresh</button>
      </div>

      {err && <div style={{ color:"crimson", marginBottom:12 }}>{err}</div>}
      {loading ? <p>Loading…</p> : (
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr>
                <th style={{ textAlign:"left", padding:8, borderBottom:"1px solid #eee" }}>Name</th>
                <th style={{ textAlign:"left", padding:8, borderBottom:"1px solid #eee" }}>Email</th>
                <th style={{ textAlign:"left", padding:8, borderBottom:"1px solid #eee" }}>Role</th>
                <th style={{ textAlign:"left", padding:8, borderBottom:"1px solid #eee" }}>Status</th>
                <th style={{ textAlign:"left", padding:8, borderBottom:"1px solid #eee" }}>Created</th>
                <th style={{ textAlign:"left", padding:8, borderBottom:"1px solid #eee" }}>Last Login</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td style={{ padding:8, borderBottom:"1px solid #f5f5f5" }}>{u.fullName}</td>
                  <td style={{ padding:8, borderBottom:"1px solid #f5f5f5" }}>{u.email}</td>
                  <td style={{ padding:8, borderBottom:"1px solid #f5f5f5" }}>
                    <span style={{ padding:"2px 8px", borderRadius:999, background:"var(--primary-subtle)", border:"1px solid var(--primary-border)", fontSize:12 }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ padding:8, borderBottom:"1px solid #f5f5f5" }}>
                    {u.active ? "Active" : "Inactive"}
                  </td>
                  <td style={{ padding:8, borderBottom:"1px solid #f5f5f5", fontSize:12, color:"#666" }}>
                    {u.createdAt ? new Date(u.createdAt).toLocaleString() : "—"}
                  </td>
                  <td style={{ padding:8, borderBottom:"1px solid #f5f5f5", fontSize:12, color:"#666" }}>
                    {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "—"}
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={6} style={{ padding:12, color:"#666" }}>No users.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
