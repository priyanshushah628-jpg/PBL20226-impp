import React from 'react';
import ReactDOM from 'react-dom/client';
import MediVersePaymentCheckout from './components/payment/MediVersePaymentCheckout.jsx';
import './style.css';

ReactDOM.createRoot(document.getElementById('app')).render(
  <React.StrictMode>
    <MediVersePaymentCheckout />
  </React.StrictMode>
);
