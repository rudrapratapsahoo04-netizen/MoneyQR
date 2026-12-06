
import { ShieldCheck, QrCode } from "lucide-react";

function Navbar() {
  return (
    <nav className="navbar">
      <a href="/" className="brand">
        <span className="brand-icon">
          <QrCode size={23} />
        </span>
        Money<span>QR</span>
      </a>

      <div className="nav-right">
        <span className="secure-label">
          <ShieldCheck size={16} />
          Secure QR Generator
        </span>
      </div>
    </nav>
  );
}

export default Navbar;
