import { useState } from "react";
import { ShieldCheck, Plus } from "lucide-react";
import PageHeader from "../../components/PageHeader/PageHeader";
import Modal from "../../components/Modal/Modal";
import { roles as roleSeed } from "../../data/roles";
import "./Roles.css";

const initialForm = {
  title: "",
  department: "Operations",
  description: "",
  permissions: []
};

export default function Roles({ rolesList, setRolesList }) {
  const rows = rolesList || roleSeed;
  const setRows = setRolesList || (() => {});
  const [activeRole, setActiveRole] = useState(rows[0]?.title || "Front Desk");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialForm);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const newRole = {
      title: form.title || "New Role",
      department: form.department,
      description: form.description || "Newly added role",
      permissions: form.permissions.length ? form.permissions : ["Manage Access"]
    };

    setRows((prev) => [newRole, ...prev]);
    setActiveRole(newRole.title);
    setForm(initialForm);
    setOpen(false);
  };

  return (
    <div className="page-shell">
      <PageHeader
        title="Roles & Permissions"
        subtitle="Assign responsibilities and define operational access clearly."
        icon={ShieldCheck}
        actions={[
          <button key="add" className="button button--primary" type="button" onClick={() => setOpen(true)}>
            <Plus size={16} /> Add Role
          </button>
        ]}
      />

      <div className="roles-layout">
        <div className="roles-list">
          {rows.map((role) => (
            <button key={role.title} className={`role-card ${activeRole === role.title ? "role-card--active" : ""}`} type="button" onClick={() => setActiveRole(role.title)}>
              <h3>{role.title}</h3>
              <p>{role.department}</p>
              <span>{role.permissions.length} permissions</span>
            </button>
          ))}
        </div>

        <div className="role-detail-card">
          {rows.filter((role) => role.title === activeRole).map((role) => (
            <div key={role.title}>
              <h3>{role.title}</h3>
              <p>{role.description}</p>
              <div className="permission-list">
                {role.permissions.map((permission) => <span key={permission}>{permission}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal open={open} title="Add Role" onClose={() => setOpen(false)}>
        <form className="form-stack" onSubmit={handleSubmit}>
          <div className="form-row">
            <label className="field"><span>Role Name</span><input name="title" value={form.title} onChange={handleChange} required /></label>
            <label className="field"><span>Department</span><select name="department" value={form.department} onChange={handleChange}><option>Operations</option><option>Reception</option><option>Administration</option></select></label>
          </div>
          <label className="field"><span>Description</span><textarea name="description" value={form.description} onChange={handleChange} rows="3" /></label>
          <label className="field"><span>Permissions</span><input name="permissions" value={form.permissions.join(", ")} onChange={(event) => setForm((prev) => ({ ...prev, permissions: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) }))} /></label>
          <div className="form-actions">
            <button className="button button--ghost" type="button" onClick={() => setOpen(false)}>Cancel</button>
            <button className="button button--primary" type="submit">Save Role</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
