import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '../mediverse-hospital-portal.jsx';
import './style.css';

// Pre-mount window error safeguard
window.addEventListener('error', (e) => {
  console.error("Window Error Caught:", e.error || e.message);
  const root = document.getElementById('app');
  if (root && (!root.innerHTML || root.innerHTML.trim() === '')) {
    root.innerHTML = `
      <div style="padding: 40px; font-family: sans-serif; text-align: center; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; background-color: #f8fafc;">
        <div style="background-color: #ffffff; padding: 32px; border-radius: 16px; border: 1px solid #e2e8f0; max-width: 480px; box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);">
          <h2 style="color: #dc2626; font-weight: 800; margin-bottom: 8px;">Hospital Portal Notice</h2>
          <p style="color: #64748b; font-size: 14px; margin-bottom: 20px;">${e.message || "An issue occurred while loading the hospital portal."}</p>
          <button onclick="window.location.reload()" style="padding: 10px 24px; background-color: #2563eb; color: #fff; border: none; border-radius: 10px; cursor: pointer; font-weight: 700; font-size: 14px;">
            Reload Command Center
          </button>
        </div>
      </div>
    `;
  }
});

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, errorInfo) {
    console.error("Hospital Portal Error:", error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: "40px", fontFamily: "sans-serif", textAlign: "center", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", backgroundColor: "#f8fafc" }}>
          <div style={{ backgroundColor: "#ffffff", padding: "32px", borderRadius: "16px", border: "1px solid #e2e8f0", maxWidth: "480px", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}>
            <h2 style={{ color: "#dc2626", fontWeight: "800", marginBottom: "8px" }}>Hospital Portal Notice</h2>
            <p style={{ color: "#64748b", fontSize: "14px", marginBottom: "20px" }}>{this.state.error?.message || "An unexpected issue occurred while rendering."}</p>
            <button
              onClick={() => window.location.reload()}
              style={{ padding: "10px 24px", backgroundColor: "#2563eb", color: "#fff", border: "none", borderRadius: "10px", cursor: "pointer", fontWeight: "700", fontSize: "14px" }}
            >
              Reload Command Center
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('app')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
