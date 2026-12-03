import React, { useState, useEffect, useMemo } from "react";
import QRCode from "qrcode";
import {
  ShieldCheck, Lock, CreditCard, Smartphone, Building2, Wallet,
  Calendar, Clock, MapPin, CheckCircle2, AlertCircle, ArrowLeft, ArrowRight,
  Download, RefreshCw, FileText, Sparkles, ChevronDown,
  ChevronUp, Check, Info, HeartPulse, User, Phone, Mail, Stethoscope,
  Pill, Activity, X, ExternalLink, HelpCircle, Tag
} from "lucide-react";
import {
  PAYMENT_TYPES, PAYMENT_METHODS, PAYMENT_STATUS,
  POPULAR_BANKS, ALL_BANKS, WALLET_PROVIDERS, UPI_APPS, PROMO_CODES,
  SAMPLE_CHECKOUTS, getCheckoutPayload, hasActiveCheckoutPayload, processPayment, setCheckoutPayload
} from "../../services/paymentService.js";

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap');
.mv-root { font-family: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif; color: #181C1A; background-color: #F6F3EC; }
.mv-serif, .mv-display { font-family: 'Cormorant Garamond', Georgia, serif !important; letter-spacing: -0.015em; }
.mv-mono { font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace !important; font-variant-numeric: tabular-nums; }
@layer base {
  .mv-root h1, .mv-root h2, .mv-root .mv-serif, .mv-root .mv-display {
    font-family: 'Cormorant Garamond', Georgia, serif !important;
    letter-spacing: -0.015em;
  }
}
@keyframes mv-fade-up { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
.mv-fade-up { animation: mv-fade-up 0.35s ease both; }
`;

export default function MediVersePaymentCheckout() {
  // Load session patient data if available
  const session = useMemo(() => {
    try {
      const raw = localStorage.getItem("mediverse_session");
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && (parsed.email || parsed.id || parsed.name || parsed.role) ? parsed : null;
    } catch {
      return null;
    }
  }, []);
  const hasActiveSession = Boolean(session);

  const isDemoMode = useMemo(() => {
    try {
      return new URLSearchParams(window.location.search).get("demo") === "1";
    } catch {
      return false;
    }
  }, []);

  const hasIntent = useMemo(() => hasActiveCheckoutPayload(), []);
  const shouldRedirectToAuth = !hasActiveSession && !hasIntent && !isDemoMode;

  useEffect(() => {
    if (shouldRedirectToAuth) {
      window.location.replace("/auth?role=patient");
    }
  }, [shouldRedirectToAuth]);

  // Active payment payload
  const [payload, setPayload] = useState(() => getCheckoutPayload(PAYMENT_TYPES.APPOINTMENT));
  const [paymentState, setPaymentState] = useState(PAYMENT_STATUS.IDLE);
  const [paymentResult, setPaymentResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [activePolicyModal, setActivePolicyModal] = useState(null); // "terms" | "cancellation" | null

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
  const [cardHolder, setCardHolder] = useState(session?.name || payload.customer?.name || "");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [saveCard, setSaveCard] = useState(true);

  // Net Banking state
  const [selectedBank, setSelectedBank] = useState("HDFC");
  const [bankSearch, setBankSearch] = useState("");

  // Wallet state
  const [selectedWallet, setSelectedWallet] = useState("paytm");

  // Customer / Delivery info (only from active session or active payment intent)
  const [customerName, setCustomerName] = useState(session?.name || payload.customer?.name || "");
  const [customerPhone, setCustomerPhone] = useState(session?.phone || payload.customer?.phone || "");
  const [customerEmail, setCustomerEmail] = useState(session?.email || payload.customer?.email || "");
  const [deliveryAddress, setDeliveryAddress] = useState(session?.address || payload.customer?.address || "");
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  // Coupon / Promo state
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(payload.discount > 0 ? "AUTO_APPLIED" : null);
  const [discountAmount, setDiscountAmount] = useState(payload.discount || 0);
  const [promoError, setPromoError] = useState("");

  // Mobile Order Summary collapse state
  const [summaryExpandedMobile, setSummaryExpandedMobile] = useState(false);

  // Sync query params only in demo mode or when no active checkout intent is stored
  useEffect(() => {
    if (shouldRedirectToAuth) return;
    const params = new URLSearchParams(window.location.search);
    const typeParam = params.get("type");
    if (typeParam && (isDemoMode || !hasActiveCheckoutPayload())) {
      const normalized = typeParam.toUpperCase();
      if (normalized === "PHARMACY" || normalized === "PHARMACY_ORDER") {
        switchScenario(PAYMENT_TYPES.PHARMACY_ORDER);
      } else if (normalized === "LAB" || normalized === "LAB_TEST") {
        switchScenario(PAYMENT_TYPES.LAB_TEST);
      } else {
        switchScenario(PAYMENT_TYPES.APPOINTMENT);
      }
    }
  }, [isDemoMode, shouldRedirectToAuth]);

  // Generate real QR Code when UPI QR toggle is enabled
  useEffect(() => {
    if (selectedMethod === PAYMENT_METHODS.UPI && showQrCode) {
      const upiString = `upi://pay?pa=mediverse.payments@hdfcbank&pn=MediVerse+Healthcare&am=${totalPayable}&cu=INR&tn=MediVerse-${payload.orderId}`;
      QRCode.toDataURL(upiString, { width: 220, margin: 1, color: { dark: "#181C1A", light: "#FCFBF8" } })
        .then(url => setQrDataUrl(url))
        .catch(err => console.warn("QR generation failed", err));
    }
  }, [selectedMethod, showQrCode, payload.total, discountAmount]);

  // Card brand detection helper
  const cardBrand = useMemo(() => {
    const clean = cardNumber.replace(/\s+/g, "");
    if (/^4/.test(clean)) return { name: "Visa", color: "from-blue-600 to-indigo-700" };
    if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[0-1]|2720)/.test(clean)) return { name: "Mastercard", color: "from-red-600 to-amber-600" };
    if (/^(60|65|81|82|508)/.test(clean)) return { name: "RuPay", color: "from-emerald-600 to-teal-700" };
    if (/^3[47]/.test(clean)) return { name: "Amex", color: "from-sky-600 to-cyan-700" };
    return { name: "Card", color: "from-slate-800 to-slate-900" };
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

  // Switch scenario (Appointment, Pharmacy, Lab Test) in demo mode
  const switchScenario = (typeKey) => {
    const base = SAMPLE_CHECKOUTS[typeKey];
    if (base) {
      const next = session
        ? {
            ...base,
            customer: {
              name: session.name || base.customer?.name || "",
              email: session.email || base.customer?.email || "",
              phone: session.phone || base.customer?.phone || "",
              address: session.address || base.customer?.address || "",
            },
          }
        : base;
      setPayload(next);
      setDiscountAmount(next.discount || 0);
      setAppliedPromo(next.discount > 0 ? "AUTO_APPLIED" : null);
      setPaymentState(PAYMENT_STATUS.IDLE);
      setCheckoutPayload(next);
      if (next.customer) {
        setCustomerName(prev => prev || next.customer.name || "");
        setCustomerPhone(prev => prev || next.customer.phone || "");
        setCustomerEmail(prev => prev || next.customer.email || "");
        setDeliveryAddress(prev => prev || next.customer.address || "");
      }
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
      if (showQrCode) return true;
      const cleanUpi = upiId.trim();
      if (cleanUpi.length > 0) {
        return cleanUpi.length > 3 && cleanUpi.includes("@");
      }
      return Boolean(selectedUpiApp);
    }
    if (selectedMethod === PAYMENT_METHODS.CARD) {
      const cleanNum = cardNumber.replace(/\s+/g, "");
      const cleanExp = expiry.trim();
      const cleanCvv = cvv.trim();
      return cleanNum.length >= 15 && cleanExp.length === 5 && cleanCvv.length >= 3;
    }
    if (selectedMethod === PAYMENT_METHODS.NETBANKING) {
      return Boolean(selectedBank);
    }
    if (selectedMethod === PAYMENT_METHODS.WALLET) {
      return Boolean(selectedWallet);
    }
    return true;
  }, [
    selectedMethod, customerName, customerPhone, customerEmail, deliveryAddress,
    payload.paymentType, showQrCode, selectedUpiApp, upiId, cardNumber, expiry, cvv,
    selectedBank, selectedWallet
  ]);

  useEffect(() => {
    if (isFormValid && errorMessage) {
      setErrorMessage("");
    }
  }, [isFormValid, errorMessage]);

  useEffect(() => {
    if (!activePolicyModal) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setActivePolicyModal(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePolicyModal]);

  if (shouldRedirectToAuth) {
    return (
      <div className="mv-root min-h-screen bg-[#F6F3EC] flex items-center justify-center p-6">
        <style>{FONTS}</style>
        <div className="max-w-sm w-full bg-[#FCFBF8] border border-[#DFD9CE] rounded-2xl p-6 text-center space-y-3">
          <div className="h-12 w-12 rounded-2xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#9A6B42] flex items-center justify-center mx-auto">
            <Lock size={22} />
          </div>
          <h1 className="mv-serif text-xl font-semibold text-[#181C1A]">Authentication Required</h1>
          <p className="text-xs text-[#575B56]">Redirecting you to Patient Sign In...</p>
        </div>
      </div>
    );
  }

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
      <div className="mv-root min-h-screen bg-[#181C1A] text-[#FCFBF8] flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <style>{FONTS}</style>
        <div className="max-w-md w-full bg-[#222724] border border-[#DFD9CE]/20 rounded-2xl p-8 sm:p-10 text-center relative z-10 space-y-6">
          <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-[#9A6B42]/25 border-t-[#9A6B42] animate-spin" />
            <div className="h-16 w-16 rounded-2xl bg-[#2F5D50]/25 border border-[#2F5D50]/50 flex items-center justify-center text-[#DFD9CE]">
              <Lock size={26} className="animate-pulse" />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="mv-serif text-2xl sm:text-3xl font-semibold text-[#FCFBF8]">Connecting Securely...</h2>
            <p className="text-xs text-[#DFD9CE]/80 leading-relaxed">
              Authorizing transaction of <b className="mv-mono text-[#FCFBF8] font-bold">₹{totalPayable}</b> via encrypted healthcare payment gateway.
            </p>
          </div>

          <div className="bg-[#181C1A] border border-[#DFD9CE]/15 rounded-2xl p-4 text-left space-y-2.5 text-xs">
            <div className="flex justify-between text-[#DFD9CE]/70">
              <span>Service</span>
              <span className="text-[#FCFBF8] font-semibold truncate max-w-[200px]">{payload.service?.title}</span>
            </div>
            <div className="flex justify-between text-[#DFD9CE]/70">
              <span>Recipient</span>
              <span className="text-[#FCFBF8] font-semibold">{payload.service?.provider}</span>
            </div>
            <div className="flex justify-between text-[#DFD9CE]/70">
              <span>Payment Mode</span>
              <span className="mv-mono text-[#9A6B42] font-bold uppercase">{selectedMethod}</span>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-[11px] text-[#DFD9CE]/80 font-medium bg-[#2F5D50]/20 py-2.5 px-4 rounded-xl border border-[#2F5D50]/40">
            <ShieldCheck size={14} className="text-[#9A6B42]" />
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
      <div className="mv-root min-h-screen bg-[#F6F3EC] flex flex-col items-center justify-center p-4 sm:p-6">
        <style>{FONTS}</style>
        <div className="max-w-lg w-full bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] p-6 sm:p-9 space-y-6 text-center relative overflow-hidden">
          <div className="h-1.5 w-full bg-[#2F5D50] absolute top-0 left-0" />

          <div className="h-20 w-20 rounded-2xl bg-[#EEF4F1] text-[#2F5D50] border border-[#C8DDD4] flex items-center justify-center mx-auto">
            <CheckCircle2 size={40} />
          </div>

          <div className="space-y-1.5">
            <span className="px-3 py-1 rounded-full bg-[#EEF4F1] text-[#2F5D50] border border-[#C8DDD4] text-[11px] font-bold uppercase tracking-wider inline-block">
              Payment Confirmed & Verified
            </span>
            <h1 className="mv-serif text-3xl font-semibold text-[#181C1A] tracking-tight">
              {isAppt ? "Appointment Booked" : isPharm ? "Pharmacy Order Dispatched" : "Healthcare Service Confirmed"}
            </h1>
            <p className="text-xs text-[#575B56]">
              A digital receipt and confirmation SMS have been dispatched to <b className="mv-mono text-[#181C1A]">{customerPhone}</b>
            </p>
          </div>

          {/* Receipt Breakdown Card */}
          <div className="bg-[#F6F3EC] border border-[#DFD9CE] rounded-2xl p-4 text-left space-y-2.5 text-xs">
            <div className="flex justify-between items-center pb-2.5 border-b border-[#DFD9CE]">
              <span className="text-[#575B56] font-semibold">Amount Paid</span>
              <span className="mv-mono text-lg font-bold text-[#181C1A]">₹{totalPayable}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#575B56]">Transaction ID</span>
              <span className="mv-mono text-[#181C1A] font-semibold">{paymentResult.transactionId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#575B56]">Payment Reference</span>
              <span className="mv-mono text-[#575B56] text-[11px]">{paymentResult.referenceId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#575B56]">Service</span>
              <span className="font-semibold text-[#181C1A]">{payload.service?.title}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#575B56]">Provider</span>
              <span className="text-[#181C1A]">{payload.service?.provider}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#575B56]">Payment Method</span>
              <span className="mv-mono font-bold uppercase text-[#9A6B42]">{selectedMethod}</span>
            </div>
            {isPharm && (
              <div className="flex justify-between pt-2 border-t border-[#DFD9CE]">
                <span className="text-[#575B56]">Deliver To</span>
                <span className="text-[#181C1A] text-right truncate max-w-[220px]">{deliveryAddress}</span>
              </div>
            )}
            {isAppt && (
              <div className="flex justify-between pt-2 border-t border-[#DFD9CE]">
                <span className="text-[#575B56]">Appointment Slot</span>
                <span className="mv-mono text-[#181C1A] font-semibold">{payload.service?.date} · {payload.service?.time}</span>
              </div>
            )}
          </div>

          <div className="text-[11px] text-[#575B56] flex items-center justify-center gap-1.5 font-medium">
            <Info size={13} className="text-[#9A6B42] shrink-0" />
            <span>Sandbox Mode: Ready for live Razorpay API webhook linking.</span>
          </div>

          {/* Action buttons */}
          <div className="space-y-2.5 pt-2">
            <button
              onClick={handleDownloadReceipt}
              className="w-full py-3 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF] text-[#181C1A] text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <Download size={14} /> Download Official PDF Receipt
            </button>

            <a
              href="/patient"
              className="w-full py-3.5 rounded-xl bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              Return to Patient Portal Dashboard <ArrowRight size={14} />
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
      <div className="mv-root min-h-screen bg-[#F6F3EC] flex flex-col items-center justify-center p-4 sm:p-6">
        <style>{FONTS}</style>
        <div className="max-w-md w-full bg-[#FCFBF8] rounded-2xl border border-[#E8CFC5] p-6 sm:p-8 space-y-6 text-center">
          <div className="h-16 w-16 rounded-2xl bg-[#FBF2EE] text-[#A95335] border border-[#E8CFC5] flex items-center justify-center mx-auto">
            <AlertCircle size={32} />
          </div>

          <div className="space-y-1.5">
            <h2 className="mv-serif text-2xl font-semibold text-[#181C1A]">Payment Could Not Complete</h2>
            <p className="text-xs text-[#A95335] font-semibold bg-[#FBF2EE] p-3 rounded-xl border border-[#E8CFC5]">
              {errorMessage || "We were unable to process your payment. No funds were debited from your account."}
            </p>
          </div>

          <p className="text-xs text-[#575B56] leading-relaxed">
            Please ensure you have sufficient balance, verified daily transaction limits with your bank, or try another payment method.
          </p>

          <div className="space-y-2 pt-2">
            <button
              onClick={() => setPaymentState(PAYMENT_STATUS.IDLE)}
              className="w-full py-3.5 rounded-xl bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
            >
              <RefreshCw size={14} /> Try Again / Select Another Method
            </button>
            <a
              href="/patient"
              className="w-full py-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-[#575B56] text-xs font-bold hover:bg-[#EDE8DF] hover:text-[#181C1A] transition-all flex items-center justify-center gap-1.5"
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
    <div className="mv-root min-h-screen bg-[#F6F3EC] text-[#181C1A] flex flex-col">
      <style>{FONTS}</style>
      {/* ─── 1. TOP HEADER ─── */}
      <header className="sticky top-0 z-40 bg-[#FCFBF8]/95 backdrop-blur-md border-b border-[#DFD9CE]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <a
              href="/patient"
              className="p-2 rounded-xl text-[#575B56] hover:text-[#181C1A] hover:bg-[#EDE8DF] transition-colors"
              title="Return to Patient Portal"
              aria-label="Return to Patient Portal"
            >
              <ArrowLeft size={18} />
            </a>
            
            <a href="/" className="flex items-center gap-2.5 select-none">
              <div className="h-9 w-9 rounded-xl bg-[#181C1A] flex items-center justify-center text-[#FCFBF8]">
                <Activity size={18} />
              </div>
              <div className="flex items-center gap-1">
                <span className="mv-serif text-xl font-bold text-[#181C1A] tracking-tight">MediVerse</span>
                <span className="mv-serif text-xl font-semibold italic text-[#9A6B42]">Ai</span>
              </div>
            </a>

            <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-[#DFD9CE] text-xs text-[#575B56] font-medium">
              <ShieldCheck size={14} className="text-[#2F5D50]" />
              <span>Secure Healthcare Checkout</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EDE8DF] border border-[#DFD9CE] text-[#575B56] text-[11px] font-semibold">
              <Lock size={12} className="text-[#9A6B42]" />
              <span className="mv-mono">256-Bit SSL</span>
            </div>
            
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-full bg-[#2F5D50] text-[#FCFBF8] flex items-center justify-center text-xs font-bold mv-mono">
                {(customerName || "Patient").trim().split(/\s+/).filter(Boolean).map(n => n[0]).join("").slice(0, 2).toUpperCase() || "P"}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-[#181C1A] leading-none">{customerName || "Patient"}</p>
                <p className="text-[10px] text-[#575B56] mt-0.5">{hasActiveSession ? "Verified Patient" : "Checkout Session"}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ─── 2. DEMO CONTEXT SWITCHER (Only shown when ?demo=1 is in URL) ─── */}
      {isDemoMode && (
        <div className="bg-[#EDE8DF] border-b border-[#DFD9CE] py-2.5 px-4">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 text-[#181C1A] font-semibold">
              <Sparkles size={14} className="text-[#9A6B42]" />
              <span>Universal Healthcare Checkout:</span>
              <span className="text-[#575B56] font-normal hidden sm:inline">Select service scenario to preview dynamic summary & pricing</span>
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
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    payload.paymentType === tab.type
                      ? "bg-[#181C1A] text-[#FCFBF8]"
                      : "bg-[#FCFBF8] text-[#575B56] border border-[#DFD9CE] hover:border-[#2F5D50]"
                  }`}
                >
                  <tab.icon size={12} />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── 3. MAIN CHECKOUT CONTAINER ─── */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* ═════════════════════════════════════════════════
              LEFT COLUMN: CUSTOMER INFO & PAYMENT METHODS (7 cols)
              ═════════════════════════════════════════════════ */}
          <div className="lg:col-span-7 space-y-6">

            {/* 1. Customer & Billing Details Card */}
            <section className="bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] p-6 space-y-4">
              <div className="flex items-center justify-between pb-3.5 border-b border-[#DFD9CE]">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#2F5D50] flex items-center justify-center">
                    <User size={16} />
                  </div>
                  <div>
                    <h2 className="mv-serif text-lg font-semibold text-[#181C1A] leading-tight">Patient & Billing Information</h2>
                    <p className="text-[11px] text-[#575B56]">
                      {hasActiveSession ? "Pre-populated from your active MediVerse session" : "Enter patient contact details for receipt & confirmation"}
                    </p>
                  </div>
                </div>
                {hasActiveSession && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EEF4F1] text-[#2F5D50] border border-[#C8DDD4]">
                    ABDM Verified
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[#575B56] font-semibold mb-1">Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter patient full name"
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] focus:ring-1 focus:ring-[#2F5D50]/30 focus:border-[#2F5D50] outline-none text-[#181C1A] font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[#575B56] font-semibold mb-1">Mobile Contact</label>
                  <input
                    type="tel"
                    placeholder="e.g. +91 98XXXXXXXX"
                    value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] focus:ring-1 focus:ring-[#2F5D50]/30 focus:border-[#2F5D50] outline-none text-[#181C1A] mv-mono font-medium"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[#575B56] font-semibold mb-1">Email for Receipt & Appointment Confirmation</label>
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={customerEmail}
                    onChange={e => setCustomerEmail(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] focus:ring-1 focus:ring-[#2F5D50]/30 focus:border-[#2F5D50] outline-none text-[#181C1A] font-medium"
                  />
                </div>

                {/* Delivery Address for Pharmacy Orders */}
                {payload.paymentType === PAYMENT_TYPES.PHARMACY_ORDER && (
                  <div className="sm:col-span-2 pt-2.5 border-t border-[#DFD9CE]">
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-[#575B56] font-semibold flex items-center gap-1">
                        <MapPin size={13} className="text-[#9A6B42]" /> Medicine Home Delivery Address
                      </label>
                      <button
                        type="button"
                        onClick={() => setIsEditingAddress(v => !v)}
                        className="text-[11px] text-[#2F5D50] font-bold hover:underline cursor-pointer"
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
                        className="w-full px-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] focus:ring-1 focus:ring-[#2F5D50]/30 focus:border-[#2F5D50] outline-none text-[#181C1A] text-xs resize-none"
                      />
                    ) : (
                      <div className="p-3 bg-[#F6F3EC] rounded-xl border border-[#DFD9CE] text-[#181C1A] text-xs flex items-start gap-2">
                        <MapPin size={14} className="text-[#9A6B42] shrink-0 mt-0.5" />
                        <p className="font-medium leading-relaxed">{deliveryAddress}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* 2. Payment Method Selector */}
            <section className="bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] p-6 space-y-6">
              <div className="flex items-center justify-between pb-3.5 border-b border-[#DFD9CE]">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#2F5D50] flex items-center justify-center">
                    <CreditCard size={16} />
                  </div>
                  <div>
                    <h2 className="mv-serif text-lg font-semibold text-[#181C1A] leading-tight">Select Payment Method</h2>
                    <p className="text-[11px] text-[#575B56]">Choose your preferred UPI, Card, Net Banking or Wallet</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-[#575B56] font-medium">
                  <Lock size={12} className="text-[#2F5D50]" /> End-to-End Encrypted
                </div>
              </div>

              {/* Payment Methods Tab Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { id: PAYMENT_METHODS.UPI, label: "UPI", sub: "GPay, PhonePe" },
                  { id: PAYMENT_METHODS.CARD, label: "Cards", sub: "Debit / Credit" },
                  { id: PAYMENT_METHODS.NETBANKING, label: "NetBanking", sub: "All Banks" },
                  { id: PAYMENT_METHODS.WALLET, label: "Wallets", sub: "Paytm, Amazon" },
                ].map(m => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => { setSelectedMethod(m.id); setErrorMessage(""); }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      selectedMethod === m.id
                        ? "border-[#2F5D50] bg-[#EEF4F1]/70"
                        : "border-[#DFD9CE] bg-[#FCFBF8] hover:border-[#9A6B42]/50 hover:bg-[#EDE8DF]/40"
                    }`}
                  >
                    <div className="flex items-center justify-end mb-2">
                      <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                        selectedMethod === m.id ? "border-[#2F5D50] bg-[#2F5D50] text-[#FCFBF8]" : "border-[#DFD9CE]"
                      }`}>
                        {selectedMethod === m.id && <div className="h-1.5 w-1.5 rounded-full bg-[#FCFBF8]" />}
                      </div>
                    </div>
                    <div>
                      <p className={`text-xs font-bold leading-tight ${selectedMethod === m.id ? "text-[#2F5D50]" : "text-[#181C1A]"}`}>
                        {m.label}
                      </p>
                      <p className="text-[10px] text-[#575B56] font-medium truncate mt-0.5">{m.sub}</p>
                    </div>
                  </button>
                ))}
              </div>

              {/* ─── TAB 1: UPI PAYMENT ─── */}
              {selectedMethod === PAYMENT_METHODS.UPI && (
                <div className="space-y-4 pt-2 mv-fade-up">
                  {/* Popular UPI Apps */}
                  <div>
                    <label className="block text-xs font-bold text-[#181C1A] mb-2">Instant UPI App Checkout</label>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {UPI_APPS.map(app => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => {
                            const cleanPhone = customerPhone.replace(/\D/g, "");
                            setSelectedUpiApp(app.id);
                            setShowQrCode(false);
                            setErrorMessage("");
                            if (cleanPhone) {
                              setUpiId(`${cleanPhone}${app.handle}`);
                              setIsUpiVerified(true);
                            } else {
                              setUpiId("");
                              setIsUpiVerified(false);
                            }
                          }}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            selectedUpiApp === app.id && !showQrCode
                              ? "border-[#2F5D50] bg-[#EEF4F1]/70 text-[#181C1A]"
                              : "border-[#DFD9CE] bg-[#F6F3EC]/70 hover:bg-[#FCFBF8] text-[#575B56]"
                          }`}
                        >
                          <div className={`h-8 w-8 mx-auto rounded-lg bg-gradient-to-br ${app.color} text-white flex items-center justify-center text-xs font-bold mb-1.5`}>
                            {app.name[0]}
                          </div>
                          <span className="text-[11px] font-semibold block truncate">{app.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Manual UPI ID Input & Verify */}
                  <div className="pt-2">
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="text-xs font-bold text-[#181C1A]">Or Enter UPI ID / VPA</label>
                      {isUpiVerified && (
                        <span className="text-[11px] font-bold text-[#2F5D50] flex items-center gap-1">
                          <CheckCircle2 size={13} /> Verified UPI Address
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Smartphone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#575B56] pointer-events-none" />
                        <input
                          type="text"
                          placeholder="e.g. yourname@okhdfcbank or 98209XXXXX@paytm"
                          value={upiId}
                          onChange={e => {
                            const val = e.target.value;
                            setUpiId(val);
                            setIsUpiVerified(false);
                            setShowQrCode(false);
                            if (val.trim()) {
                              setSelectedUpiApp(null);
                            }
                          }}
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] focus:ring-1 focus:ring-[#2F5D50]/30 focus:border-[#2F5D50] outline-none text-xs text-[#181C1A] mv-mono font-medium"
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
                        className="px-4 py-2.5 rounded-xl border border-[#DFD9CE] bg-[#EDE8DF] hover:bg-[#E2DBD0] text-[#181C1A] text-xs font-bold transition-colors cursor-pointer"
                      >
                        Verify
                      </button>
                    </div>
                    <p className="text-[10px] text-[#575B56] mt-1">A payment collect request will be sent to your UPI application upon tapping Pay.</p>
                  </div>

                  {/* Dynamic QR Code option */}
                  <div className="pt-3 border-t border-[#DFD9CE]">
                    <button
                      type="button"
                      onClick={() => setShowQrCode(v => !v)}
                      className="text-xs font-bold text-[#2F5D50] hover:text-[#181C1A] flex items-center gap-1 cursor-pointer"
                    >
                      {showQrCode ? "Hide UPI QR Code" : <>Scan UPI QR Code instead <ArrowRight size={13} /></>}
                    </button>

                    {showQrCode && (
                      <div className="mt-3 p-4 bg-[#F6F3EC] border border-[#DFD9CE] rounded-2xl flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left mv-fade-up">
                        {qrDataUrl ? (
                          <img src={qrDataUrl} alt="MediVerse UPI QR Code" className="w-36 h-36 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] p-1 shrink-0" />
                        ) : (
                          <div className="w-36 h-36 rounded-xl bg-[#EDE8DF] flex items-center justify-center text-xs text-[#575B56]">Generating QR...</div>
                        )}
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-[#181C1A]">Scan & Pay via any UPI App</p>
                          <p className="text-[11px] text-[#575B56] leading-relaxed">
                            Open Google Pay, PhonePe, Paytm, or BHIM on your smartphone, point the camera at this QR code, and approve the payment of <b className="mv-mono text-[#181C1A]">₹{totalPayable}</b>.
                          </p>
                          <div className="pt-2 flex items-center justify-center sm:justify-start gap-1 text-[11px] text-[#2F5D50] font-bold">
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
                  {/* Editorial Luxury Card Preview */}
                  <div className="p-5 rounded-2xl bg-[#181C1A] border border-[#9A6B42]/40 text-[#FCFBF8] space-y-4 relative overflow-hidden">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] uppercase tracking-widest font-bold text-[#DFD9CE]/80">MediVerse SafePay</span>
                      <span className="font-bold text-sm tracking-wider text-[#9A6B42]">{cardBrand.name}</span>
                    </div>

                    <div className="h-6 w-9 rounded-md bg-[#9A6B42]/80 border border-[#DFD9CE]/40 flex items-center justify-center">
                      <div className="h-3 w-4 border border-[#181C1A]/40 rounded-xs" />
                    </div>

                    <div className="mv-mono text-base sm:text-lg tracking-widest text-[#FCFBF8]">
                      {cardNumber || "•••• •••• •••• ••••"}
                    </div>

                    <div className="flex justify-between items-end text-xs">
                      <div>
                        <span className="text-[9px] uppercase tracking-wider block text-[#DFD9CE]/70">Card Holder</span>
                        <span className="font-semibold tracking-wide truncate max-w-[180px] block">{cardHolder || "PATIENT NAME"}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase tracking-wider block text-[#DFD9CE]/70">Expires</span>
                        <span className="mv-mono font-semibold tracking-wide">{expiry || "MM/YY"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Card Form Inputs */}
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-[#181C1A] mb-1">Card Number</label>
                      <div className="relative">
                        <CreditCard size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#575B56] pointer-events-none" />
                        <input
                          type="text"
                          required
                          placeholder="4532 8820 9910 8271"
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          maxLength={19}
                          className="w-full pl-10 pr-16 py-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] focus:ring-1 focus:ring-[#2F5D50]/30 focus:border-[#2F5D50] outline-none text-xs text-[#181C1A] mv-mono font-medium"
                        />
                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#9A6B42]">
                          {cardBrand.name}
                        </span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#181C1A] mb-1">Cardholder Name</label>
                      <input
                        type="text"
                        required
                        placeholder="Name as printed on card"
                        value={cardHolder}
                        onChange={e => setCardHolder(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] focus:ring-1 focus:ring-[#2F5D50]/30 focus:border-[#2F5D50] outline-none text-xs text-[#181C1A] font-medium"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-[#181C1A] mb-1">Expiry Date</label>
                        <input
                          type="text"
                          required
                          placeholder="MM/YY"
                          value={expiry}
                          onChange={handleExpiryChange}
                          maxLength={5}
                          className="w-full px-3 py-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] focus:ring-1 focus:ring-[#2F5D50]/30 focus:border-[#2F5D50] outline-none text-xs text-[#181C1A] mv-mono font-medium"
                        />
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="text-xs font-bold text-[#181C1A]">CVV Security Code</label>
                          <span title="3 digits on back of Visa/Mastercard, 4 on front of Amex" className="text-[#575B56] hover:text-[#181C1A] cursor-pointer">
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
                          className="w-full px-3 py-2.5 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] focus:ring-1 focus:ring-[#2F5D50]/30 focus:border-[#2F5D50] outline-none text-xs text-[#181C1A] mv-mono font-medium"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="checkbox"
                        id="saveCardBox"
                        checked={saveCard}
                        onChange={e => setSaveCard(e.target.checked)}
                        className="h-4 w-4 rounded border-[#DFD9CE] accent-[#2F5D50] cursor-pointer"
                      />
                      <label htmlFor="saveCardBox" className="text-xs text-[#575B56] font-medium cursor-pointer">
                        Save card securely for faster healthcare consultations (RBI Tokenized)
                      </label>
                    </div>

                    {/* Supported Cards */}
                    <div className="pt-2 flex items-center gap-2 text-[11px] text-[#575B56] font-semibold">
                      <span>Supported:</span>
                      <span className="px-2 py-0.5 rounded bg-[#EDE8DF] border border-[#DFD9CE] font-bold text-[#181C1A]">Visa</span>
                      <span className="px-2 py-0.5 rounded bg-[#EDE8DF] border border-[#DFD9CE] font-bold text-[#181C1A]">Mastercard</span>
                      <span className="px-2 py-0.5 rounded bg-[#EDE8DF] border border-[#DFD9CE] font-bold text-[#181C1A]">RuPay</span>
                      <span className="px-2 py-0.5 rounded bg-[#EDE8DF] border border-[#DFD9CE] font-bold text-[#181C1A]">Amex</span>
                    </div>
                  </div>
                </div>
              )}

              {/* ─── TAB 3: NET BANKING ─── */}
              {selectedMethod === PAYMENT_METHODS.NETBANKING && (
                <div className="space-y-4 pt-2 mv-fade-up">
                  <div>
                    <label className="block text-xs font-bold text-[#181C1A] mb-2">Popular Indian Banks</label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {POPULAR_BANKS.map(bank => (
                        <button
                          key={bank.id}
                          type="button"
                          onClick={() => setSelectedBank(bank.id)}
                          className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                            selectedBank === bank.id
                              ? "border-[#2F5D50] bg-[#EEF4F1]/70 text-[#2F5D50]"
                              : "border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF]/40 text-[#181C1A]"
                          }`}
                        >
                          <span className="text-xs font-bold truncate">{bank.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#181C1A] mb-1.5">Or Choose from All Banks</label>
                    <select
                      value={selectedBank}
                      onChange={e => setSelectedBank(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#DFD9CE] focus:ring-1 focus:ring-[#2F5D50]/30 focus:border-[#2F5D50] outline-none text-xs text-[#181C1A] bg-[#FCFBF8] cursor-pointer font-medium"
                    >
                      {ALL_BANKS.map(b => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                    <p className="text-[10px] text-[#575B56] mt-1">You will be redirected to your bank's secure net banking portal to authenticate.</p>
                  </div>
                </div>
              )}

              {/* ─── TAB 4: WALLETS ─── */}
              {selectedMethod === PAYMENT_METHODS.WALLET && (
                <div className="space-y-3 pt-2 mv-fade-up">
                  <label className="block text-xs font-bold text-[#181C1A] mb-1">Supported Digital Wallets</label>
                  <div className="space-y-2">
                    {WALLET_PROVIDERS.map(w => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setSelectedWallet(w.id)}
                        className={`w-full p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-left ${
                          selectedWallet === w.id
                            ? "border-[#2F5D50] bg-[#EEF4F1]/70"
                            : "border-[#DFD9CE] bg-[#FCFBF8] hover:bg-[#EDE8DF]/40"
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold text-[#181C1A]">{w.name}</p>
                          <span className="text-[10px] text-[#2F5D50] font-semibold">{w.badge}</span>
                        </div>
                        <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                          selectedWallet === w.id ? "border-[#2F5D50] bg-[#2F5D50] text-[#FCFBF8]" : "border-[#DFD9CE]"
                        }`}>
                          {selectedWallet === w.id && <div className="h-1.5 w-1.5 rounded-full bg-[#FCFBF8]" />}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Trust and Safety Badges */}
            <div className="p-4 bg-[#EDE8DF]/75 border border-[#DFD9CE] rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs text-[#575B56]">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-[#2F5D50]" />
                <span className="font-semibold text-[#181C1A]">100% Refund Protection</span>
                <span>• Full refund if appointment cancelled</span>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-bold text-[#181C1A]">
                <span className="inline-flex items-center gap-1"><Lock size={12} className="text-[#9A6B42]" /> RBI Compliant</span>
                <span className="inline-flex items-center gap-1"><ShieldCheck size={12} className="text-[#2F5D50]" /> PCI-DSS Level 1</span>
              </div>
            </div>

          </div>

          {/* ═════════════════════════════════════════════════
              RIGHT COLUMN: DYNAMIC ORDER SUMMARY & PAY BUTTON (5 cols)
              ═════════════════════════════════════════════════ */}
          <div className="lg:col-span-5 sticky top-24 space-y-4">
            
            <div className="bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] p-6 space-y-5">
              
              {/* Header */}
              <div className="flex justify-between items-center pb-3.5 border-b border-[#DFD9CE]">
                <div>
                  <h3 className="mv-serif text-xl font-semibold text-[#181C1A] leading-tight">
                    {payload.paymentType === PAYMENT_TYPES.PHARMACY_ORDER 
                      ? "Medical Store Order" 
                      : payload.paymentType === PAYMENT_TYPES.LAB_TEST
                      ? "Diagnostic Lab Summary"
                      : "Appointment Summary"}
                  </h3>
                  <p className="text-[11px] text-[#575B56] mv-mono mt-0.5">ID: {payload.orderId}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#EDE8DF] border border-[#DFD9CE] text-[#9A6B42] text-[10px] font-bold uppercase tracking-wider">
                  {payload.paymentType}
                </span>
              </div>

              {/* Service Details Card (Dynamic) */}
              <div className="p-3.5 rounded-2xl bg-[#F6F3EC] border border-[#DFD9CE] space-y-2.5">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-xl bg-[#2F5D50] text-[#FCFBF8] flex items-center justify-center font-bold text-sm shrink-0">
                    {payload.paymentType === PAYMENT_TYPES.PHARMACY_ORDER ? <Pill size={18} /> : payload.paymentType === PAYMENT_TYPES.LAB_TEST ? <HeartPulse size={18} /> : <Stethoscope size={18} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-xs font-bold text-[#181C1A] truncate">{payload.service?.title}</h4>
                    <p className="text-[11px] text-[#575B56] truncate">{payload.service?.subtitle || payload.service?.provider}</p>
                    <p className="text-[10px] text-[#9A6B42] font-bold mt-0.5">{payload.service?.provider}</p>
                  </div>
                </div>

                {/* Scheduling Details */}
                {payload.service?.date && (
                  <div className="pt-2.5 border-t border-[#DFD9CE] flex items-center justify-between text-[11px] text-[#575B56]">
                    <span className="flex items-center gap-1.5 font-medium mv-mono text-[#181C1A]">
                      <Calendar size={12} className="text-[#9A6B42]" /> {payload.service.date}
                    </span>
                    <span className="flex items-center gap-1.5 font-semibold mv-mono text-[#181C1A]">
                      <Clock size={12} className="text-[#9A6B42]" /> {payload.service.time}
                    </span>
                  </div>
                )}
              </div>

              {/* Items List (Pharmacy or Lab Test) */}
              {payload.items && payload.items.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#575B56]">Order Items ({payload.items.length})</p>
                  <div className="max-h-44 overflow-y-auto divide-y divide-[#DFD9CE]/60 pr-1 space-y-1">
                    {payload.items.map(item => {
                      const unitPrice = Number(item.price ?? item.unitPrice ?? 0);
                      const qty = Number(item.quantity || item.qty || 1);
                      return (
                        <div key={item.id} className="flex justify-between items-center py-1.5 text-xs">
                          <div className="min-w-0 pr-2">
                            <p className="font-semibold text-[#181C1A] truncate">{item.name}</p>
                            <p className="text-[10px] text-[#575B56] mv-mono">Qty: {qty} × ₹{unitPrice}</p>
                          </div>
                          <span className="mv-mono font-bold text-[#181C1A] shrink-0">₹{unitPrice * qty}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Promo Code Voucher Input */}
              <div className="pt-1">
                {appliedPromo ? (
                  <div className="p-2.5 rounded-xl bg-[#EEF4F1] border border-[#C8DDD4] flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-[#2F5D50] font-bold">
                      <Tag size={13} className="text-[#2F5D50]" />
                      <span>Code <b className="mv-mono">{appliedPromo}</b> applied (<span className="mv-mono">-₹{discountAmount}</span>)</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      className="text-xs text-[#A95335] hover:underline font-bold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#575B56] pointer-events-none" />
                        <input
                          type="text"
                          placeholder="Coupon Code (e.g. HEALTH50)"
                          value={promoCodeInput}
                          onChange={e => setPromoCodeInput(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#DFD9CE] bg-[#FCFBF8] text-xs focus:ring-1 focus:ring-[#2F5D50]/30 focus:border-[#2F5D50] uppercase mv-mono font-semibold outline-none text-[#181C1A]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleApplyPromo()}
                        className="px-3.5 py-2 rounded-xl bg-[#EDE8DF] hover:bg-[#DFD9CE] text-[#181C1A] text-xs font-bold transition-colors cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {promoError && <p className="text-[10px] text-[#A95335] font-semibold">{promoError}</p>}
                    
                    {/* Quick tap demo codes */}
                    <div className="flex items-center gap-1.5 text-[10px] text-[#575B56]">
                      <span>Try:</span>
                      <button
                        type="button"
                        onClick={() => handleApplyPromo("HEALTH50")}
                        className="mv-mono font-bold text-[#2F5D50] hover:underline cursor-pointer"
                      >
                        HEALTH50
                      </button>
                      <span>•</span>
                      <button
                        type="button"
                        onClick={() => handleApplyPromo("MEDIVERSE10")}
                        className="mv-mono font-bold text-[#2F5D50] hover:underline cursor-pointer"
                      >
                        MEDIVERSE10
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Financial Price Breakdown */}
              <div className="pt-3 border-t border-[#DFD9CE] space-y-2 text-xs">
                <div className="flex justify-between text-[#575B56]">
                  <span>Subtotal / Base Fee</span>
                  <span className="mv-mono font-semibold text-[#181C1A]">₹{payload.subtotal}</span>
                </div>

                {payload.platformFee > 0 && (
                  <div className="flex justify-between text-[#575B56]">
                    <span className="flex items-center gap-1">
                      Platform Care Fee
                      <span title="Maintains 24/7 tele-health infrastructure and cloud EHR synchronization" className="text-[#575B56] cursor-pointer">
                        <Info size={11} />
                      </span>
                    </span>
                    <span className="mv-mono font-semibold text-[#181C1A]">₹{payload.platformFee}</span>
                  </div>
                )}

                {payload.deliveryFee > 0 && (
                  <div className="flex justify-between text-[#575B56]">
                    <span>Express Medicine Delivery</span>
                    <span className="mv-mono font-semibold text-[#181C1A]">₹{payload.deliveryFee}</span>
                  </div>
                )}

                {payload.tax > 0 && (
                  <div className="flex justify-between text-[#575B56]">
                    <span>GST (5%)</span>
                    <span className="mv-mono font-semibold text-[#181C1A]">₹{payload.tax}</span>
                  </div>
                )}

                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#2F5D50] font-bold">
                    <span>Healthcare Promo Discount</span>
                    <span className="mv-mono">-₹{discountAmount}</span>
                  </div>
                )}

                {/* Grand Total */}
                <div className="pt-3 border-t border-[#DFD9CE] flex justify-between items-baseline">
                  <div>
                    <span className="text-xs uppercase tracking-wider font-bold text-[#575B56] block">Total Payable</span>
                    <span className="text-[10px] text-[#575B56] font-medium">Inclusive of all clinical taxes</span>
                  </div>
                  <span className="mv-mono text-2xl font-bold text-[#181C1A] tracking-tight">₹{totalPayable}</span>
                </div>
              </div>

              {/* Primary Action Button */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleProceedPayment}
                  disabled={!isFormValid}
                  className={`w-full py-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.99] ${
                    isFormValid
                      ? "bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] cursor-pointer"
                      : "bg-[#EDE8DF] text-[#8C8F88] border border-[#DFD9CE] cursor-not-allowed"
                  }`}
                >
                  <Lock size={15} />
                  <span>Pay <span className="mv-mono">₹{totalPayable}</span> Securely</span>
                </button>

                {!isFormValid && (
                  <p className="text-[11px] text-[#9A6B42] text-center mt-2 font-medium">
                    Please provide complete patient contact info and payment details above.
                  </p>
                )}
              </div>

              {/* Cancellation policy note */}
              <p className="text-[10px] text-[#575B56] text-center leading-normal">
                By tapping Pay, you agree to MediVerse AI's{" "}
                <button
                  type="button"
                  onClick={() => setActivePolicyModal("terms")}
                  className="underline hover:text-[#181C1A] cursor-pointer font-medium"
                >
                  Terms of Service
                </button>{" "}
                and{" "}
                <button
                  type="button"
                  onClick={() => setActivePolicyModal("cancellation")}
                  className="underline hover:text-[#181C1A] cursor-pointer font-medium"
                >
                  Cancellation Policy
                </button>.
              </p>

            </div>

          </div>

        </div>
      </main>

      {/* Terms of Service & Cancellation Policy Modal */}
      {activePolicyModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="policy-modal-title"
          className="fixed inset-0 z-50 bg-[#181C1A]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActivePolicyModal(null)}
        >
          <div
            className="bg-[#FCFBF8] rounded-2xl border border-[#DFD9CE] max-w-lg w-full p-6 space-y-4 text-left mv-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#DFD9CE]">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-[#EDE8DF] border border-[#DFD9CE] text-[#2F5D50] flex items-center justify-center">
                  <FileText size={18} />
                </div>
                <div>
                  <h3 id="policy-modal-title" className="mv-serif text-lg font-semibold text-[#181C1A]">
                    {activePolicyModal === "terms" ? "MediVerse Terms of Service" : "Cancellation & Refund Policy"}
                  </h3>
                  <p className="text-[11px] text-[#575B56]">Updated for MediVerse AI Unified Healthcare Platform</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePolicyModal(null)}
                aria-label="Close modal"
                className="p-2 rounded-xl text-[#575B56] hover:text-[#181C1A] hover:bg-[#EDE8DF] transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {activePolicyModal === "terms" ? (
              <div className="space-y-3 text-xs text-[#575B56] leading-relaxed max-h-72 overflow-y-auto pr-1">
                <p>
                  <strong className="text-[#181C1A]">1. Clinical & Pharmacy Intermediary:</strong> MediVerse AI coordinates appointment scheduling, OPD queue reservations, diagnostic bookings, and licensed pharmacy dispatches between patients and verified healthcare providers.
                </p>
                <p>
                  <strong className="text-[#181C1A]">2. Payment & Encryption:</strong> All payments are processed through PCI-DSS Level 1 compliant rails using 256-bit TLS encryption. MediVerse never stores raw CVV codes or un-tokenized card credentials.
                </p>
                <p>
                  <strong className="text-[#181C1A]">3. Patient Responsibility:</strong> Please ensure accurate contact details and valid prescriptions where required for Schedule H/H1 medications.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-[#575B56] leading-relaxed max-h-72 overflow-y-auto pr-1">
                <p>
                  <strong className="text-[#181C1A]">1. Doctor & Clinic Appointments:</strong> Cancellations made at least 2 hours before the scheduled consultation slot qualify for a 100% refund of the consultation fee to the original payment source within 3–5 business days.
                </p>
                <p>
                  <strong className="text-[#181C1A]">2. Provider-Initiated Rescheduling:</strong> If a specialist or hospital reschedules or cancels your slot, you receive an automatic full refund including the platform care fee.
                </p>
                <p>
                  <strong className="text-[#181C1A]">3. Pharmacy & Lab Orders:</strong> Medicine orders may be cancelled prior to pharmacy dispatch. Diagnostic home-collection bookings may be cancelled or rescheduled up to 4 hours prior to sample pickup.
                </p>
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setActivePolicyModal(null)}
                className="px-5 py-2.5 rounded-xl bg-[#181C1A] hover:bg-[#2F5D50] text-[#FCFBF8] text-xs font-bold transition-colors cursor-pointer"
              >
                I Understand
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
