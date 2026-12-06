
import { useEffect, useState } from "react";

const API_URL = "https://moneyqr-backend.onrender.com";

async function readJSON(response) {
  const text = await response.text();

  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error(
      `Backend ne valid JSON response nahi diya. HTTP ${response.status}`
    );
  }
}

function AdminDashboard() {
  const [records, setRecords] = useState([]);
  const [authStatus, setAuthStatus] = useState("checking");
  const [total, setTotal] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);

  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("moneyqr_admin_token");

  const loadRecords = async () => {
    if (!token) {
      window.location.hash = "/admin";
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      if (search.trim()) params.set("search", search.trim());
      if (from) params.set("from", from);
      if (to) params.set("to", to);

      const response = await fetch(
        `${API_URL}/api/admin/records?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await readJSON(response);

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("moneyqr_admin_token");
        window.location.hash = "/admin";
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load records");
      }

      setRecords(data.records || []);
      setTotal(data.total || 0);
      setTotalAmount(data.totalAmount || 0);

    } catch (err) {
      setError(err.message || "Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

useEffect(() => {
  const verifyAdmin = async () => {
    const savedToken = localStorage.getItem("moneyqr_admin_token");

    // Login token nahi hai
    if (!savedToken) {
      window.location.hash = "/admin";
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/admin/verify`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${savedToken}`,
          },
        }
      );

      const data = await readJSON(response);

      // Invalid ya expired token
      if (!response.ok || !data.success) {
        localStorage.removeItem("moneyqr_admin_token");
        window.location.hash = "/admin";
        return;
      }

      // Admin verified
      setAuthStatus("authorized");

      // Ab records load honge
      await loadRecords();

    } catch (error) {
      setError(error.message || "Admin verification failed");
      setAuthStatus("failed");
      setLoading(false);
    }
  };

  verifyAdmin();
}, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadRecords();
  };

  const deleteRecord = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this record?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${API_URL}/api/admin/records/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await readJSON(response);

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("moneyqr_admin_token");
        window.location.hash = "/admin";
        return;
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Delete failed");
      }

      await loadRecords();

    } catch (err) {
      alert(err.message || "Unable to delete record.");
    }
  };

  const logout = () => {
    localStorage.removeItem("moneyqr_admin_token");
    window.location.hash = "/admin";
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };


  if (authStatus === "checking") {
  return (
    <div className="container text-center py-5">
      <h4>Verifying Admin Authentication...</h4>
      <p className="text-muted">Please wait...</p>
    </div>
  );
}

if (authStatus !== "authorized") {
  return (
    <div className="container text-center py-5">
      <h4>Admin Verification Failed</h4>
      <p className="text-danger">{error}</p>

      <button
        className="btn btn-primary"
        onClick={() => {
          window.location.hash = "/admin";
        }}
      >
        Go to Admin Login
      </button>
    </div>
  );
}

  return (
    <div className="container-fluid py-4 px-3 px-md-4">

      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">MoneyQR Admin</h2>
          <p className="text-muted mb-0">
            Manage your QR generation records
          </p>
        </div>

        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-primary"
            onClick={loadRecords}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>

          <button className="btn btn-danger" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="row g-3 mb-4">

        <div className="col-12 col-md-6 col-lg-4">
          <div className="card border-0 shadow-sm p-4 h-100">
            <p className="text-muted mb-2">Total QR Records</p>
            <h2 className="fw-bold text-primary">{total}</h2>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-4">
          <div className="card border-0 shadow-sm p-4 h-100">
            <p className="text-muted mb-2">Total QR Amount</p>
            <h2 className="fw-bold text-success">
              ₹{totalAmount.toLocaleString("en-IN")}
            </h2>
            <small className="text-muted">
              Amount requested through generated QRs, not verified payments
            </small>
          </div>
        </div>

        <div className="col-12 col-md-6 col-lg-4">
          <div className="card border-0 shadow-sm p-4 h-100">
            <p className="text-muted mb-2">Displayed Records</p>
            <h2 className="fw-bold">{records.length}</h2>
          </div>
        </div>

      </div>

      {/* SEARCH AND FILTER */}
      <div className="card border-0 shadow-sm p-3 mb-4">
        <form onSubmit={handleSearch}>
          <div className="row g-3">

            <div className="col-12 col-lg-4">
              <label className="form-label fw-semibold">
                Search Records
              </label>
              <input
                type="text"
                className="form-control"
                placeholder="Mobile, UPI ID or IP address"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="col-6 col-lg-3">
              <label className="form-label fw-semibold">
                From Date
              </label>
              <input
                type="date"
                className="form-control"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </div>

            <div className="col-6 col-lg-3">
              <label className="form-label fw-semibold">
                To Date
              </label>
              <input
                type="date"
                className="form-control"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>

            <div className="col-12 col-lg-2 d-flex align-items-end">
              <button className="btn btn-primary w-100" type="submit">
                Search
              </button>
            </div>

          </div>
        </form>
      </div>

      {/* RECORDS TABLE */}
      <div className="card border-0 shadow-sm">

        <div className="card-header bg-white py-3">
          <h5 className="mb-0 fw-bold">QR Generation Records</h5>
        </div>

        {error && (
          <div className="alert alert-danger m-3">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center p-5">
            Loading records...
          </div>
        ) : records.length === 0 ? (
          <div className="text-center p-5 text-muted">
            No records found.
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">

              <thead className="table-light">
                <tr>
                  <th>Mobile</th>
                  <th>UPI ID</th>
                  <th>Amount</th>
                  <th>IP Address</th>
                  <th>Created Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {records.map((record) => (
                  <tr key={record._id}>
                    <td>{record.mobile}</td>
                    <td>{record.upiId}</td>
                    <td className="fw-semibold">
                      ₹{Number(record.amount).toFixed(2)}
                    </td>
                    <td>{record.ipAddress || "Unknown"}</td>
                    <td>{formatDate(record.createdAt)}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => deleteRecord(record._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}

        <div className="card-footer bg-white text-muted">
          Showing up to 500 matching records.
        </div>

      </div>
    </div>
  );
}

export default AdminDashboard;
