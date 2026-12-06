
import Navbar from "./components/Navbar.jsx";
import Home from "./pages/Home.jsx";
import Footer from "./components/Footer.jsx";

import AdminLogin from "./pages/AdminLogin.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";

function App() {
  const path = window.location.pathname;

  // Admin Login
  if (path === "/admin") {
    return <AdminLogin />;
  }

  // Admin Dashboard
  if (path === "/admin/dashboard") {
    return <AdminDashboard />;
  }

  // Public Website
  return (
    <>
      <Navbar />
      <Home />
      <Footer />
    </>
  );
}

export default App;
