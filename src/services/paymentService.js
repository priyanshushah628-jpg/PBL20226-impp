/**
 * MediVerse Universal Payment Service
 * 
 * Provides a clean abstraction layer for handling universal healthcare checkouts:
 * - Doctor Appointments
 * - Pharmacy & Medical Store Orders
 * - Lab Tests & Diagnostics
 * - Ambulance & Future Services
 * 
 * RAZORPAY READINESS:
 * When Razorpay is integrated, this service will call the backend API:
 *   1. POST /api/payment/create-order -> returns razorpayOrderId
 *   2. window.Razorpay.open(...)
 *   3. POST /api/payment/verify -> verifies payment signature on backend
 * 
 * Currently runs in frontend mock/sandbox mode without storing sensitive card details.
 */

import { BACKEND_URL } from "../../apiConfig";

function getDynamicFormattedDate(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function getDynamicIsoDate(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split("T")[0];
}

export const PAYMENT_TYPES = {
  APPOINTMENT: "APPOINTMENT",
  PHARMACY_ORDER: "PHARMACY_ORDER",
  LAB_TEST: "LAB_TEST",
  AMBULANCE: "AMBULANCE",
  OTHER: "OTHER",
};

export const PAYMENT_METHODS = {
  UPI: "upi",
  CARD: "card",
  NETBANKING: "netbanking",
  WALLET: "wallet",
};

export const PAYMENT_STATUS = {
  IDLE: "idle",
  PROCESSING: "processing",
  SUCCESS: "success",
  FAILED: "failed",
  CANCELLED: "cancelled",
  PENDING: "pending",
};

export const POPULAR_BANKS = [
  { id: "HDFC", name: "HDFC Bank", code: "HDFC" },
  { id: "ICICI", name: "ICICI Bank", code: "ICICI" },
  { id: "SBI", name: "State Bank of India", code: "SBIN" },
  { id: "AXIS", name: "Axis Bank", code: "UTIB" },
  { id: "KOTAK", name: "Kotak Mahindra Bank", code: "KKBK" },
  { id: "PNB", name: "Punjab National Bank", code: "PUNB" },
];

export const ALL_BANKS = [
  ...POPULAR_BANKS,
  { id: "BOB", name: "Bank of Baroda", code: "BARB" },
  { id: "INDUSIND", name: "IndusInd Bank", code: "INDB" },
  { id: "YES", name: "Yes Bank", code: "YESB" },
  { id: "IDFC", name: "IDFC FIRST Bank", code: "IDFB" },
  { id: "CANARA", name: "Canara Bank", code: "CNRB" },
  { id: "UNION", name: "Union Bank of India", code: "UBIN" },
  { id: "FEDERAL", name: "Federal Bank", code: "FDRL" },
];

export const WALLET_PROVIDERS = [
  { id: "paytm", name: "Paytm Wallet", badge: "Instant" },
  { id: "phonepe", name: "PhonePe Wallet", badge: "Instant" },
  { id: "amazonpay", name: "Amazon Pay", badge: "Cashback Available" },
  { id: "mobikwik", name: "MobiKwik", badge: "SuperCash" },
  { id: "airtel", name: "Airtel Payments Bank", badge: "Secure" },
];

export const UPI_APPS = [
  { id: "gpay", name: "Google Pay", handle: "@okaxis", color: "from-blue-500 to-emerald-500" },
  { id: "phonepe", name: "PhonePe", handle: "@ybl", color: "from-purple-600 to-indigo-600" },
  { id: "paytm", name: "Paytm UPI", handle: "@paytm", color: "from-sky-500 to-blue-600" },
  { id: "bhim", name: "BHIM UPI", handle: "@upi", color: "from-emerald-500 to-teal-600" },
  { id: "cred", name: "CRED UPI", handle: "@cred", color: "from-slate-800 to-black" },
];

export const PROMO_CODES = {
  "MEDIVERSE10": { discountPercent: 10, maxDiscount: 150, description: "10% off up to ₹150 on healthcare services" },
  "HEALTH50": { discountFlat: 50, minOrder: 300, description: "Flat ₹50 off on orders above ₹300" },
  "FIRSTFREE": { discountPercent: 100, maxDiscount: 500, description: "100% off consultation for demo review" },
};

/**
 * Creates and validates a normalized payment request payload.
 */
export function createPaymentPayload({
  orderId,
  paymentType = PAYMENT_TYPES.APPOINTMENT,
  customer = {},
  service = {},
  items = [],
  subtotal = 0,
  deliveryFee = 0,
  platformFee = 20,
  discount = 0,
  tax = 0,
  total,
  currency = "INR",
  createdAt,
  metadata = {},
}) {
  const finalSubtotal = Number(subtotal) || 0;
  const finalDelivery = Number(deliveryFee) || 0;
  const finalPlatform = Number(platformFee) || 0;
  const finalDiscount = Number(discount) || 0;
  const finalTax = Number(tax) || 0;

  const computedTotal = Math.max(0, finalSubtotal + finalDelivery + finalPlatform + finalTax - finalDiscount);
  const finalTotal = total !== undefined && total !== null && !Number.isNaN(Number(total))
    ? Number(total)
    : computedTotal;

  return {
    orderId: orderId || metadata.orderId || `MV-ORD-${Date.now().toString(36).toUpperCase()}`,
    paymentType,
    customer: {
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
      ...customer,
    },
    service: {
      title: service.title || "Doctor Consultation",
      subtitle: service.subtitle || "Cardiology Specialist",
      provider: service.provider || "Surana Hospital",
      date: service.date || getDynamicFormattedDate(0),
      time: service.time || "10:30 AM",
      type: service.type || "In-Clinic Consultation",
      ...service,
    },
    items: (items || []).map((item, idx) => ({
      id: item.id || `item-${idx + 1}`,
      name: item.name || "Item",
      quantity: Number(item.quantity || item.qty || 1),
      price: Number(item.price ?? item.unitPrice ?? 0),
      image: item.image || null,
      unit: item.unit || "unit",
    })),
    subtotal: finalSubtotal,
    deliveryFee: finalDelivery,
    platformFee: finalPlatform,
    discount: finalDiscount,
    tax: finalTax,
    total: finalTotal,
    currency,
    createdAt: createdAt || new Date().toISOString(),
    metadata,
  };
}

/**
 * Pre-defined mock scenarios for standalone demo preview (?demo=1).
 */
export const SAMPLE_CHECKOUTS = {
  [PAYMENT_TYPES.APPOINTMENT]: createPaymentPayload({
    paymentType: PAYMENT_TYPES.APPOINTMENT,
    customer: {
      name: "Demo Patient",
      email: "patient.demo@mediverse.health",
      phone: "+91 98000 00001",
      address: "Mumbai, Maharashtra 400067",
    },
    service: {
      title: "Dr. Rohan Mehta",
      subtitle: "Senior Consultant Cardiologist (MD, DM)",
      provider: "Surana Hospital",
      facilityType: "Multi-Specialty Hospital",
      date: `Tomorrow, ${getDynamicFormattedDate(1)}`,
      time: "11:00 AM",
      type: "In-Person Hospital Consultation",
      room: "OPD Room 304, 3rd Floor",
    },
    metadata: {
      facilityId: "HOSP-3",
      facilityName: "Surana Hospital",
      doctorId: "DR-MV-1042",
      doctorName: "Dr. Rohan Mehta",
      isClinic: false,
    },
    subtotal: 500,
    platformFee: 20,
    deliveryFee: 0,
    discount: 0,
    tax: 0,
  }),

  [PAYMENT_TYPES.PHARMACY_ORDER]: createPaymentPayload({
    paymentType: PAYMENT_TYPES.PHARMACY_ORDER,
    customer: {
      name: "Demo Patient",
      email: "patient.demo@mediverse.health",
      phone: "+91 98000 00001",
      address: "Mumbai, Maharashtra 400067",
    },
    service: {
      title: "Somaiya Medical Center",
      subtitle: "Licensed Express Dispensary (#MV-MED-882)",
      provider: "Somaiya Medical Center",
      deliveryType: "Express Delivery (Under 45 mins)",
      prescriptionVerified: true,
    },
    items: [
      { id: "med-1", name: "Neurobion Forte (Strip of 30 Tablets)", quantity: 2, price: 72 },
      { id: "med-2", name: "Dolo 650 Paracetamol Tablets (15 Tabs)", quantity: 1, price: 34 },
      { id: "med-3", name: "Digital Infrared Thermometer (Dr. Morepen)", quantity: 1, price: 350 },
    ],
    subtotal: 528,
    deliveryFee: 30,
    platformFee: 15,
    discount: 50,
    tax: 24,
  }),

  [PAYMENT_TYPES.LAB_TEST]: createPaymentPayload({
    paymentType: PAYMENT_TYPES.LAB_TEST,
    customer: {
      name: "Demo Patient",
      email: "patient.demo@mediverse.health",
      phone: "+91 98000 00001",
      address: "Mumbai, Maharashtra 400067",
    },
    service: {
      title: "Comprehensive Health & Lipid Profile (74 Parameters)",
      subtitle: "NABL Certified Diagnostic Lab",
      provider: "Surana Hospital Diagnostics Grid",
      date: getDynamicFormattedDate(1),
      time: "07:30 AM (Fasting Sample Collection)",
      type: "Home Sample Phlebotomy Collection",
    },
    items: [
      { id: "test-1", name: "Complete Blood Count (CBC) with ESR", quantity: 1, price: 350 },
      { id: "test-2", name: "Lipid Profile & Cholesterol Panel", quantity: 1, price: 450 },
      { id: "test-3", name: "Vitamin D3 (25-OH) & B12 Screening", quantity: 1, price: 600 },
    ],
    subtotal: 1400,
    deliveryFee: 0,
    platformFee: 20,
    discount: 200,
    tax: 0,
  }),
};

/**
 * Storage helpers to bridge checkout across pages & portals.
 */
const STORAGE_KEY = "mediverse_checkout_payload";

export function hasActiveCheckoutPayload() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Boolean(parsed && (parsed.paymentType || parsed.subtotal !== undefined || parsed.total !== undefined));
  } catch {
    return false;
  }
}

