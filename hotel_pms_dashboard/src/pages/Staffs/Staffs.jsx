import { useState } from "react";
import { Contact, Plus, Search, Mail, Phone, Clock, Briefcase, Shield, Edit3, Eye, UserCheck } from "lucide-react";
import PageHeader from "../../components/PageHeader/PageHeader";
import Modal from "../../components/Modal/Modal";
import StatusBadge from "../../components/StatusBadge/StatusBadge";
import { staffs as staffSeed } from "../../data/staffs";
import "./Staffs.css";

const initialForm = {
  id: "",
  name: "",
  email: "",
  phone: "",
  role: "Front Desk",
  department: "Front Office",
  shift: "Morning (07:00 AM - 03:00 PM)",
  status: "Active"
};

export default function Staffs({ rolesList }) {
  const currentRoles = rolesList || [
    { title: "Front Desk" },
    { title: "Housekeeping" },
    { title: "Manager" },
    { title: "Security" },
  ];

  const [rows, setRows] = useState(staffSeed);
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);

  const [selectedStaff, setSelectedStaff] = useState(null);
  const [form, setForm] = useState(initialForm);

  // Multi-parameter Search & Filter
  const filtered = rows.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    const matchSearch =
      q === "" ||
      item.name?.toLowerCase().includes(q) ||
      item.id?.toLowerCase().includes(q) ||
      item.email?.toLowerCase().includes(q) ||
      item.phone?.toLowerCase().includes(q) ||
      item.role?.toLowerCase().includes(q) ||
      item.department?.toLowerCase().includes(q);

    const matchDept =
      departmentFilter === "all" ||
      item.department?.toLowerCase() === departmentFilter.toLowerCase();

    const matchStatus =
      statusFilter === "all" ||
      item.status?.toLowerCase().replace(/\s+/g, "") === statusFilter.toLowerCase().replace(/\s+/g, "");

    return matchSearch && matchDept && matchStatus;
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const openAddModal = () => {
    setForm({
      ...initialForm,
      id: `EMP-${100 + rows.length + 1}`,
      role: currentRoles[0]?.title || "Front Desk",
    });
    setAddModalOpen(true);
  };

  const openEditModal = (staffItem) => {
    setSelectedStaff(staffItem);
    setForm({ ...staffItem });
    setEditModalOpen(true);
  };

  const openViewModal = (staffItem) => {
    setSelectedStaff(staffItem);
    setViewModalOpen(true);
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    const newStaff = {
      ...form,
      name: form.name || "New Staff Member",
    };
    setRows([newStaff, ...rows]);
    setForm(initialForm);
    setAddModalOpen(false);
  };

  const handleEditSubmit = (e) => {
    e.preventDefault();
    setRows((prev) =>
      prev.map((item) => (item.id === form.id ? { ...form } : item))
    );
    setEditModalOpen(false);
  };

  return (
    <div className="page-shell staffs-page">
      <PageHeader
        title="Staff Directory & Team Roster"
        subtitle="Manage hotel personnel, department assignments, shift schedules, and operational access."
        icon={Contact}
        actions={[
          <button key="add" className="button button--primary" type="button" onClick={openAddModal}>
            <Plus size={16} /> Add Staff Member
          </button>
        ]}
      />

      {/* SEARCH & FILTER TOOLBAR */}
      <div className="card card--surface staffs-card">
        <div className="staffs-toolbar">
          <div className="staffs-search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Staff Name, Employee ID, Phone, Role or Department..."
            />
          </div>

          <div className="staffs-filter-group">
            {/* Department Filter */}
            <div className="staffs-select-box">
              <select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}>
                <option value="all">All Departments</option>
                <option value="Front Office">Front Office</option>
                <option value="Operations">Operations</option>
                <option value="Administration">Administration</option>
                <option value="Security">Security</option>
                <option value="Engineering">Engineering</option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="staffs-select-box">
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="onleave">On Leave</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        {/* STAFF DATA TABLE */}
        <div className="table-wrap table-wrap--scrollable">
          <table className="data-table staffs-table">
            <thead>
              <tr>
                <th style={{ width: "100px" }}>EMP ID</th>
                <th>STAFF MEMBER</th>
                <th>CONTACT INFO</th>
                <th>ASSIGNED ROLE</th>
                <th>DEPARTMENT</th>
                <th>SHIFT SCHEDULE</th>
                <th>STATUS</th>
                <th style={{ textAlign: "center", width: "100px" }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length > 0 ? (
                filtered.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="emp-id-tag">{item.id}</span>
                    </td>
                    <td>
                      <div className="staff-name-col">
                        <span className="staff-primary-name">{item.name}</span>
                      </div>
                    </td>
                    <td>
                      <div className="contact-col">
                        <span><Phone size={12} /> {item.phone}</span>
                        <span className="email-sub"><Mail size={12} /> {item.email || "N/A"}</span>
                      </div>
                    </td>
                    <td>
                      <span className="role-pill"><Briefcase size={12} /> {item.role}</span>
                    </td>
                    <td>
                      <span className="dept-text">{item.department}</span>
                    </td>
                    <td>
                      <span className="shift-text"><Clock size={12} /> {item.shift}</span>
                    </td>
                    <td>
                      <StatusBadge
                        status={item.status}
                        tone={item.status === "Active" ? "ok" : item.status === "On Leave" ? "warn" : "neutral"}
                      />
                    </td>
                    <td style={{ textAlign: "center" }}>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="action-icon-btn"
                          onClick={() => openViewModal(item)}
                          title="View Staff Profile"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          className="action-icon-btn"
                          onClick={() => openEditModal(item)}
                          title="Edit Staff Member"
                        >
                          <Edit3 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="no-data-cell">
                    No staff members found matching search query or department filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* VIEW PROFILE MODAL */}
      {selectedStaff && (
        <Modal
          open={viewModalOpen}
          title={`Staff Profile — ${selectedStaff.name}`}
          onClose={() => setViewModalOpen(false)}
        >
          <div className="staff-view-modal-content">
            <div className="profile-section">
              <h4><Contact size={16} /> Employee Details</h4>
              <div className="profile-grid">
                <div><span>Employee ID:</span> <strong>{selectedStaff.id}</strong></div>
                <div><span>Full Name:</span> <strong>{selectedStaff.name}</strong></div>
                <div><span>Mobile Phone:</span> <strong>{selectedStaff.phone}</strong></div>
                <div><span>Email Address:</span> <strong>{selectedStaff.email}</strong></div>
                <div><span>Assigned Role:</span> <strong>{selectedStaff.role}</strong></div>
                <div><span>Department:</span> <strong>{selectedStaff.department}</strong></div>
                <div><span>Shift Schedule:</span> <strong>{selectedStaff.shift}</strong></div>
                <div><span>Employment Status:</span> <strong>{selectedStaff.status}</strong></div>
              </div>
            </div>
            <div className="form-actions">
              <button className="button button--ghost" onClick={() => setViewModalOpen(false)}>Close</button>
            </div>
          </div>
        </Modal>
      )}

      {/* ADD / EDIT STAFF MODAL */}
      <Modal
        open={addModalOpen || editModalOpen}
        title={addModalOpen ? "Add New Staff Member" : `Edit Staff Member (${form.id})`}
        onClose={() => {
          setAddModalOpen(false);
          setEditModalOpen(false);
        }}
      >
        <form className="form-grid" onSubmit={addModalOpen ? handleAddSubmit : handleEditSubmit}>
          <section className="panel">
            <h4>Personnel Information</h4>
            <div className="form-grid__two">
              <label className="field">
                <span>Employee ID *</span>
                <input name="id" value={form.id} onChange={handleChange} required disabled={editModalOpen} />
              </label>
              <label className="field">
                <span>Full Name *</span>
                <input name="name" value={form.name} onChange={handleChange} required placeholder="e.g. Rahul Verma" />
              </label>
              <label className="field">
                <span>Email Address *</span>
                <input type="email" name="email" value={form.email} onChange={handleChange} required placeholder="email@meridianhotel.com" />
              </label>
              <label className="field">
                <span>Mobile Phone *</span>
                <input name="phone" value={form.phone} onChange={handleChange} required placeholder="+91 98765 43210" />
              </label>
              <label className="field">
                <span>Assigned Role (From Roles List)</span>
                <select name="role" value={form.role} onChange={handleChange}>
                  {currentRoles.map((r) => (
                    <option key={r.title} value={r.title}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Department</span>
                <select name="department" value={form.department} onChange={handleChange}>
                  <option value="Front Office">Front Office</option>
                  <option value="Operations">Operations</option>
                  <option value="Administration">Administration</option>
                  <option value="Security">Security</option>
                  <option value="Engineering">Engineering</option>
                </select>
              </label>
              <label className="field">
                <span>Shift Schedule</span>
                <select name="shift" value={form.shift} onChange={handleChange}>
                  <option value="Morning (07:00 AM - 03:00 PM)">Morning Shift (07:00 AM - 03:00 PM)</option>
                  <option value="Evening (03:00 PM - 11:00 PM)">Evening Shift (03:00 PM - 11:00 PM)</option>
                  <option value="Night (11:00 PM - 07:00 AM)">Night Shift (11:00 PM - 07:00 AM)</option>
                  <option value="General Day (09:00 AM - 06:00 PM)">General Day (09:00 AM - 06:00 PM)</option>
                </select>
              </label>
              <label className="field">
                <span>Status</span>
                <select name="status" value={form.status} onChange={handleChange}>
                  <option value="Active">Active</option>
                  <option value="On Leave">On Leave</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </label>
            </div>
          </section>

          <div className="form-actions">
            <button
              className="button button--ghost"
              type="button"
              onClick={() => {
                setAddModalOpen(false);
                setEditModalOpen(false);
              }}
            >
              Cancel
            </button>
            <button className="button button--primary" type="submit">
              {addModalOpen ? "Save Staff Member" : "Update Staff Member"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
