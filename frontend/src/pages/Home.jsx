
import { useState } from "react";
import QRCode from "qrcode";
import {
  Smartphone,
  IndianRupee,
  QrCode,
  Download,
  Share2,
  RefreshCw,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";

function Home() {
  const [mobile, setMobile] = useState("");
  const [upiId, setUpiId] = useState("");
  const [amount, setAmount] = useState("");
  const [qrImage, setQrImage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generateQR = async (e) => {
    e.preventDefault();
    setError("");
    setQrImage("");

    if (!/^[6-9]\d{9}$/.test(mobile)) {
      return setError("Enter a valid 10-digit Indian mobile number.");
    }

    if (!/^[\w.-]+@[\w.-]+$/.test(upiId)) {
      return setError("Enter a valid UPI ID.");
    }

    const amountValue = Number(amount);

    if (!Number.isFinite(amountValue) ||
        amountValue <= 0 ||
        amountValue > 1000000 ||
        !/^\d+(\.\d{1,2})?$/.test(amount)) {
      return setError("Enter a valid amount (maximum ₹10,00,000).");
    }

    try {
      setLoading(true);

      const params = new URLSearchParams({
        pa: upiId,
        pn: "MoneyQR User",
        am: amountValue.toFixed(2),
        cu: "INR"
      });

      const upiLink = `upi://pay?${params.toString()}`;

      const image = await QRCode.toDataURL(upiLink, {
  width: 350,
  margin: 2,
  errorCorrectionLevel: "H",
  color: {
    dark: "#111827",
    light: "#FFFFFF"
  }
});

// Show generated QR immediately
setQrImage(image);

// Save QR details in MongoDB through backend
try {
  const saveResponse = await fetch("https://moneyqr-backend.onrender.com/api/qr/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      mobile,
      upiId,
      amount: amountValue
    })
  });

  const responseText = await saveResponse.text();
  const saveData = responseText ? JSON.parse(responseText) : {};

  if (!saveResponse.ok || !saveData.success) {
    throw new Error(saveData.message || "Database save failed");
  }

  console.log("QR record saved successfully:", saveData);

} catch (saveError) {
  console.error("QR database save error:", saveError);
  setError(
    `QR generated, but database save failed: ${saveError.message}`
  );
}

      setQrImage(image);
    } catch {
      setError("QR generation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const downloadQR = () => {
    if (!qrImage) return;

    const link = document.createElement("a");
    link.href = qrImage;
    link.download = `MoneyQR-${amount}.png`;
    link.click();
  };

  const shareQR = async () => {
    if (!qrImage) return;

    try {
      const response = await fetch(qrImage);
      const blob = await response.blob();

      const file = new File(
        [blob],
        "MoneyQR.png",
        { type: "image/png" }
      );

      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: "MoneyQR Payment",
          text: `Scan to pay ₹${amount}`,
          files: [file]
        });
      } else {
        const message =
          `Pay ₹${amount} using this UPI ID: ${upiId}`;
        window.open(
          `https://wa.me/?text=${encodeURIComponent(message)}`,
          "_blank"
        );
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        setError("Unable to share QR. Please download it instead.");
      }
    }
  };

  const resetForm = () => {
    setMobile("");
    setUpiId("");
    setAmount("");
    setQrImage("");
    setError("");
  };

  return (
    <main className="main-container">

      <section className="hero">
        <div className="hero-badge">
          <span></span>
          INSTANT UPI QR GENERATOR
        </div>

        <h1>
          Create Your Payment
          <span> QR Code</span>
        </h1>

        <p>
          Generate your personalized UPI payment QR
          in seconds. Download and share anywhere.
        </p>
      </section>

      <section className="generator-card">

        <div className="form-section">
          <div className="section-heading">
            <div className="heading-icon">
              <QrCode size={22} />
            </div>
            <div>
              <h2>QR Generator</h2>
              <p>Enter your payment details below</p>
            </div>
          </div>

          <form onSubmit={generateQR}>

            <div className="form-group">
              <label>
                <Smartphone size={17} />
                Mobile Number
              </label>
              <div className="input-wrapper">
                <span className="country-code">+91</span>
                <input
                  type="tel"
                  placeholder="Enter 10 digit number"
                  value={mobile}
                  onChange={(e) =>
                    setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>
                <QrCode size={17} />
                UPI ID
              </label>
              <input
                type="text"
                placeholder="example@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value.trim())}
                required
              />
            </div>

            <div className="form-group">
              <label>
                <IndianRupee size={17} />
                Payment Amount
              </label>
              <div className="amount-input">
                <span>₹</span>
                <input
                  type="number"
                  placeholder="Enter amount"
                  min="0.01"
                  max="1000000"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <button
              className="generate-btn"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                "Generating..."
              ) : (
                <>
                  <QrCode size={19} />
                  Generate Payment QR
                </>
              )}
            </button>

          </form>

          <div className="privacy-note">
            <ShieldCheck size={17} />
            Your payment details are used to create your QR.
          </div>
        </div>

        <div className="preview-section">

          <div className="preview-heading">
            <h3>Your QR Preview</h3>
            <span className="live-badge">LIVE PREVIEW</span>
          </div>

          <div className="qr-preview">

            {qrImage ? (
              <>
                <div className="success-icon">
                  <CheckCircle2 size={20} />
                </div>

                <img
                  src={qrImage}
                  alt="UPI Payment QR Code"
                  className="qr-image"
                />

                <h3>QR Generated!</h3>

                <div className="qr-amount">
                  ₹{Number(amount).toFixed(2)}
                </div>

                <p className="upi-display">{upiId}</p>
                <p className="mobile-display">+91 {mobile}</p>

                <div className="qr-actions">
                  <button
                    type="button"
                    onClick={downloadQR}
                    className="action-btn download-btn"
                  >
                    <Download size={18} />
                    Download
                  </button>

                  <button
                    type="button"
                    onClick={shareQR}
                    className="action-btn share-btn"
                  >
                    <Share2 size={18} />
                    Share
                  </button>
                </div>

                <button
                  type="button"
                  className="reset-btn"
                  onClick={resetForm}
                >
                  <RefreshCw size={15} />
                  Generate Another QR
                </button>
              </>
            ) : (
              <div className="empty-preview">
                <div className="empty-qr-icon">
                  <QrCode size={58} />
                </div>
                <h3>Your QR will appear here</h3>
                <p>
                  Fill in your details and click
                  Generate Payment QR.
                </p>
              </div>
            )}

          </div>

          <div className="preview-footer">
            <ShieldCheck size={17} />
            Scan with any compatible UPI app
          </div>
        </div>

      </section>

      <section className="features">
        <div>
          <Download size={23} />
          <h3>Easy Download</h3>
          <p>Download your QR as a PNG image.</p>
        </div>

        <div>
          <Share2 size={23} />
          <h3>Quick Sharing</h3>
          <p>Share your QR with anyone.</p>
        </div>

        <div>
          <ShieldCheck size={23} />
          <h3>Simple & Secure</h3>
          <p>Generate UPI payment requests easily.</p>
        </div>
      </section>

    </main>
  );
}

export default Home;
