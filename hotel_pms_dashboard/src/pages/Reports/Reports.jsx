import { useState, useEffect } from "react";
import { BarChart3, ShieldCheck, Receipt, Download, Search, ArrowUpRight, ArrowDownLeft, FileSpreadsheet } from "lucide-react";
import PageHeader from "../../components/PageHeader/PageHeader";
import StatusBadge from "../../components/StatusBadge/StatusBadge";
import { reservations as seedReservations } from "../../data/reservations";
import { expenses as initialExpenses } from "../../data/expenses";
import "./Reports.css";

export default function Reports({ reservationsList }) {
  const [activeTab, setActiveTab] = useState("police"); // "police" | "expense"
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("This Month");

  const [persistentGuests, setPersistentGuests] = useState([]);
  const [expenseList, setExpenseList] = useState(initialExpenses);

  // Fetch API reservations, expenses & retain permanent guest directory
  useEffect(() => {
    const fetchAndRetainReportsData = async () => {
      let apiGuests = [];

      try {
        const res = await fetch("http://127.0.0.1:8000/api/reservations/");
        if (res.ok) {
          const apiData = await res.json();
          apiGuests = apiData.map((item) => ({
            id: item.id ? `GST-${item.id}` : `GST-0`,
            guestName: item.full_name || "Guest",
            phone: item.mobile_number || "N/A",
            email: item.email || "N/A",
            address: item.address || "N/A",
            identityType: item.identity_proof_type || "Aadhaar Card",
            identityNumber: item.identity_number || "Verified",
            roomType: item.room_category_details?.category_name || "Standard",
            roomNumber: item.room_details?.room_number || "101",
            checkInDate: item.check_in_date || "",
            checkInTime: item.check_in_time || "12:00 PM",
            checkOutDate: item.check_out_date || "",
            checkOutTime: item.check_out_time || "11:00 AM",
            totalAmount: Number(item.final_payable_amount) || 0,
            status: item.payment_status === "PAID" ? "Confirmed" : item.payment_status || "Confirmed",
            nationality: "Indian",
          }));
        }
      } catch (e) {
        console.error("Reports API Fetch Error:", e);
      }

      // Fetch Expenses from backend API
      try {
        const expRes = await fetch("http://127.0.0.1:8000/api/expenses/");
        if (expRes.ok) {
          const expData = await expRes.json();
          if (Array.isArray(expData) && expData.length > 0) {
            const mappedExpenses = expData.map((e) => ({
              id: e.id,
              category: e.category || "Electricity",
              expenseName: e.title || "Monthly EB Bill",
              date: e.date || "2026-08-18",
              amount: Number(e.amount) || 0,
              vendor: e.paid_by || "Manager",
              comments: e.notes || "",
              invoiceNumber: e.bill_invoice_no || `EB-${e.id}`,
              paymentMethod: e.payment_method || "Bank",
              status: e.status || "Paid",
            }));
            setExpenseList(mappedExpenses);
          }
        }
      } catch (e) {
        console.error("Expense API Fetch Error:", e);
      }

      const propItems = (reservationsList || []).map((item) => ({
        id: item.id || `GST-${Math.random()}`,
        guestName: item.guestName || item.full_name || "Guest",
        phone: item.phone || item.mobile_number || "N/A",
        email: item.email || "N/A",
        address: item.address || "N/A",
        identityType: item.identityType || "Aadhaar Card",
        identityNumber: item.identityNumber || "Verified",
        roomType: item.roomType || "Standard",
        roomNumber: item.roomNumber || "101",
        checkInDate: item.checkInDate || "",
        checkInTime: item.checkInTime || "12:00 PM",
        checkOutDate: item.checkOutDate || "",
        checkOutTime: item.checkOutTime || "11:00 AM",
        totalAmount: Number(item.totalAmount) || 0,
        status: item.status || "Confirmed",
        nationality: item.nationality || "Indian",
      }));

      const seedItems = seedReservations.map((item) => ({
        id: item.id,
        guestName: item.guestName,
        phone: item.phone,
        email: item.email || "N/A",
        address: item.address || "N/A",
        identityType: item.identityType || "Aadhaar Card",
        identityNumber: item.identityNumber || "Verified",
        roomType: item.roomType || "Standard",
        roomNumber: item.roomNumber || "101",
        checkInDate: item.checkInDate || "",
        checkInTime: item.checkInTime || "12:00 PM",
        checkOutDate: item.checkOutDate || "",
        checkOutTime: item.checkOutTime || "11:00 AM",
        totalAmount: Number(item.totalAmount) || 0,
        status: item.status || "Confirmed",
        nationality: item.nationality || "Indian",
      }));

      // Retrieve existing stored guests from localStorage so deleted reservation profiles remain in Reports!
      let storedReportGuests = [];
      try {
        const jsonStr = localStorage.getItem("PMS_PERMANENT_GUEST_DIRECTORY");
        if (jsonStr) {
          storedReportGuests = JSON.parse(jsonStr);
        }
      } catch (e) {
        console.error("Reports localstorage read error:", e);
      }

      // Merge and retain guest profiles
      const reportMap = new Map();

      // 1. Put historical saved guests first
      storedReportGuests.forEach((g) => {
        const key = `${g.guestName?.toLowerCase()}_${g.phone}`;
        reportMap.set(key, g);
      });

      // 2. Add current active reservations
      const combinedCurrent = [...apiGuests, ...propItems, ...seedItems];
      combinedCurrent.forEach((g) => {
        const key = `${g.guestName?.toLowerCase()}_${g.phone}`;
        if (!reportMap.has(key)) {
          reportMap.set(key, g);
        } else {
          reportMap.set(key, { ...reportMap.get(key), ...g });
        }
      });

      const finalReportsList = Array.from(reportMap.values());
      setPersistentGuests(finalReportsList);

      try {
        localStorage.setItem("PMS_PERMANENT_GUEST_DIRECTORY", JSON.stringify(finalReportsList));
      } catch (e) {
        console.error("Reports localstorage save error:", e);
      }
    };

    fetchAndRetainReportsData();
  }, [reservationsList]);

  const guestData = persistentGuests;

  // Download Police Verification Report CSV / File
  const handleDownloadPoliceReport = () => {
    const headers = [
      "Guest ID,Guest Name,Mobile Phone,Email,Room Number,Identity Type,Identity Number,Address,Nationality,Check In Date,Check Out Date,Status\n"
    ];

    const rowsCSV = guestData.map((g) =>
      `"${g.id}","${g.guestName}","${g.phone}","${g.email || ''}","${g.roomNumber}","${g.identityType || 'Aadhaar'}","${g.identityNumber || ''}","${g.address || ''}","${g.nationality || 'Indian'}","${g.checkInDate}","${g.checkOutDate}","${g.status}"`
    );

    const csvContent = "data:text/csv;charset=utf-8," + headers.concat(rowsCSV).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Police_Guest_Verification_Report_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter Police Report Data
  const filteredGuests = guestData.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    return (
      q === "" ||
      item.guestName?.toLowerCase().includes(q) ||
      item.phone?.toLowerCase().includes(q) ||
      item.roomNumber?.toLowerCase().includes(q) ||
      item.identityNumber?.toLowerCase().includes(q)
    );
  });

  // Filter Expense Report Data
  const filteredExpenses = expenseList.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    return (
      q === "" ||
      item.expenseName?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q) ||
      item.vendor?.toLowerCase().includes(q)
    );
  });

  // Financial Metrics Calculation for Expense & Income Summary Card
  const totalMoneyIn = guestData.reduce(
    (acc, curr) => acc + (Number(curr.totalAmount) || 0),
    0
  );
  const totalMoneyOut = expenseList.reduce(
    (acc, curr) => acc + (Number(curr.amount) || 0),
    0
  );
  const netBalance = totalMoneyIn - totalMoneyOut;


  return (
    <div className="page-shell reports-page">
      <PageHeader
        title="Reports & Property Analytics"
        subtitle="Generate mandatory police guest verification reports and track income vs expenses cash flow."
        icon={BarChart3}
        actions={
          activeTab === "police" ? [
            <button
              key="download"
              className="button button--primary btn-download-report"
              type="button"
              onClick={handleDownloadPoliceReport}
            >
              <Download size={16} /> Download Police Report (CSV)
            </button>
          ] : []
        }
      />

      {/* Main Tab Cards Bar: 1. Police Report | 2. Expense & Financial Report */}
      <div className="reports-tab-cards">
        <button
          type="button"
          className={`report-tab-card ${activeTab === "police" ? "is-active" : ""}`}
          onClick={() => {
            setActiveTab("police");
            setSearchQuery("");
          }}
        >
          <div className="tab-card-icon tab-card-icon--police">
            <ShieldCheck size={24} />
          </div>
          <div className="tab-card-info">
            <h3>Police Verification Guest Report</h3>
            <p>Mandatory guest identity details, check-in timestamps & documents download</p>
            <span className="tab-badge">{guestData.length} Registered Guests</span>
          </div>
        </button>

        <button
          type="button"
          className={`report-tab-card ${activeTab === "expense" ? "is-active" : ""}`}
          onClick={() => {
            setActiveTab("expense");
            setSearchQuery("");
          }}
        >
          <div className="tab-card-icon tab-card-icon--expense">
            <Receipt size={24} />
          </div>
          <div className="tab-card-info">
            <h3>Expense & Income Financial Report</h3>
            <p>Monthly cash flow statement (Money Inflow vs Money Outflow)</p>
            <span className="tab-badge tab-badge--money">₹{totalMoneyIn.toLocaleString("en-IN")} Inflow</span>
          </div>
        </button>
      </div>

      {/* SEARCH & FILTERS TOOLBAR */}
      <div className="card card--surface reports-card">
        <div className="reports-toolbar">
          <div className="reports-search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                activeTab === "police"
                  ? "Search Guest Name, Room, Mobile or Identity Number..."
                  : "Search Expense Name, Category or Vendor..."
              }
            />
          </div>

          <div className="reports-date-select">
            <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
              <option>This Month</option>
              <option>Last 15 Days</option>
              <option>This Quarter</option>
              <option>All Time</option>
            </select>
          </div>
        </div>

        {/* TAB CONTENT 1: POLICE REPORT TABLE */}
        {activeTab === "police" && (
          <div className="table-wrap table-wrap--scrollable">
            <table className="data-table reports-table">
              <thead>
                <tr>
                  <th>GUEST NAME</th>
                  <th>ROOM #</th>
                  <th>MOBILE PHONE</th>
                  <th>IDENTITY TYPE & NUMBER</th>
                  <th>ADDRESS & NATIONALITY</th>
                  <th>CHECK-IN / OUT TIMELINE</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filteredGuests.length > 0 ? (
                  filteredGuests.map((g) => (
                    <tr key={g.id || g.guestName}>
                      <td>
                        <strong className="guest-name-text">{g.guestName}</strong>
                      </td>
                      <td>
                        <span className="room-badge">Room {g.roomNumber}</span>
                      </td>
                      <td>{g.phone}</td>
                      <td>
                        <span className="identity-tag">
                          {g.identityType || "Aadhaar Card"}: <strong>{g.identityNumber || "Verified"}</strong>
                        </span>
                      </td>
                      <td>
                        <span className="address-sub" title={g.address}>
                          {g.address || "N/A"} ({g.nationality || "Indian"})
                        </span>
                      </td>
                      <td>
                        <span className="stay-timeline">
                          {g.checkInDate} {g.checkInTime || "12:00 PM"} &rarr; {g.checkOutDate} {g.checkOutTime || "11:00 AM"}
                        </span>
                      </td>
                      <td>
                        <StatusBadge
                          status={g.status}
                          tone={g.status === "Confirmed" || g.status === "Completed" ? "ok" : "warn"}
                        />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="no-data-cell">
                      No guest records found for police verification report.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB CONTENT 2: EXPENSE & CASH FLOW FINANCIAL REPORT */}
        {activeTab === "expense" && (
          <div className="expense-report-wrapper">
            {/* Financial Summary Cards (Money In, Money Out, Net Profit) */}
            <div className="financial-summary-row">
              <div className="financial-card financial-card--in">
                <div className="financial-card__header">
                  <span><ArrowDownLeft size={16} /> Total Money Received (Inflow)</span>
                </div>
                <h2>₹{totalMoneyIn.toLocaleString("en-IN")}</h2>
                <p>Generated from room bookings & reservations</p>
              </div>

              <div className="financial-card financial-card--out">
                <div className="financial-card__header">
                  <span><ArrowUpRight size={16} /> Total Expenses (Outflow)</span>
                </div>
                <h2>₹{totalMoneyOut.toLocaleString("en-IN")}</h2>
                <p>Vendor bills, maintenance & supplies</p>
              </div>

              <div className="financial-card financial-card--net">
                <div className="financial-card__header">
                  <span><FileSpreadsheet size={16} /> Net Property Revenue</span>
                </div>
                <h2>₹{netBalance.toLocaleString("en-IN")}</h2>
                <p>Net profit balance for this period</p>
              </div>
            </div>

            {/* Expenses Breakdown Table */}
            <div className="table-wrap table-wrap--scrollable">
              <table className="data-table reports-table">
                <thead>
                  <tr>
                    <th>CATEGORY</th>
                    <th>EXPENSE DESCRIPTION</th>
                    <th>DATE</th>
                    <th>PAYMENT VENDOR</th>
                    <th>PAYMENT METHOD</th>
                    <th style={{ textAlign: "right" }}>AMOUNT</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExpenses.length > 0 ? (
                    filteredExpenses.map((exp, idx) => (
                      <tr key={exp.invoiceNumber || idx}>
                        <td>
                          <span className="category-pill">{exp.category}</span>
                        </td>
                        <td>
                          <strong className="expense-name">{exp.expenseName}</strong>
                        </td>
                        <td>{exp.date}</td>
                        <td>{exp.vendor}</td>
                        <td>{exp.paymentMethod}</td>
                        <td style={{ textAlign: "right" }}>
                          <strong className="expense-amount-out">-₹{Number(exp.amount).toLocaleString("en-IN")}</strong>
                        </td>
                        <td>
                          <StatusBadge status={exp.status} tone={exp.status === "Paid" ? "ok" : "neutral"} />
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="no-data-cell">
                        No expense records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
