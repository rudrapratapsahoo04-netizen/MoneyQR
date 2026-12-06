
import { useState } from "react";

const API_URL = "https://moneyqr-backend.onrender.com";

function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          `Backend ne valid JSON response nahi diya. HTTP ${response.status}`
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || `Login failed (${response.status})`);
      }

      if (!data.token) {
        throw new Error("Login response mein token nahi mila.");
      }

      localStorage.setItem("moneyqr_admin_token", data.token);

      window.location.hash = "/admin/dashboard";

    } catch (err) {
      setError(err.message || "Unable to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div
        className="card shadow-lg border-0 mx-auto p-4"
        style={{ maxWidth: "430px" }}
      >
        <h2 className="text-primary text-center fw-bold">MoneyQR</h2>
        <h4 className="text-center mb-4">Admin Login</h4>

        <form onSubmit={handleLogin}>
          <label className="form-label">Email</label>

          <input
            type="email"
            className="form-control mb-3"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label className="form-label">Password</label>

          <input
            type="password"
            className="form-control mb-3"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <div className="alert alert-danger">{error}</div>
          )}

          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={loading}
          >
            {loading ? "Please wait..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminLogin;
