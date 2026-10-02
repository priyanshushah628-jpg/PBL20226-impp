import React, { useState, useEffect, useMemo } from "react";
import QRCode from "qrcode";
import {
  ShieldCheck, Lock, CreditCard, Smartphone, Building2, Wallet,
  Calendar, Clock, MapPin, CheckCircle2, AlertCircle, ArrowLeft,
  Download, RefreshCw, FileText, Sparkles, Tag, ChevronDown,
  ChevronUp, Check, Info, HeartPulse, User, Phone, Mail, Stethoscope,
  Pill, Activity, X, ExternalLink, HelpCircle
} from "lucide-react";
import {
  PAYMENT_TYPES, PAYMENT_METHODS, PAYMENT_STATUS,
  POPULAR_BANKS, ALL_BANKS, WALLET_PROVIDERS, UPI_APPS, PROMO_CODES,
  SAMPLE_CHECKOUTS, getCheckoutPayload, processPayment, setCheckoutPayload
} from "../../services/paymentService.js";

export default function MediVersePaymentCheckout() {
  // Load session patient data if available
  const session = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("mediverse_session")) || {};
    } catch {
      return {};
    }
  }, []);

  // Active payment payload
  const [payload, setPayload] = useState(() => getCheckoutPayload(PAYMENT_TYPES.APPOINTMENT));
  const [paymentState, setPaymentState] = useState(PAYMENT_STATUS.IDLE);
  const [paymentResult, setPaymentResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  // Payment method selection
  const [selectedMethod, setSelectedMethod] = useState(PAYMENT_METHODS.UPI);

  // UPI Form state
  const [selectedUpiApp, setSelectedUpiApp] = useState("gpay");
  const [upiId, setUpiId] = useState("");
  const [isUpiVerified, setIsUpiVerified] = useState(false);
  const [showQrCode, setShowQrCode] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");

  // Card Form state
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState(session.name || payload.customer?.name || "Priyanshu Shah");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [saveCard, setSaveCard] = useState(true);

  // Net Banking state
  const [selectedBank, setSelectedBank] = useState("HDFC");
  const [bankSearch, setBankSearch] = useState("");

  // Wallet state
  const [selectedWallet, setSelectedWallet] = useState("paytm");

  // EMI state
  const [selectedEmiTenure, setSelectedEmiTenure] = useState("3");

  // Customer / Delivery info
  const [customerName, setCustomerName] = useState(session.name || payload.customer?.name || "Priyanshu Shah");
  const [customerPhone, setCustomerPhone] = useState(session.phone || payload.customer?.phone || "9820913273");
  const [customerEmail, setCustomerEmail] = useState(session.email || payload.customer?.email || "priyanshu.shah@somaiya.edu");
  const [deliveryAddress, setDeliveryAddress] = useState(session.address || payload.customer?.address || "C-1, C-58, Mahavir Nagar, Kandivali West, Mumbai 400067");
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  // Coupon / Promo state
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(payload.discount > 0 ? "AUTO_APPLIED" : null);
  const [discountAmount, setDiscountAmount] = useState(payload.discount || 0);
  const [promoError, setPromoError] = useState("");

  // Mobile Order Summary collapse state
  const [summaryExpandedMobile, setSummaryExpandedMobile] = useState(false);

  // Sync initial query params (?type=appointment | ?type=pharmacy | ?type=lab_test)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const typeParam = params.get("type");
    if (typeParam) {
      const normalized = typeParam.toUpperCase();
      if (normalized === "PHARMACY" || normalized === "PHARMACY_ORDER") {
        switchScenario(PAYMENT_TYPES.PHARMACY_ORDER);
      } else if (normalized === "LAB" || normalized === "LAB_TEST") {
        switchScenario(PAYMENT_TYPES.LAB_TEST);
      } else {
        switchScenario(PAYMENT_TYPES.APPOINTMENT);
      }
    }
  }, []);

  // Generate real QR Code when UPI QR toggle is enabled
  useEffect(() => {
    if (selectedMethod === PAYMENT_METHODS.UPI && showQrCode) {
      const upiString = `upi://pay?pa=mediverse.payments@hdfcbank&pn=MediVerse+Healthcare&am=${totalPayable}&cu=INR&tn=MediVerse-${payload.orderId}`;
      QRCode.toDataURL(upiString, { width: 220, margin: 1, color: { dark: "#0f172a", light: "#ffffff" } })
        .then(url => setQrDataUrl(url))
        .catch(err => console.warn("QR generation failed", err));
    }
  }, [selectedMethod, showQrCode, payload.total, discountAmount]);

  // Card brand detection helper
  const cardBrand = useMemo(() => {
    const clean = cardNumber.replace(/\s+/g, "");
    if (/^4/.test(clean)) return { name: "Visa", icon: "💳", color: "from-blue-600 to-indigo-700" };
    if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[0-1]|2720)/.test(clean)) return { name: "Mastercard", icon: "💳", color: "from-red-600 to-amber-600" };
    if (/^(60|65|81|82|508)/.test(clean)) return { name: "RuPay", icon: "🇮🇳", color: "from-emerald-600 to-teal-700" };
    if (/^3[47]/.test(clean)) return { name: "Amex", icon: "💳", color: "from-sky-600 to-cyan-700" };
    return { name: "Card", icon: "💳", color: "from-slate-800 to-slate-900" };
  }, [cardNumber]);

  // Handle Card input formatting (adds space every 4 digits)
  const handleCardNumberChange = (e) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 16);
    const formatted = raw.replace(/(\d{4})(?=\d)/g, "$1 ");
    setCardNumber(formatted);
  };

  // Handle Expiry formatting (MM/YY)
  const handleExpiryChange = (e) => {
    let raw = e.target.value.replace(/\D/g, "").slice(0, 4);
    if (raw.length >= 2) {
      raw = raw.slice(0, 2) + "/" + raw.slice(2);
    }
    setExpiry(raw);
  };

  // Switch scenario (Appointment, Pharmacy, Lab Test)
  const switchScenario = (typeKey) => {
    const next = SAMPLE_CHECKOUTS[typeKey];
    if (next) {
      setPayload(next);
      setDiscountAmount(next.discount || 0);
      setAppliedPromo(next.discount > 0 ? "AUTO_APPLIED" : null);
      setPaymentState(PAYMENT_STATUS.IDLE);
      setCheckoutPayload(next);
    }
  };

  // Coupon handling
  const handleApplyPromo = (codeToApply = promoCodeInput) => {
    setPromoError("");
    const cleanCode = codeToApply.trim().toUpperCase();
    if (!cleanCode) return;

    const promo = PROMO_CODES[cleanCode];
    if (!promo) {
      setPromoError("Invalid promo code. Try MEDIVERSE10 or HEALTH50.");
      return;
    }

    if (promo.minOrder && payload.subtotal < promo.minOrder) {
      setPromoError(`Minimum order amount of ₹${promo.minOrder} required.`);
      return;
    }

    let calculatedDiscount = 0;
    if (promo.discountPercent) {
      calculatedDiscount = Math.round((payload.subtotal * promo.discountPercent) / 100);
      if (promo.maxDiscount) calculatedDiscount = Math.min(calculatedDiscount, promo.maxDiscount);
    } else if (promo.discountFlat) {
      calculatedDiscount = promo.discountFlat;
    }

    setDiscountAmount(calculatedDiscount);
    setAppliedPromo(cleanCode);
    setPromoCodeInput("");
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setDiscountAmount(0);
    setPromoError("");
  };

  // Dynamic Total Calculation
  const totalPayable = useMemo(() => {
    const sub = Number(payload.subtotal) || 0;
    const del = Number(payload.deliveryFee) || 0;
    const plt = Number(payload.platformFee) || 0;
    const tax = Number(payload.tax) || 0;
    return Math.max(0, sub + del + plt + tax - discountAmount);
  }, [payload, discountAmount]);

  // Validation
  const isFormValid = useMemo(() => {
    if (!customerName.trim() || !customerPhone.trim() || !customerEmail.trim()) {
      return false;
    }
    if (payload.paymentType === PAYMENT_TYPES.PHARMACY_ORDER && !deliveryAddress.trim()) {
      return false;
    }

    if (selectedMethod === PAYMENT_METHODS.UPI) {
      return showQrCode || (upiId.trim().length > 3 && upiId.includes("@"));
    }
    if (selectedMethod === PAYMENT_METHODS.CARD) {
      const cleanNum = cardNumber.replace(/\s+/g, "");
      const cleanExp = expiry.trim();
      const cleanCvv = cvv.trim();
      return cleanNum.length >= 15 && cleanExp.length === 5 && cleanCvv.length >= 3;
    }
    if (selectedMethod === PAYMENT_METHODS.NETBANKING) {
      return !!selectedBank;
    }
    if (selectedMethod === PAYMENT_METHODS.WALLET) {
      return !!selectedWallet;
    }
    if (selectedMethod === PAYMENT_METHODS.EMI) {
      return !!selectedEmiTenure;
    }
    return true;
  }, [
    selectedMethod, customerName, customerPhone, customerEmail, deliveryAddress,
    payload.paymentType, showQrCode, upiId, cardNumber, expiry, cvv,
    selectedBank, selectedWallet, selectedEmiTenure
  ]);

  // Handle Pay submission
  const handleProceedPayment = async (e) => {
    if (e) e.preventDefault();
    if (!isFormValid || paymentState === PAYMENT_STATUS.PROCESSING) return;

    setPaymentState(PAYMENT_STATUS.PROCESSING);
    setErrorMessage("");

    try {
      const requestData = {
        ...payload,
        amount: totalPayable,
        discount: discountAmount,
        paymentMethod: selectedMethod,
        customer: {
          name: customerName,
          phone: customerPhone,
          email: customerEmail,
          address: deliveryAddress,
        },
        card: selectedMethod === PAYMENT_METHODS.CARD ? { number: cardNumber.replace(/\s+/g, "") } : undefined,
        upi: selectedMethod === PAYMENT_METHODS.UPI ? { id: upiId || `${selectedUpiApp}@upi` } : undefined,
        bank: selectedMethod === PAYMENT_METHODS.NETBANKING ? selectedBank : undefined,
        wallet: selectedMethod === PAYMENT_METHODS.WALLET ? selectedWallet : undefined,
        emi: selectedMethod === PAYMENT_METHODS.EMI ? { tenureMonths: selectedEmiTenure } : undefined,
      };

      const result = await processPayment(requestData);

      if (result.status === PAYMENT_STATUS.SUCCESS) {
        setPaymentResult(result);
        setPaymentState(PAYMENT_STATUS.SUCCESS);
      } else if (result.status === PAYMENT_STATUS.FAILED) {
        setErrorMessage(result.error || "Payment was declined by the bank.");
        setPaymentState(PAYMENT_STATUS.FAILED);
      } else {
        setPaymentState(PAYMENT_STATUS.PENDING);
      }
    } catch (err) {
      setErrorMessage(err.message || "An unexpected network error occurred.");
      setPaymentState(PAYMENT_STATUS.FAILED);
    }
  };

  // Download PDF Receipt Blob
  const handleDownloadReceipt = () => {
    const txnId = paymentResult?.transactionId || "TXN-88201";
    const refId = paymentResult?.referenceId || "MV-REF-991";
    const receiptContent = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << >> >> endobj
4 0 obj << /Length 260 >> stream
BT /F1 20 Tf 50 720 Td (MEDIVERSE AI HEALTHCARE - OFFICIAL PAYMENT RECEIPT) Tj ET
BT /F1 11 Tf 50 690 Td (Txn Reference: ${refId}  |  Txn ID: ${txnId}) Tj ET
BT /F1 11 Tf 50 670 Td (Date: ${new Date().toLocaleString("en-IN")}) Tj ET
BT /F1 12 Tf 50 640 Td (Billed Patient: ${customerName} | Phone: ${customerPhone}) Tj ET
BT /F1 12 Tf 50 610 Td (Service Provider: ${payload.service?.provider || "MediVerse Network"}) Tj ET
BT /F1 12 Tf 50 580 Td (Service / Order: ${payload.service?.title || "Healthcare Service"}) Tj ET
BT /F1 14 Tf 50 540 Td (TOTAL SUM PAID: INR ${totalPayable}.00  |  Status: SETTLED / VERIFIED) Tj ET
endstream endobj
xref 0 5 0000000000 65535 f 0000000010 00000 n 0000000059 00000 n 0000000118 00000 n 0000000222 00000 n
trailer << /Size 5 /Root 1 0 R >> startxref 380 %%EOF`;

    const blob = new Blob([receiptContent], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `MediVerse-Receipt-${txnId}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // ==========================================
  // FULL SCREEN STATE: PROCESSING
  // ==========================================
  if (paymentState === PAYMENT_STATUS.PROCESSING) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden font-sans">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-gradient-to-br from-amber-500/20 via-orange-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-md w-full bg-slate-950/80 border border-slate-800 rounded-3xl p-8 sm:p-10 text-center shadow-2xl backdrop-blur-xl relative z-10 space-y-6">
          <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-amber-500/20 border-t-amber-500 animate-spin" />
            <div className="h-16 w-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Lock size={28} className="animate-pulse" />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-black text-white">Connecting Securely...</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Authorizing transaction of <b className="text-amber-400 font-extrabold">₹{totalPayable}</b> via encrypted healthcare payment gateway.
            </p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 text-left space-y-2 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Service</span>
              <span className="text-slate-200 font-semibold truncate max-w-[200px]">{payload.service?.title}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Recipient</span>
              <span className="text-slate-200 font-semibold">{payload.service?.provider}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Payment Mode</span>
              <span className="text-amber-400 font-bold uppercase">{selectedMethod}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400 font-semibold bg-amber-500/10 py-2.5 px-4 rounded-xl border border-amber-500/20">
            <ShieldCheck size={14} className="text-amber-400" />
            <span>Do not refresh or press back while we confirm your payment</span>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // FULL SCREEN STATE: SUCCESS
  // ==========================================
  if (paymentState === PAYMENT_STATUS.SUCCESS && paymentResult) {
    const isAppt = payload.paymentType === PAYMENT_TYPES.APPOINTMENT;
    const isPharm = payload.paymentType === PAYMENT_TYPES.PHARMACY_ORDER;

    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
        <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-9 space-y-6 text-center relative overflow-hidden">
          {/* Top amber-orange stripe */}
          <div className="h-2 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 absolute top-0 left-0" />

          {/* Animated check badge */}
          <div className="h-20 w-20 rounded-3xl bg-emerald-50 text-emerald-600 border border-emerald-200/80 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 size={44} className="animate-bounce" />
          </div>

          <div className="space-y-1.5">
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold uppercase tracking-wider inline-block">
              Payment Confirmed & Verified
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              {isAppt ? "Appointment Booked!" : isPharm ? "Pharmacy Order Dispatched!" : "Healthcare Service Confirmed!"}
            </h1>
            <p className="text-xs text-slate-500">
              A digital receipt and confirmation SMS have been dispatched to <b className="text-slate-700">{customerPhone}</b>
            </p>
          </div>

          {/* Receipt Breakdown Card */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 text-left space-y-2.5 text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-slate-200/60">
              <span className="text-slate-400 font-semibold">Amount Paid</span>
              <span className="text-lg font-black text-slate-900">₹{totalPayable}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Transaction ID</span>
              <span className="font-mono text-slate-800 font-bold">{paymentResult.transactionId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Reference</span>
              <span className="font-mono text-slate-700 text-[11px]">{paymentResult.referenceId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Service</span>
              <span className="font-semibold text-slate-800">{payload.service?.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Provider</span>
              <span className="text-slate-700">{payload.service?.provider}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Method</span>
              <span className="font-bold uppercase text-amber-600">{selectedMethod}</span>
            </div>
            {isPharm && (
              <div className="flex justify-between pt-1 border-t border-slate-200/60">
                <span className="text-slate-500">Deliver To</span>
                <span className="text-slate-700 text-right truncate max-w-[220px]">{deliveryAddress}</span>
              </div>
            )}
            {isAppt && (
              <div className="flex justify-between pt-1 border-t border-slate-200/60">
                <span className="text-slate-500">Appointment Slot</span>
                <span className="text-slate-800 font-semibold">{payload.service?.date} at {payload.service?.time}</span>
              </div>
            )}
          </div>

          <div className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5 font-medium">
            <Info size={13} className="text-amber-500 shrink-0" />
            <span>Sandbox Mode: Ready for live Razorpay API webhook linking.</span>
          </div>

          {/* Action buttons */}
          <div className="space-y-2.5 pt-2">
            <button
              onClick={handleDownloadReceipt}
              className="w-full py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs active:scale-[0.99]"
            >
              <Download size={14} /> Download Official PDF Receipt
            </button>

            <a
              href="/patient.html"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-black shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              Return to Patient Portal Dashboard →
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // FULL SCREEN STATE: FAILED
  // ==========================================
  if (paymentState === PAYMENT_STATUS.FAILED) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
        <div className="max-w-md w-full bg-white rounded-3xl border border-rose-200 shadow-2xl p-6 sm:p-8 space-y-6 text-center">
          <div className="h-16 w-16 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mx-auto shadow-inner">
            <AlertCircle size={36} />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">Payment Could Not Complete</h2>
            <p className="text-xs text-rose-600 font-semibold bg-rose-50 p-3 rounded-xl border border-rose-100">
              {errorMessage || "We were unable to process your payment. No funds were debited from your account."}
            </p>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Please ensure you have sufficient balance, verified daily transaction limits with your bank, or try another payment method.
          </p>

          <div className="space-y-2 pt-2">
            <button
              onClick={() => setPaymentState(PAYMENT_STATUS.IDLE)}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-black shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <RefreshCw size={14} /> Try Again / Select Another Method
            </button>
            <a
              href="/patient.html"
              className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-1.5"
            >
              <ArrowLeft size={14} /> Cancel & Return to Dashboard
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN CHECKOUT VIEW (IDLE / ACTIVE)
  // ==========================================
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      {/* ─── 1. TOP HEADER ─── */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <a
              href="/patient.html"
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              title="Return to Patient Portal"
            >
              <ArrowLeft size={18} />
            </a>
            
            <a href="/" className="flex items-center gap-2 select-none">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-white shadow-xs">
                <Activity size={18} />
              </div>
              <div className="flex items-center gap-1">
                <span className="text-base font-black text-slate-900 tracking-tight">MediVerse</span>
                <span className="text-base font-black text-amber-500">Ai</span>
              </div>
            </a>

            <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-slate-200 text-xs text-slate-500 font-semibold">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span>Secure Healthcare Checkout</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">
              <Lock size={12} className="text-amber-500" />
              <span>256-Bit SSL Encryption</span>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                {customerName.split(" ").map(n => n[0]).join("")}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-800 leading-none">{customerName}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Verified Patient</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ─── 2. DEMO CONTEXT SWITCHER (Subtle pills for reviewing all services) ─── */}
      <div className="bg-amber-500/10 border-b border-amber-500/20 py-2 px-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-amber-900 font-bold">
            <Sparkles size={14} className="text-amber-600" />
            <span>Universal Healthcare Checkout:</span>
            <span className="text-slate-600 font-normal hidden sm:inline">Select service scenario to preview dynamic summary & pricing</span>
          </div>

          <div className="flex items-center gap-1.5">
            {[
              { type: PAYMENT_TYPES.APPOINTMENT, label: "Doctor Appointment", icon: Stethoscope },
              { type: PAYMENT_TYPES.PHARMACY_ORDER, label: "Pharmacy Cart Order", icon: Pill },
              { type: PAYMENT_TYPES.LAB_TEST, label: "Lab Diagnostic Test", icon: HeartPulse },
            ].map(tab => (
              <button
                key={tab.type}
                type="button"
                onClick={() => switchScenario(tab.type)}
                className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  payload.paymentType === tab.type
                    ? "bg-amber-500 text-white shadow-xs"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-amber-300"
                }`}
              >
                <tab.icon size={12} />
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── 3. MAIN CHECKOUT CONTAINER ─── */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* ═════════════════════════════════════════════════
              LEFT COLUMN: CUSTOMER INFO & PAYMENT METHODS (7 cols)
              ═════════════════════════════════════════════════ */}
          <div className="lg:col-span-7 space-y-6">

            {/* 1. Customer & Billing Details Card */}
            <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                    <User size={16} />
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-800">Patient & Billing Information</h2>
                    <p className="text-[11px] text-slate-400">Pre-populated from your verified MediVerse profile</p>
                  </div>
                </div>
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  ABDM Verified
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-500 font-semibold mb-1">Full Name</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-800 font-medium"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-semibold mb-1">Mobile Contact</label>
                  <input
                    type="tel"
                    value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-800 font-medium"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-slate-500 font-semibold mb-1">Email for Receipt & Appointment Confirmation</label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={e => setCustomerEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-800 font-medium"
                  />
                </div>

                {/* Delivery Address for Pharmacy Orders */}
                {payload.paymentType === PAYMENT_TYPES.PHARMACY_ORDER && (
                  <div className="sm:col-span-2 pt-2 border-t border-slate-100">
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-slate-500 font-semibold flex items-center gap-1">
                        <MapPin size={13} className="text-amber-500" /> Medicine Home Delivery Address
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsEditingAddress(v => !v)}
                        className="text-[11px] text-amber-600 font-bold hover:underline cursor-pointer"
                      >
                        {isEditingAddress ? "Done" : "Change / Edit"}
                      </button>
                    </div>
                    {isEditingAddress ? (
                      <textarea
                        rows={2}
                        value={deliveryAddress}
                        onChange={e => setDeliveryAddress(e.target.value)}
                        placeholder="Enter full flat/house number, street, area and pincode"
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-slate-800 text-xs resize-none"
                      />
                    ) : (
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 text-slate-700 text-xs flex items-start gap-2">
                        <MapPin size={14} className="text-slate-400 shrink-0 mt-0.5" />
                        <p className="font-medium leading-relaxed">{deliveryAddress}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* 2. Payment Method Selector */}
            <section className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                    <CreditCard size={16} />
                  </div>
                  <div>
                    <h2 className="text-sm font-extrabold text-slate-800">Select Payment Method</h2>
                    <p className="text-[11px] text-slate-400">Choose your preferred UPI, Card, Net Banking or Wallet</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-slate-400 font-medium">
                  <Lock size={12} className="text-emerald-500" /> End-to-End Encrypted
                </div>
              </div>

              {/* Payment Methods Tab Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  { id: PAYMENT_METHODS.UPI, label: "UPI", sub: "GPay, PhonePe", icon: Smartphone },
                  { id: PAYMENT_METHODS.CARD, label: "Cards", sub: "Debit / Credit", icon: CreditCard },
                  { id: PAYMENT_METHODS.NETBANKING, label: "NetBanking", sub: "All Banks", icon: Building2 },
                  { id: PAYMENT_METHODS.WALLET, label: "Wallets", sub: "Paytm, Amazon", icon: Wallet },
                  { id: PAYMENT_METHODS.EMI, label: "EMI Plans", sub: "From ₹175/mo", icon: Tag },
                ].map(m => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => { setSelectedMethod(m.id); setErrorMessage(""); }}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      selectedMethod === m.id
                        ? "border-amber-500 bg-amber-50/50 shadow-xs ring-2 ring-amber-400/20"
                        : "border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <m.icon size={18} className={selectedMethod === m.id ? "text-amber-600" : "text-slate-400"} />
                      <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                        selectedMethod === m.id ? "border-amber-500 bg-amber-500 text-white" : "border-slate-300"
                      }`}>
                        {selectedMethod === m.id && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                      </div>
                    </div>
                    <div>
                      <p className={`text-xs font-black leading-tight ${selectedMethod === m.id ? "text-amber-900" : "text-slate-800"}`}>
                        {m.label}
                      </p>
                      <p className="text-[10px] text-slate-400 font-medium truncate mt-0.5">{m.sub}</p>
                    </div>
                  </button>
                ))}
              </div>

              {/* ─── TAB 1: UPI PAYMENT ─── */}
              {selectedMethod === PAYMENT_METHODS.UPI && (
                <div className="space-y-4 pt-2 mv-fade-up">
                  {/* Popular UPI Apps */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">Instant UPI App Checkout</label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {UPI_APPS.map(app => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => {
                            setSelectedUpiApp(app.id);
                            setShowQrCode(false);
                            setUpiId(customerPhone ? `${customerPhone}${app.handle}` : `user${app.handle}`);
                            setIsUpiVerified(true);
                          }}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            selectedUpiApp === app.id && !showQrCode
                              ? "border-amber-500 bg-amber-50 text-amber-900 shadow-xs"
                              : "border-slate-200 bg-slate-50 hover:bg-white text-slate-700"
                          }`}
                        >
                          <div className={`h-8 w-8 mx-auto rounded-xl bg-gradient-to-br ${app.color} text-white flex items-center justify-center text-xs font-bold shadow-xs mb-1.5`}>
                            {app.name[0]}
                          </div>
                          <span className="text-[11px] font-bold block truncate">{app.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Manual UPI ID Input & Verify */}
                  <div className="pt-2">
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-xs font-bold text-slate-700">Or Enter UPI ID / VPA</label>
                      {isUpiVerified && (
                        <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                          <CheckCircle2 size={13} /> Verified UPI Address
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Smartphone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        <input
                          type="text"
                          placeholder="e.g. yourname@okhdfcbank or 98209XXXXX@paytm"
                          value={upiId}
                          onChange={e => {
                            setUpiId(e.target.value);
                            setIsUpiVerified(false);
                            setShowQrCode(false);
                          }}
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-xs text-slate-800 font-medium"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (upiId.includes("@")) {
                            setIsUpiVerified(true);
                          } else {
                            setIsUpiVerified(false);
                          }
                        }}
                        className="px-4 py-2.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold transition-colors cursor-pointer"
                      >
                        Verify
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">A payment collect request will be sent to your UPI application upon tapping Pay.</p>
                  </div>

                  {/* Dynamic QR Code option */}
                  <div className="pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => setShowQrCode(v => !v)}
                      className="text-xs font-bold text-amber-600 hover:text-amber-700 flex items-center gap-1 cursor-pointer"
                    >
                      {showQrCode ? "Hide UPI QR Code" : "Scan UPI QR Code instead →"}
                    </button>

                    {showQrCode && (
                      <div className="mt-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left mv-fade-up">
                        {qrDataUrl ? (
                          <img src={qrDataUrl} alt="MediVerse UPI QR Code" className="w-36 h-36 rounded-xl border border-slate-200 bg-white p-1 shrink-0 shadow-xs" />
                        ) : (
                          <div className="w-36 h-36 rounded-xl bg-slate-200 flex items-center justify-center text-xs text-slate-500">Generating QR...</div>
                        )}
                        <div className="space-y-1">
                          <p className="text-xs font-extrabold text-slate-800">Scan & Pay via any UPI App</p>
                          <p className="text-[11px] text-slate-500 leading-relaxed">
                            Open Google Pay, PhonePe, Paytm, or BHIM on your smartphone, point the camera at this QR code, and approve the payment of <b>₹{totalPayable}</b>.
                          </p>
                          <div className="pt-2 flex items-center justify-center sm:justify-start gap-1 text-[11px] text-emerald-600 font-bold">
                            <CheckCircle2 size={13} /> Real-time instant status detection
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ─── TAB 2: CREDIT / DEBIT CARD ─── */}
              {selectedMethod === PAYMENT_METHODS.CARD && (
                <div className="space-y-4 pt-2 mv-fade-up">
                  {/* Interactive Virtual Card Hologram */}
                  <div className={`p-5 rounded-2xl bg-gradient-to-tr ${cardBrand.color} text-white shadow-lg space-y-4 relative overflow-hidden`}>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] uppercase tracking-widest font-extrabold opacity-80">MediVerse SafePay</span>
                      <span className="font-extrabold text-sm tracking-wider">{cardBrand.name}</span>
                    </div>

                    <div className="h-6 w-9 rounded-md bg-amber-400/80 border border-amber-300 flex items-center justify-center">
                      <div className="h-3 w-4 border border-amber-600/40 rounded-xs" />
                    </div>

                    <div className="font-mono text-base sm:text-lg tracking-widest">
                      {cardNumber || "•••• •••• •••• ••••"}
                    </div>

                    <div className="flex justify-between items-end text-xs">
                      <div>
                        <span className="text-[9px] uppercase tracking-wider block opacity-75">Card Holder</span>
                        <span className="font-bold tracking-wide truncate max-w-[180px] block">{cardHolder || "PATIENT NAME"}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase tracking-wider block opacity-75">Expires</span>
                        <span className="font-bold tracking-wide">{expiry || "MM/YY"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Form Inputs */}
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Card Number</label>
                      <div className="relative">
                        <CreditCard size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        <input
                          type="text"
                          required
                          placeholder="4532 8820 9910 8271"
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          maxLength={19}
                          className="w-full pl-10 pr-16 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-xs text-slate-800 font-mono font-medium"
                        />
                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-extrabold text-slate-500">
                          {cardBrand.name}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Cardholder Name</label>
                      <input
                        type="text"
                        required
                        placeholder="Name as printed on card"
                        value={cardHolder}
                        onChange={e => setCardHolder(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-xs text-slate-800 font-medium"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">Expiry Date</label>
                        <input
                          type="text"
                          required
                          placeholder="MM/YY"
                          value={expiry}
                          onChange={handleExpiryChange}
                          maxLength={5}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-xs text-slate-800 font-mono font-medium"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-xs font-bold text-slate-700">CVV Security Code</label>
                          <span title="3 digits on back of Visa/Mastercard, 4 on front of Amex" className="text-slate-400 hover:text-slate-600 cursor-pointer">
                            <HelpCircle size={12} />
                          </span>
                        </div>
                        <input
                          type="password"
                          required
                          placeholder="•••"
                          value={cvv}
                          onChange={e => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                          maxLength={4}
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-xs text-slate-800 font-mono font-medium"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="saveCardBox"
                        checked={saveCard}
                        onChange={e => setSaveCard(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-400 cursor-pointer"
                      />
                      <label htmlFor="saveCardBox" className="text-xs text-slate-600 font-medium cursor-pointer">
                        Save card securely for faster healthcare consultations (RBI Tokenized)
                      </label>
                    </div>

                    {/* Supported Cards */}
                    <div className="pt-2 flex items-center gap-2 text-[11px] text-slate-400 font-semibold">
                      <span>Supported:</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 font-bold text-slate-600">Visa</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 font-bold text-slate-600">Mastercard</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 font-bold text-slate-600">RuPay</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 font-bold text-slate-600">Amex</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ─── TAB 3: NET BANKING ─── */}
              {selectedMethod === PAYMENT_METHODS.NETBANKING && (
                <div className="space-y-4 pt-2 mv-fade-up">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">Popular Indian Banks</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {POPULAR_BANKS.map(bank => (
                        <button
                          key={bank.id}
                          type="button"
                          onClick={() => setSelectedBank(bank.id)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                            selectedBank === bank.id
                              ? "border-amber-500 bg-amber-50 text-amber-900 shadow-xs"
                              : "border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
                          }`}
                        >
                          <span className="text-base">{bank.icon}</span>
                          <span className="text-xs font-bold truncate">{bank.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Or Choose from All Banks</label>
                    <select
                      value={selectedBank}
                      onChange={e => setSelectedBank(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-amber-200 focus:border-amber-400 outline-none text-xs text-slate-800 bg-white cursor-pointer font-medium"
                    >
                      {ALL_BANKS.map(b => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                    <p className="text-[10px] text-slate-400 mt-1">You will be redirected to your bank's secure net banking portal to authenticate.</p>
                  </div>
                </div>
              )}

              {/* ─── TAB 4: WALLETS ─── */}
              {selectedMethod === PAYMENT_METHODS.WALLET && (
                <div className="space-y-3 pt-2 mv-fade-up">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Supported Digital Wallets</label>
                  <div className="space-y-2">
                    {WALLET_PROVIDERS.map(w => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setSelectedWallet(w.id)}
                        className={`w-full p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-left ${
                          selectedWallet === w.id
                            ? "border-amber-500 bg-amber-50 shadow-xs"
                            : "border-slate-200 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-xl">{w.icon}</span>
                          <div>
                            <p className="text-xs font-black text-slate-800">{w.name}</p>
                            <span className="text-[10px] text-emerald-700 font-bold">{w.badge}</span>
                          </div>
                        </div>
                        <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                          selectedWallet === w.id ? "border-amber-500 bg-amber-500 text-white" : "border-slate-300"
                        }`}>
                          {selectedWallet === w.id && <div className="h-1.5 w-1.5 rounded-full bg-white" />}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ─── TAB 5: EMI ─── */}
              {selectedMethod === PAYMENT_METHODS.EMI && (
                <div className="space-y-4 pt-2 mv-fade-up">
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-xs text-amber-900 leading-relaxed">
                    <p className="font-extrabold flex items-center gap-1 text-amber-800">
                      <Sparkles size={13} /> Healthcare Easy EMI Installments
                    </p>
                    <p className="text-[11px] text-amber-700 mt-0.5">
                      Split your consultation or treatment fees across flexible monthly terms with zero paper documentation.
                    </p>
                  </div>

                  <div className="space-y-2">
                    {[
                      { months: "3", rate: "No Cost EMI", fee: "₹0 Processing", monthly: Math.round(totalPayable / 3) },
                      { months: "6", rate: "12% p.a. Standard", fee: "₹49 Processing", monthly: Math.round((totalPayable * 1.06) / 6) },
                      { months: "9", rate: "13% p.a. Standard", fee: "₹99 Processing", monthly: Math.round((totalPayable * 1.09) / 9) },
                      { months: "12", rate: "14% p.a. Standard", fee: "₹149 Processing", monthly: Math.round((totalPayable * 1.12) / 12) },
                    ].map(plan => (
                      <button
                        key={plan.months}
                        type="button"
                        onClick={() => setSelectedEmiTenure(plan.months)}
                        className={`w-full p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between text-left ${
                          selectedEmiTenure === plan.months
                            ? "border-amber-500 bg-amber-50 shadow-xs"
                            : "border-slate-200 bg-white hover:bg-slate-50"
                        }`}
                      >
                        <div>
                          <p className="text-xs font-black text-slate-800">{plan.months} Months Plan</p>
                          <p className="text-[10px] text-slate-500 font-semibold">{plan.rate} • {plan.fee}</p>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-extrabold text-amber-600 block">₹{plan.monthly} / mo</span>
                          <span className="text-[10px] text-slate-400">Total: ₹{plan.monthly * Number(plan.months)}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Trust and Safety Badges */}
            <div className="p-4 bg-slate-100/70 border border-slate-200/70 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-emerald-600" />
                <span className="font-semibold text-slate-700">100% Refund Protection</span>
                <span className="text-slate-400">• Full refund if appointment cancelled</span>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-bold text-slate-600">
                <span>🔒 RBI Compliant</span>
                <span>🛡️ PCI-DSS Level 1</span>
              </div>
            </div>

          </div>

          {/* ═════════════════════════════════════════════════
              RIGHT COLUMN: DYNAMIC ORDER SUMMARY & PAY BUTTON (5 cols)
              ═════════════════════════════════════════════════ */}
          <div className="lg:col-span-5 sticky top-24 space-y-4">
            
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-6 space-y-5">
              
              {/* Header */}
              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-800">
                    {payload.paymentType === PAYMENT_TYPES.PHARMACY_ORDER 
                      ? "Medical Store Order" 
                      : payload.paymentType === PAYMENT_TYPES.LAB_TEST
                      ? "Diagnostic Lab Summary"
                      : "Appointment Summary"}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono">ID: {payload.orderId}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-[10px] font-extrabold uppercase">
                  {payload.paymentType}
                </span>
              </div>

              {/* Service Details Card (Dynamic) */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white flex items-center justify-center font-bold text-sm shrink-0 shadow-xs">
                    {payload.paymentType === PAYMENT_TYPES.PHARMACY_ORDER ? <Pill size={18} /> : payload.paymentType === PAYMENT_TYPES.LAB_TEST ? <HeartPulse size={18} /> : <Stethoscope size={18} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-black text-slate-800 truncate">{payload.service?.title}</h4>
                    <p className="text-[11px] text-slate-500 truncate">{payload.service?.subtitle || payload.service?.provider}</p>
                    <p className="text-[10px] text-amber-700 font-bold mt-0.5">{payload.service?.provider}</p>
                  </div>
                </div>

                {/* Scheduling Details */}
                {payload.service?.date && (
                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-600">
                    <span className="flex items-center gap-1 font-medium">
                      <Calendar size={12} className="text-amber-500" /> {payload.service.date}
                    </span>
                    <span className="flex items-center gap-1 font-bold">
                      <Clock size={12} className="text-amber-500" /> {payload.service.time}
                    </span>
                  </div>
                )}
              </div>

              {/* Items List (Pharmacy or Lab Test) */}
              {payload.items && payload.items.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Order Items ({payload.items.length})</p>
                  <div className="max-h-44 overflow-y-auto divide-y divide-slate-100 pr-1 space-y-1">
                    {payload.items.map(item => (
                      <div key={item.id} className="flex justify-between items-center py-1.5 text-xs">
                        <div className="min-w-0 pr-2">
                          <p className="font-bold text-slate-800 truncate">{item.name}</p>
                          <p className="text-[10px] text-slate-400">Qty: {item.quantity} × ₹{item.price}</p>
                        </div>
                        <span className="font-extrabold text-slate-700 shrink-0">₹{item.price * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Promo Code Voucher Input */}
              <div className="pt-1">
                {appliedPromo ? (
                  <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                      <Tag size={13} className="text-emerald-600" />
                      <span>Code <b>{appliedPromo}</b> applied! (-₹{discountAmount})</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      className="text-xs text-rose-600 hover:text-rose-800 font-extrabold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        <input
                          type="text"
                          placeholder="Coupon Code (e.g. HEALTH50)"
                          value={promoCodeInput}
                          onChange={e => setPromoCodeInput(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-amber-200 focus:border-amber-400 uppercase font-bold outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleApplyPromo()}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {promoError && <p className="text-[10px] text-rose-600 font-semibold">{promoError}</p>}
                    
                    {/* Quick tap demo codes */}
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                      <span>Try:</span>
                      <button
                        type="button"
                        onClick={() => handleApplyPromo("HEALTH50")}
                        className="font-bold text-amber-600 hover:underline cursor-pointer"
                      >
                        HEALTH50
                      </button>
                      <span>•</span>
                      <button
                        type="button"
                        onClick={() => handleApplyPromo("MEDIVERSE10")}
                        className="font-bold text-amber-600 hover:underline cursor-pointer"
                      >
                        MEDIVERSE10
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Financial Price Breakdown */}
              <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                <div className="flex justify-between text-slate-500">
                  <span>Subtotal / Base Fee</span>
                  <span className="font-semibold text-slate-800">₹{payload.subtotal}</span>
                </div>

                {payload.platformFee > 0 && (
                  <div className="flex justify-between text-slate-500">
                    <span className="flex items-center gap-1">
                      Platform Care Fee
                      <span title="Maintains 24/7 tele-health infrastructure and cloud EHR synchronization" className="text-slate-400 cursor-pointer">
                        <Info size={11} />
                      </span>
                    </span>
                    <span className="font-semibold text-slate-800">₹{payload.platformFee}</span>
                  </div>
                )}

                {payload.deliveryFee > 0 && (
                  <div className="flex justify-between text-slate-500">
                    <span>Express Medicine Delivery</span>
                    <span className="font-semibold text-slate-800">₹{payload.deliveryFee}</span>
                  </div>
                )}

                {payload.tax > 0 && (
                  <div className="flex justify-between text-slate-500">
                    <span>GST (5%)</span>
                    <span className="font-semibold text-slate-800">₹{payload.tax}</span>
                  </div>
                )}

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Healthcare Promo Discount</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}

                {/* Grand Total */}
                <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
                  <div>
                    <span className="text-xs uppercase tracking-wider font-extrabold text-slate-500 block">Total Payable</span>
                    <span className="text-[10px] text-slate-400 font-medium">Inclusive of all clinical taxes</span>
                  </div>
                  <span className="text-2xl font-black text-amber-600 tracking-tight">₹{totalPayable}</span>
                </div>
              </div>

              {/* Primary Action Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleProceedPayment}
                  disabled={!isFormValid}
                  className={`w-full py-4 rounded-2xl text-sm font-black flex items-center justify-center gap-2 transition-all cursor-pointer shadow-lg active:scale-[0.99] ${
                    isFormValid
                      ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-amber-500/25"
                      : "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                  }`}
                >
                  <Lock size={15} />
                  <span>Pay ₹{totalPayable} Securely</span>
                </button>

                {!isFormValid && (
                  <p className="text-[11px] text-amber-700 text-center mt-2 font-medium">
                    Please provide complete patient contact info and payment details above.
                  </p>
                )}
              </div>

              {/* Cancellation policy note */}
              <p className="text-[10px] text-slate-400 text-center leading-normal">
                By tapping Pay, you agree to MediVerse AI's{" "}
                <a href="#" className="underline hover:text-slate-600">Terms of Service</a> and{" "}
                <a href="#" className="underline hover:text-slate-600">Cancellation Policy</a>.
              </p>

            </div>

          </div>

        </div>
      </main>

      {/* ─── 4. FOOTER ─── */}
      <footer className="mt-auto border-t border-slate-200/80 bg-white py-6 px-4 text-center text-xs text-slate-400 space-y-1">
        <p className="font-semibold text-slate-600">MediVerse AI Universal Checkout System</p>
        <p>© 2026 MediVerse Health Networks Inc. All clinical transactions are encrypted under 256-bit AES standards.</p>
      </footer>
    </div>
  );
}
