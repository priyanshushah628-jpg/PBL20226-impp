import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '../mediverse-patient-portal.jsx';
import './style.css';

class PatientPortalErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  componentDidCatch(error, info) {
    console.error('Patient Portal ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-lg p-7 text-center space-y-4">
            <h1 className="text-xl font-extrabold text-slate-900">Unable to display this view</h1>
            <p className="text-xs text-slate-500">{this.state.message}</p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer"
              >
                Reload Portal
              </button>
              <button
                type="button"
                onClick={() => {
                  window.location.replace('/auth.html?role=patient');
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
              >
                Sign In Again
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('app')).render(
  <React.StrictMode>
    <PatientPortalErrorBoundary>
      <App />
    </PatientPortalErrorBoundary>
  </React.StrictMode>
);