export function setCheckoutPayload(payload) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.warn("Storage write failed", e);
  }
}

export function getCheckoutPayload(fallbackType = PAYMENT_TYPES.APPOINTMENT) {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY) || localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.total !== undefined || parsed.paymentType || parsed.subtotal !== undefined)) {
        return createPaymentPayload(parsed);
      }
    }
  } catch (e) {
    console.warn("Storage read failed", e);
  }
  return SAMPLE_CHECKOUTS[fallbackType] || SAMPLE_CHECKOUTS[PAYMENT_TYPES.APPOINTMENT];
}

export function clearCheckoutPayload() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
}

/**
 * Simulates payment processing through payment gateway abstraction.
 * When backend Razorpay is connected, this will initiate the order and verify the signature.
 */
export async function processPayment(paymentRequest) {
  const { paymentMethod, amount, paymentType, customer, service, items } = paymentRequest;

  // Simulate network latency (1.4s) for high-fidelity fintech UX
  await new Promise((resolve) => setTimeout(resolve, 1400));

  // Determine demo outcome (can trigger deliberate test failures if requested by card ending in 0000)
  if (paymentRequest.card?.number && paymentRequest.card.number.endsWith("0000")) {
    return {
      status: PAYMENT_STATUS.FAILED,
      error: "Card authorization failed. Card declined by issuing bank (Test trigger: 0000).",
      code: "ISSUER_DECLINED",
    };
  }

  const transactionId = `TXN-${Math.floor(100000 + Math.random() * 900000)}`;
  const referenceId = `MV-REF-${Date.now().toString(36).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

  const result = {
    status: PAYMENT_STATUS.SUCCESS,
    transactionId,
    referenceId,
    amount,
    paymentMethod,
    paymentType,
    timestamp: new Date().toISOString(),
    customer,
    service,
    items,
    isMock: true,
  };

  // Synchronize transaction back into MediVerse local database & patient ledgers
  await recordCompletedPayment(result, paymentRequest);

  return result;
}

async function postAppointmentSafely(url, body, token) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000);
  try {
    const headers = { "Content-Type": "application/json" };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!res.ok) return null;
    return await res.json().catch(() => null);
  } catch (err) {
    clearTimeout(timeoutId);
    console.warn("Backend appointment persistence fallback (offline or unreachable):", err?.message || err);
    return null;
  }
}

/**
 * Synchronizes completed payment into existing MediVerse storage ledgers:
 * - mediverse_txns_<email>
 * - mediverse_upcoming_<email> (if APPOINTMENT)
 * - mediverse_orders_<email> (if PHARMACY_ORDER)
 * And persists both Clinic and Hospital Doctor appointments to backend when available.
 */
export async function recordCompletedPayment(result, originalPayload) {
  try {
    const session = JSON.parse(localStorage.getItem("mediverse_session")) || {};
    const token = localStorage.getItem("mediverse_token") || session.token || "";
    const userSuffix = session.email ? `_${session.email}` : session.id ? `_${session.id}` : "";

    // 1. Record Transaction in Transactions Ledger
    const txnsKey = `mediverse_txns${userSuffix}`;
    const existingTxns = JSON.parse(localStorage.getItem(txnsKey)) || [];
    const newTxn = {
      id: result.transactionId,
      date: result.timestamp,
      amount: result.amount,
      recipient: originalPayload.service?.provider || originalPayload.service?.title || "MediVerse Health Provider",
      type: originalPayload.paymentType === PAYMENT_TYPES.PHARMACY_ORDER
        ? "Medicine Delivery"
        : originalPayload.paymentType === PAYMENT_TYPES.LAB_TEST
        ? "Diagnostic Lab Screening"
        : "Doctor Consultation",
      status: "Success",
      referenceId: result.referenceId,
      method: result.paymentMethod,
    };
    localStorage.setItem(txnsKey, JSON.stringify([newTxn, ...existingTxns]));

    // 2. If Appointment, register in upcoming appointments & persist to backend
    if (originalPayload.paymentType === PAYMENT_TYPES.APPOINTMENT) {
      const isClinic = Boolean(
        originalPayload.metadata?.isClinic ||
        (originalPayload.service?.provider || "").toLowerCase().includes("clinic") ||
        (originalPayload.service?.title || "").toLowerCase().includes("clinic") ||
        (originalPayload.service?.type || "").toLowerCase().includes("clinic")
      );
      const assignedQueue = isClinic ? `Q${Math.floor(Math.random() * 4) + 1}` : undefined;
      const facilityName = originalPayload.service?.provider || (isClinic ? "Bhavya Clinic" : "Surana Hospital");
      const doctorName = originalPayload.service?.title || originalPayload.metadata?.doctorName || "Dr. Rohan Mehta";
      const appointmentDate = originalPayload.service?.date || getDynamicFormattedDate(0);
      const appointmentIsoDate = originalPayload.metadata?.isoDate || getDynamicIsoDate(0);
      const appointmentTime = originalPayload.service?.time || (isClinic ? "09:00 AM - 10:00 AM" : "10:30 AM");

      const apptsKey = `mediverse_upcoming${userSuffix}`;
      const existingAppts = JSON.parse(localStorage.getItem(apptsKey)) || [];
      const newAppt = {
        id: `APT-${Math.floor(1000 + Math.random() * 9000)}`,
        doctor: doctorName,
        specialty: originalPayload.service?.subtitle || originalPayload.metadata?.doctorSpecialty || "General Physician",
        facility: facilityName,
        date: appointmentDate,
        time: appointmentTime,
        status: "CONFIRMED",
        type: originalPayload.service?.type || (isClinic ? "In-Clinic Consultation" : "In-Person Hospital Consultation"),
        txnId: result.transactionId,
        isClinic,
        queueNumber: assignedQueue,
        syncedToBackend: false,
      };

      const patientName = originalPayload.customer?.name || session.name || "Patient";
      const patientPhone = originalPayload.customer?.phone || session.phone || "";
      const patientEmail = originalPayload.customer?.email || session.email || "";

      if (isClinic) {
        const liveTicket = {
          queueNumber: assignedQueue,
          clinicName: facilityName,
          doctorName,
          date: appointmentDate,
          time: appointmentTime,
          patientsAhead: 1,
          estimatedWait: "15-20 mins",
          timestamp: new Date().toISOString(),
        };
        localStorage.setItem("mediverse_live_queue", JSON.stringify(liveTicket));

        const qData = await postAppointmentSafely(
          `${BACKEND_URL}/api/clinic/appointments`,
          {
            clinicId: originalPayload.metadata?.facilityId || "CLINIC-15",
            doctorId: originalPayload.metadata?.doctorId || "DOC-202",
            date: appointmentIsoDate,
            startTime: appointmentTime,
            patientName,
            patientPhone,
            patientEmail,
            notes: `Universal Payment Checkout Booking (${result.transactionId})`,
          },
          token
        );

        if (qData) {
          newAppt.syncedToBackend = true;
          if (qData.queueNumber || qData.queueEntry) {
            const qNum = qData.queueNumber || (qData.queueEntry && qData.queueEntry.queueNumber) || assignedQueue;
            newAppt.queueNumber = qNum;
            localStorage.setItem(
              "mediverse_live_queue",
              JSON.stringify({
                ...liveTicket,
                queueNumber: qNum,
                patientsAhead: qData.patientsAhead !== undefined ? qData.patientsAhead : 1,
                estimatedWait: qData.estimatedWait || "15 mins",
              })
            );
          }
        }
      } else {
        // Hospital Doctor appointment persistence via unified endpoint
        const hData = await postAppointmentSafely(
          `${BACKEND_URL}/api/appointments`,
          {
            hospitalId: originalPayload.metadata?.facilityId || originalPayload.metadata?.hospitalId || "HOSP-3",
            clinicId: originalPayload.metadata?.facilityId || originalPayload.metadata?.hospitalId || "HOSP-3",
            facilityName,
            doctorId: originalPayload.metadata?.doctorId || "DR-MV-1042",
            doctorName,
            specialty: newAppt.specialty,
            date: appointmentIsoDate,
            startTime: appointmentTime,
            time: appointmentTime,
            patientName,
            patientPhone,
            patientEmail,
            type: newAppt.type,
            status: "scheduled",
            paymentStatus: "paid",
            transactionId: result.transactionId,
            notes: `Universal Payment Checkout Hospital Booking (${result.transactionId})`,
          },
          token
        );

        if (hData) {
          newAppt.syncedToBackend = true;
        }
      }

      localStorage.setItem(apptsKey, JSON.stringify([newAppt, ...existingAppts]));
    }

    // 3. If Pharmacy Order, register in medicine orders
    if (originalPayload.paymentType === PAYMENT_TYPES.PHARMACY_ORDER) {
      const ordersKey = `mediverse_orders${userSuffix}`;
      const existingOrders = JSON.parse(localStorage.getItem(ordersKey)) || [];
      const itemNames = (originalPayload.items || []).map(i => `${i.name} (x${i.quantity || 1})`).join(", ") || "Prescription Medicines";
      const newOrder = {
        id: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
        date: result.timestamp,
        facility: originalPayload.service?.provider || "Somaiya Medical Center",
        items: itemNames,
        total: result.amount,
        status: "Processing",
        deliveryAddress: originalPayload.customer?.address || "Registered Address",
        txnId: result.transactionId,
      };
      localStorage.setItem(ordersKey, JSON.stringify([newOrder, ...existingOrders]));
    }
  } catch (err) {
    console.error("Failed to record completed payment in local ledgers:", err);
  }
}
