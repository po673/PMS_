import { useState } from "react";
import { Receipt, Plus, Search } from "lucide-react";
import PageHeader from "../../components/PageHeader/PageHeader";
import StatusBadge from "../../components/StatusBadge/StatusBadge";
import { expenses } from "../../data/expenses";
import "./Expenses.css";

export default function Expenses() {
  const [query, setQuery] = useState("");

  const filtered = expenses.filter((item) => {
    const haystack = `${item.category} ${item.expenseName} ${item.vendor}`.toLowerCase();
    return haystack.includes(query.toLowerCase());
  });

  return (
    <div className="page-shell">
      <PageHeader
        title="Expenses"
        subtitle="Track vendor payments, invoices and outstanding items."
        icon={Receipt}
        actions={[
          <button key="add" className="button button--primary" type="button">
            <Plus size={16} /> Add Expense
          </button>
        ]}
      />

      <div className="card card--surface">
        <div className="toolbar">
          <label className="field field--search">
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search expense" />
          </label>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Expense Name</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Vendor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.invoiceNumber}>
                  <td>{item.category}</td>
                  <td>{item.expenseName}</td>
                  <td>{item.date}</td>
                  <td>₹{item.amount.toLocaleString()}</td>
                  <td>{item.vendor}</td>
                  <td><StatusBadge status={item.status} tone={item.status === "Paid" ? "ok" : "neutral"} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
