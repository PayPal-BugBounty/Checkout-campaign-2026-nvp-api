"use client";

import { useState, useCallback, useRef, useEffect } from "react";

// ─── NVP Operation Definitions ────────────────────────────────────────────────
const OPERATIONS = {
  "Express Checkout": [
    {
      name: "SetExpressCheckout",
      method: "SetExpressCheckout",
      description: "Initiates an Express Checkout transaction",
      fields: [
        { key: "PAYMENTREQUEST_0_PAYMENTACTION", label: "Payment Action", default: "Sale", options: ["Sale", "Authorization", "Order"] },
        { key: "PAYMENTREQUEST_0_AMT", label: "Amount", default: "10.00", type: "text" },
        { key: "PAYMENTREQUEST_0_CURRENCYCODE", label: "Currency", default: "USD", type: "text" },
        { key: "PAYMENTREQUEST_0_DESC", label: "Description", default: "Test Payment", type: "text" },
        { key: "PAYMENTREQUEST_0_ITEMAMT", label: "Item Amount", default: "10.00", type: "text" },
        { key: "PAYMENTREQUEST_0_L_NAME0", label: "Item Name", default: "Test Item", type: "text" },
        { key: "PAYMENTREQUEST_0_L_AMT0", label: "Item Price", default: "10.00", type: "text" },
        { key: "PAYMENTREQUEST_0_L_QTY0", label: "Item Qty", default: "1", type: "text" },
        { key: "RETURNURL", label: "Return URL", default: "https://example.com/return", type: "text" },
        { key: "CANCELURL", label: "Cancel URL", default: "https://example.com/cancel", type: "text" },
        { key: "NOSHIPPING", label: "No Shipping", default: "1", options: ["0", "1", "2"] },
        { key: "REQCONFIRMSHIPPING", label: "Require Confirmed Shipping", default: "0", options: ["0", "1"] },
      ],
    },
    {
      name: "GetExpressCheckoutDetails",
      method: "GetExpressCheckoutDetails",
      description: "Retrieves details about an Express Checkout transaction",
      fields: [
        { key: "TOKEN", label: "EC Token", default: "", type: "text", placeholder: "EC-XXXXXXXXXXXXX" },
      ],
    },
    {
      name: "DoExpressCheckoutPayment",
      method: "DoExpressCheckoutPayment",
      description: "Completes an Express Checkout transaction",
      fields: [
        { key: "TOKEN", label: "EC Token", default: "", type: "text", placeholder: "EC-XXXXXXXXXXXXX" },
        { key: "PAYERID", label: "Payer ID", default: "", type: "text" },
        { key: "PAYMENTREQUEST_0_PAYMENTACTION", label: "Payment Action", default: "Sale", options: ["Sale", "Authorization", "Order"] },
        { key: "PAYMENTREQUEST_0_AMT", label: "Amount", default: "10.00", type: "text" },
        { key: "PAYMENTREQUEST_0_CURRENCYCODE", label: "Currency", default: "USD", type: "text" },
      ],
    },
  ],
  "Direct Payment": [
    {
      name: "DoDirectPayment",
      method: "DoDirectPayment",
      description: "Processes a credit card payment directly",
      fields: [
        { key: "PAYMENTACTION", label: "Payment Action", default: "Sale", options: ["Sale", "Authorization"] },
        { key: "AMT", label: "Amount", default: "10.00", type: "text" },
        { key: "CURRENCYCODE", label: "Currency", default: "USD", type: "text" },
        { key: "CREDITCARDTYPE", label: "Card Type", default: "Visa", options: ["Visa", "MasterCard", "Discover", "Amex"] },
        { key: "ACCT", label: "Card Number", default: "", type: "text", placeholder: "4111111111111111" },
        { key: "EXPDATE", label: "Expiry (MMYYYY)", default: "", type: "text", placeholder: "122026" },
        { key: "CVV2", label: "CVV", default: "", type: "text", placeholder: "123" },
        { key: "FIRSTNAME", label: "First Name", default: "Test", type: "text" },
        { key: "LASTNAME", label: "Last Name", default: "Buyer", type: "text" },
        { key: "STREET", label: "Street", default: "123 Test St", type: "text" },
        { key: "CITY", label: "City", default: "San Jose", type: "text" },
        { key: "STATE", label: "State", default: "CA", type: "text" },
        { key: "ZIP", label: "Zip", default: "95131", type: "text" },
        { key: "COUNTRYCODE", label: "Country", default: "US", type: "text" },
        { key: "IPADDRESS", label: "IP Address", default: "127.0.0.1", type: "text" },
      ],
    },
  ],
  "Authorization & Capture": [
    {
      name: "DoAuthorization",
      method: "DoAuthorization",
      description: "Authorizes a payment",
      fields: [
        { key: "TRANSACTIONID", label: "Transaction ID", default: "", type: "text" },
        { key: "AMT", label: "Amount", default: "10.00", type: "text" },
        { key: "CURRENCYCODE", label: "Currency", default: "USD", type: "text" },
      ],
    },
    {
      name: "DoCapture",
      method: "DoCapture",
      description: "Captures an authorized payment",
      fields: [
        { key: "AUTHORIZATIONID", label: "Authorization ID", default: "", type: "text" },
        { key: "AMT", label: "Amount", default: "10.00", type: "text" },
        { key: "CURRENCYCODE", label: "Currency", default: "USD", type: "text" },
        { key: "COMPLETETYPE", label: "Complete Type", default: "Complete", options: ["Complete", "NotComplete"] },
        { key: "NOTE", label: "Note", default: "", type: "text" },
      ],
    },
    {
      name: "DoReauthorization",
      method: "DoReauthorization",
      description: "Reauthorizes a previously authorized payment",
      fields: [
        { key: "AUTHORIZATIONID", label: "Authorization ID", default: "", type: "text" },
        { key: "AMT", label: "Amount", default: "10.00", type: "text" },
        { key: "CURRENCYCODE", label: "Currency", default: "USD", type: "text" },
      ],
    },
    {
      name: "DoVoid",
      method: "DoVoid",
      description: "Voids an authorization",
      fields: [
        { key: "AUTHORIZATIONID", label: "Authorization ID", default: "", type: "text" },
        { key: "NOTE", label: "Note", default: "", type: "text" },
      ],
    },
  ],
  "Transactions": [
    {
      name: "GetTransactionDetails",
      method: "GetTransactionDetails",
      description: "Gets details of a specific transaction",
      fields: [
        { key: "TRANSACTIONID", label: "Transaction ID", default: "", type: "text" },
      ],
    },
    {
      name: "TransactionSearch",
      method: "TransactionSearch",
      description: "Searches transactions (max 100 results)",
      fields: [
        { key: "STARTDATE", label: "Start Date (ISO)", default: new Date(Date.now() - 30 * 86400000).toISOString().split("T")[0] + "T00:00:00Z", type: "text" },
        { key: "ENDDATE", label: "End Date (ISO)", default: "", type: "text" },
        { key: "TRANSACTIONID", label: "Transaction ID", default: "", type: "text" },
        { key: "RECEIVER", label: "Receiver Email", default: "", type: "text" },
        { key: "TRANSACTIONCLASS", label: "Transaction Class", default: "", options: ["", "All", "Sent", "Received", "MassPay", "MoneyRequest", "FundsAdded", "FundsWithdrawn", "Referral", "Fee", "Subscription", "Dividend", "Billpay", "Refund", "CurrencyConversions", "BalanceTransfer", "Reversal", "Shipping", "BalanceAffecting", "ECheck", "ForcedPostTransaction", "NonReferencedRefunds"] },
        { key: "AMT", label: "Amount", default: "", type: "text" },
        { key: "CURRENCYCODE", label: "Currency", default: "", type: "text" },
        { key: "STATUS", label: "Status", default: "", options: ["", "Pending", "Processing", "Success", "Denied", "Reversed"] },
      ],
    },
    {
      name: "RefundTransaction",
      method: "RefundTransaction",
      description: "Refunds a transaction",
      fields: [
        { key: "TRANSACTIONID", label: "Transaction ID", default: "", type: "text" },
        { key: "REFUNDTYPE", label: "Refund Type", default: "Full", options: ["Full", "Partial", "ExternalDispute", "Other"] },
        { key: "AMT", label: "Amount (for Partial)", default: "", type: "text" },
        { key: "CURRENCYCODE", label: "Currency", default: "USD", type: "text" },
        { key: "NOTE", label: "Note", default: "", type: "text" },
      ],
    },
  ],
  "Account": [
    {
      name: "GetBalance",
      method: "GetBalance",
      description: "Gets the balance of the account",
      fields: [
        { key: "RETURNALLCURRENCIES", label: "Return All Currencies", default: "1", options: ["0", "1"] },
      ],
    },
    {
      name: "GetPalDetails",
      method: "GetPalDetails",
      description: "Gets PAL (PayPal Account Limited) details",
      fields: [],
    },
  ],
  "Billing Agreements": [
    {
      name: "CreateBillingAgreement",
      method: "CreateBillingAgreement",
      description: "Creates a billing agreement from an EC token",
      fields: [
        { key: "TOKEN", label: "EC Token", default: "", type: "text", placeholder: "EC-XXXXXXXXXXXXX" },
      ],
    },
    {
      name: "BAUpdate",
      method: "BillAgreementUpdate",
      description: "Updates or cancels a billing agreement",
      fields: [
        { key: "REFERENCEID", label: "Reference ID", default: "", type: "text" },
        { key: "BILLINGAGREEMENTSTATUS", label: "Status", default: "", options: ["", "Canceled"] },
        { key: "BILLINGAGREEMENTDESCRIPTION", label: "Description", default: "", type: "text" },
      ],
    },
    {
      name: "DoReferenceTransaction",
      method: "DoReferenceTransaction",
      description: "Charges a billing agreement",
      fields: [
        { key: "REFERENCEID", label: "Reference ID (Billing Agreement)", default: "", type: "text" },
        { key: "PAYMENTACTION", label: "Payment Action", default: "Sale", options: ["Sale", "Authorization"] },
        { key: "AMT", label: "Amount", default: "10.00", type: "text" },
        { key: "CURRENCYCODE", label: "Currency", default: "USD", type: "text" },
        { key: "DESC", label: "Description", default: "", type: "text" },
      ],
    },
  ],
  "Recurring Payments": [
    {
      name: "CreateRecurringPaymentsProfile",
      method: "CreateRecurringPaymentsProfile",
      description: "Creates a recurring payments profile",
      fields: [
        { key: "TOKEN", label: "EC Token", default: "", type: "text" },
        { key: "PROFILESTARTDATE", label: "Start Date (ISO)", default: new Date(Date.now() + 86400000).toISOString(), type: "text" },
        { key: "DESC", label: "Description", default: "Test Subscription", type: "text" },
        { key: "BILLINGPERIOD", label: "Billing Period", default: "Month", options: ["Day", "Week", "SemiMonth", "Month", "Year"] },
        { key: "BILLINGFREQUENCY", label: "Frequency", default: "1", type: "text" },
        { key: "AMT", label: "Amount", default: "10.00", type: "text" },
        { key: "CURRENCYCODE", label: "Currency", default: "USD", type: "text" },
        { key: "MAXFAILEDPAYMENTS", label: "Max Failed Payments", default: "3", type: "text" },
      ],
    },
    {
      name: "GetRecurringPaymentsProfileDetails",
      method: "GetRecurringPaymentsProfileDetails",
      description: "Gets details of a recurring payments profile",
      fields: [
        { key: "PROFILEID", label: "Profile ID", default: "", type: "text" },
      ],
    },
    {
      name: "ManageRecurringPaymentsProfileStatus",
      method: "ManageRecurringPaymentsProfileStatus",
      description: "Manages a recurring payments profile status",
      fields: [
        { key: "PROFILEID", label: "Profile ID", default: "", type: "text" },
        { key: "ACTION", label: "Action", default: "Cancel", options: ["Cancel", "Suspend", "Reactivate"] },
        { key: "NOTE", label: "Note", default: "", type: "text" },
      ],
    },
  ],
  "Mass Pay": [
    {
      name: "MassPay",
      method: "MassPay",
      description: "Sends payments to multiple recipients",
      fields: [
        { key: "RECEIVERTYPE", label: "Receiver Type", default: "EmailAddress", options: ["EmailAddress", "UserID", "PhoneNumber"] },
        { key: "CURRENCYCODE", label: "Currency", default: "USD", type: "text" },
        { key: "L_EMAIL0", label: "Receiver 1 Email", default: "", type: "text" },
        { key: "L_AMT0", label: "Receiver 1 Amount", default: "10.00", type: "text" },
        { key: "L_NOTE0", label: "Receiver 1 Note", default: "", type: "text" },
        { key: "L_EMAIL1", label: "Receiver 2 Email", default: "", type: "text" },
        { key: "L_AMT1", label: "Receiver 2 Amount", default: "", type: "text" },
        { key: "L_NOTE1", label: "Receiver 2 Note", default: "", type: "text" },
      ],
    },
  ],
  "Raw / Custom": [
    {
      name: "Custom NVP Request",
      method: "",
      description: "Send any raw NVP request with custom parameters",
      fields: [],
      isRaw: true,
    },
  ],
};

const NVP_VERSION = "204";

// ─── Credential Profiles ─────────────────────────────────────────────────────

function useCredentials() {
  const [profiles, setProfiles] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("pp_nvp_profiles");
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("pp_nvp_profiles", JSON.stringify(profiles));
    }
  }, [profiles]);

  const active = profiles[activeIdx] || null;

  const addProfile = (p) => {
    setProfiles((prev) => [...prev, p]);
    setActiveIdx(profiles.length);
  };

  const updateProfile = (idx, p) => {
    setProfiles((prev) => prev.map((x, i) => (i === idx ? p : x)));
  };

  const removeProfile = (idx) => {
    setProfiles((prev) => prev.filter((_, i) => i !== idx));
    if (activeIdx >= profiles.length - 1) setActiveIdx(Math.max(0, profiles.length - 2));
  };

  return { profiles, active, activeIdx, setActiveIdx, addProfile, updateProfile, removeProfile };
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function Page() {
  const creds = useCredentials();
  const [selectedCategory, setSelectedCategory] = useState("Express Checkout");
  const [selectedOpIdx, setSelectedOpIdx] = useState(0);
  const [fieldValues, setFieldValues] = useState({});
  const [rawNvp, setRawNvp] = useState("METHOD=GetBalance\nRETURNALLCURRENCIES=1");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [activeHistoryIdx, setActiveHistoryIdx] = useState(null);
  const [showDebug, setShowDebug] = useState(true);
  const [credFormOpen, setCredFormOpen] = useState(false);
  const [credForm, setCredForm] = useState({ name: "", user: "", pwd: "", sig: "", env: "sandbox", subject: "" });
  const [editingCredIdx, setEditingCredIdx] = useState(null);
  const [sidePanel, setSidePanel] = useState("history"); // "history" | "saved"

  const ops = OPERATIONS[selectedCategory] || [];
  const currentOp = ops[selectedOpIdx] || ops[0];

  // Initialize field defaults when switching operations
  useEffect(() => {
    if (!currentOp || currentOp.isRaw) return;
    const defaults = {};
    currentOp.fields.forEach((f) => {
      defaults[f.key] = f.default || "";
    });
    setFieldValues(defaults);
  }, [selectedCategory, selectedOpIdx]);

  const getEndpoint = useCallback(() => {
    if (!creds.active) return "";
    const env = creds.active.env;
    return env === "sandbox"
      ? "https://api-3t.sandbox.paypal.com/nvp"
      : "https://api-3t.paypal.com/nvp";
  }, [creds.active]);

  const executeRequest = async () => {
    if (!creds.active) {
      alert("Please add and select API credentials first.");
      return;
    }

    setLoading(true);

    try {
      let params = {};

      if (currentOp.isRaw) {
        // Parse raw NVP
        rawNvp.split("\n").forEach((line) => {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith("#")) return;
          const eqIdx = trimmed.indexOf("=");
          if (eqIdx > 0) {
            params[trimmed.slice(0, eqIdx).trim()] = trimmed.slice(eqIdx + 1).trim();
          }
        });
      } else {
        params.METHOD = currentOp.method;
        Object.entries(fieldValues).forEach(([k, v]) => {
          if (v !== "" && v !== undefined) params[k] = v;
        });
      }

      // Add credentials
      params.USER = creds.active.user;
      params.PWD = creds.active.pwd;
      params.SIGNATURE = creds.active.sig;
      params.VERSION = NVP_VERSION;

      if (creds.active.subject) {
        params.SUBJECT = creds.active.subject;
      }

      const endpoint = getEndpoint();

      const res = await fetch("/api/nvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint, params }),
      });

      const data = await res.json();

      const entry = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        operation: currentOp.isRaw ? (params.METHOD || "Raw") : currentOp.name,
        method: params.METHOD || "Unknown",
        endpoint,
        success: data.success,
        ack: data.ack,
        parsed: data.parsed,
        debug: data.debug,
        error: data.error,
        credProfile: creds.active.name,
      };

      setHistory((prev) => [entry, ...prev]);
      setActiveHistoryIdx(0);
    } catch (err) {
      const entry = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        operation: currentOp.name,
        method: currentOp.method,
        success: false,
        error: err.message,
        credProfile: creds.active?.name,
      };
      setHistory((prev) => [entry, ...prev]);
      setActiveHistoryIdx(0);
    } finally {
      setLoading(false);
    }
  };

  const activeEntry = activeHistoryIdx !== null ? history[activeHistoryIdx] : null;

  // Credential form handlers
  const openAddCred = () => {
    setCredForm({ name: "", user: "", pwd: "", sig: "", env: "sandbox", subject: "" });
    setEditingCredIdx(null);
    setCredFormOpen(true);
  };

  const openEditCred = (idx) => {
    const p = creds.profiles[idx];
    setCredForm({ ...p });
    setEditingCredIdx(idx);
    setCredFormOpen(true);
  };

  const saveCred = () => {
    if (!credForm.name || !credForm.user) return;
    if (editingCredIdx !== null) {
      creds.updateProfile(editingCredIdx, { ...credForm });
    } else {
      creds.addProfile({ ...credForm });
    }
    setCredFormOpen(false);
  };

  return (
    <>
      <style jsx global>{`
        *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

        :root {
          --bg-primary: #0a0c10;
          --bg-secondary: #11141b;
          --bg-tertiary: #181c26;
          --bg-elevated: #1e2330;
          --border: #262d3d;
          --border-active: #3d4a66;
          --text-primary: #e2e8f0;
          --text-secondary: #8892a6;
          --text-muted: #5a6478;
          --accent: #22d3ee;
          --accent-dim: #0e7490;
          --accent-glow: rgba(34, 211, 238, 0.15);
          --success: #34d399;
          --success-bg: rgba(52, 211, 153, 0.1);
          --error: #f87171;
          --error-bg: rgba(248, 113, 113, 0.1);
          --warning: #fbbf24;
          --warning-bg: rgba(251, 191, 36, 0.1);
          --font-sans: 'Outfit', sans-serif;
          --font-mono: 'IBM Plex Mono', monospace;
          --font-display: 'Syne', sans-serif;
          --radius: 6px;
          --radius-lg: 10px;
        }

        body {
          background: var(--bg-primary);
          color: var(--text-primary);
          font-family: var(--font-sans);
          font-size: 14px;
          line-height: 1.5;
          overflow: hidden;
          height: 100vh;
        }

        .app-shell {
          display: grid;
          grid-template-columns: 240px 1fr 380px;
          grid-template-rows: 56px 1fr;
          height: 100vh;
          gap: 0;
        }

        /* ── Header ───────────────────────── */
        .header {
          grid-column: 1 / -1;
          background: var(--bg-secondary);
          border-bottom: 1px solid var(--border);
          display: flex;
          align-items: center;
          padding: 0 20px;
          gap: 16px;
          z-index: 10;
        }

        .header-logo {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 16px;
          letter-spacing: -0.02em;
          color: var(--accent);
          display: flex;
          align-items: center;
          gap: 8px;
          white-space: nowrap;
        }

        .header-logo .dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--accent);
          box-shadow: 0 0 8px var(--accent);
          animation: pulse-glow 2s ease-in-out infinite;
        }

        @keyframes pulse-glow {
          0%, 100% { opacity: 1; box-shadow: 0 0 8px var(--accent); }
          50% { opacity: 0.5; box-shadow: 0 0 16px var(--accent); }
        }

        .header-sep {
          width: 1px;
          height: 24px;
          background: var(--border);
        }

        .header-env {
          font-family: var(--font-mono);
          font-size: 11px;
          font-weight: 500;
          padding: 3px 10px;
          border-radius: 20px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
        }

        .header-env.sandbox {
          background: var(--warning-bg);
          color: var(--warning);
          border: 1px solid rgba(251, 191, 36, 0.2);
        }

        .header-env.live {
          background: var(--error-bg);
          color: var(--error);
          border: 1px solid rgba(248, 113, 113, 0.2);
        }

        .header-cred-info {
          font-size: 12px;
          color: var(--text-secondary);
          font-family: var(--font-mono);
        }

        .header-spacer { flex: 1; }

        .header-cred-select {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .header-cred-select select {
          background: var(--bg-tertiary);
          color: var(--text-primary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 6px 10px;
          font-family: var(--font-mono);
          font-size: 12px;
          outline: none;
          cursor: pointer;
        }

        .header-cred-select select:focus {
          border-color: var(--accent-dim);
        }

        /* ── Left Sidebar ─────────────────── */
        .sidebar {
          background: var(--bg-secondary);
          border-right: 1px solid var(--border);
          overflow-y: auto;
          padding: 12px 0;
        }

        .sidebar::-webkit-scrollbar { width: 4px; }
        .sidebar::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }

        .sidebar-section {
          padding: 0 12px;
          margin-bottom: 4px;
        }

        .sidebar-section-title {
          font-family: var(--font-mono);
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--text-muted);
          padding: 8px 8px 4px;
        }

        .sidebar-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 7px 10px;
          border-radius: var(--radius);
          cursor: pointer;
          font-size: 13px;
          color: var(--text-secondary);
          transition: all 0.15s;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sidebar-item:hover {
          background: var(--bg-tertiary);
          color: var(--text-primary);
        }

        .sidebar-item.active {
          background: var(--accent-glow);
          color: var(--accent);
          font-weight: 500;
        }

        .sidebar-item .op-dot {
          width: 6px;
          height: 6px;
          min-width: 6px;
          border-radius: 50%;
          background: var(--text-muted);
        }

        .sidebar-item.active .op-dot {
          background: var(--accent);
          box-shadow: 0 0 6px var(--accent);
        }

        /* ── Main Content ─────────────────── */
        .main {
          overflow-y: auto;
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .main::-webkit-scrollbar { width: 6px; }
        .main::-webkit-scrollbar-thumb { background: var(--border); border-radius: 6px; }

        .op-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
        }

        .op-title {
          font-family: var(--font-display);
          font-size: 22px;
          font-weight: 700;
          letter-spacing: -0.02em;
        }

        .op-desc {
          color: var(--text-secondary);
          font-size: 13px;
          margin-top: 4px;
        }

        .op-method-badge {
          font-family: var(--font-mono);
          font-size: 11px;
          font-weight: 600;
          padding: 4px 12px;
          background: var(--bg-elevated);
          border: 1px solid var(--border);
          border-radius: 20px;
          color: var(--accent);
          white-space: nowrap;
        }

        /* ── Form Fields ──────────────────── */
        .fields-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 14px;
        }

        .field-group {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .field-label {
          font-family: var(--font-mono);
          font-size: 11px;
          font-weight: 500;
          color: var(--text-secondary);
          letter-spacing: 0.02em;
        }

        .field-key {
          color: var(--text-muted);
          font-size: 10px;
          margin-left: 4px;
        }

        .field-input, .field-select {
          background: var(--bg-primary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 8px 12px;
          color: var(--text-primary);
          font-family: var(--font-mono);
          font-size: 13px;
          outline: none;
          transition: border-color 0.15s;
          width: 100%;
        }

        .field-input:focus, .field-select:focus {
          border-color: var(--accent-dim);
          box-shadow: 0 0 0 2px var(--accent-glow);
        }

        .field-input::placeholder {
          color: var(--text-muted);
        }

        .field-select {
          cursor: pointer;
        }

        /* ── Raw NVP Editor ───────────────── */
        .raw-editor {
          background: var(--bg-primary);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          overflow: hidden;
        }

        .raw-editor-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 14px;
          background: var(--bg-tertiary);
          border-bottom: 1px solid var(--border);
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-muted);
        }

        .raw-textarea {
          background: transparent;
          border: none;
          width: 100%;
          min-height: 200px;
          padding: 14px;
          color: var(--text-primary);
          font-family: var(--font-mono);
          font-size: 13px;
          line-height: 1.7;
          resize: vertical;
          outline: none;
        }

        /* ── Execute Button ───────────────── */
        .execute-bar {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .btn-execute {
          background: linear-gradient(135deg, var(--accent-dim), #155e75);
          color: white;
          border: 1px solid var(--accent-dim);
          border-radius: var(--radius);
          padding: 10px 28px;
          font-family: var(--font-display);
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
          overflow: hidden;
        }

        .btn-execute:hover:not(:disabled) {
          background: linear-gradient(135deg, #0e7490, #164e63);
          box-shadow: 0 0 20px rgba(34, 211, 238, 0.2);
        }

        .btn-execute:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .btn-execute.loading::after {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent);
          animation: shimmer 1.2s infinite;
        }

        @keyframes shimmer {
          100% { left: 100%; }
        }

        .btn-sm {
          background: var(--bg-tertiary);
          color: var(--text-secondary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 6px 14px;
          font-size: 12px;
          font-family: var(--font-sans);
          cursor: pointer;
          transition: all 0.15s;
        }

        .btn-sm:hover {
          background: var(--bg-elevated);
          color: var(--text-primary);
          border-color: var(--border-active);
        }

        .btn-sm.accent {
          background: var(--accent-glow);
          color: var(--accent);
          border-color: var(--accent-dim);
        }

        .btn-sm.danger {
          color: var(--error);
        }

        .btn-sm.danger:hover {
          background: var(--error-bg);
        }

        /* ── Right Panel ──────────────────── */
        .right-panel {
          background: var(--bg-secondary);
          border-left: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .panel-tabs {
          display: flex;
          border-bottom: 1px solid var(--border);
          background: var(--bg-tertiary);
        }

        .panel-tab {
          flex: 1;
          padding: 10px 12px;
          font-size: 12px;
          font-weight: 500;
          color: var(--text-muted);
          text-align: center;
          cursor: pointer;
          border-bottom: 2px solid transparent;
          transition: all 0.15s;
        }

        .panel-tab:hover { color: var(--text-secondary); }
        .panel-tab.active {
          color: var(--accent);
          border-bottom-color: var(--accent);
        }

        .panel-content {
          flex: 1;
          overflow-y: auto;
          padding: 0;
        }

        .panel-content::-webkit-scrollbar { width: 4px; }
        .panel-content::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }

        /* ── History List ─────────────────── */
        .history-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 16px;
          border-bottom: 1px solid var(--border);
          cursor: pointer;
          transition: background 0.12s;
        }

        .history-item:hover { background: var(--bg-tertiary); }
        .history-item.active { background: var(--bg-elevated); }

        .history-dot {
          width: 8px;
          height: 8px;
          min-width: 8px;
          border-radius: 50%;
        }

        .history-dot.success { background: var(--success); }
        .history-dot.fail { background: var(--error); }

        .history-meta {
          flex: 1;
          min-width: 0;
        }

        .history-op {
          font-size: 13px;
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .history-time {
          font-family: var(--font-mono);
          font-size: 10px;
          color: var(--text-muted);
        }

        .history-ack {
          font-family: var(--font-mono);
          font-size: 10px;
          padding: 2px 6px;
          border-radius: 3px;
        }

        .history-ack.success { color: var(--success); background: var(--success-bg); }
        .history-ack.fail { color: var(--error); background: var(--error-bg); }

        /* ── Response Viewer ──────────────── */
        .response-section {
          border-bottom: 1px solid var(--border);
        }

        .response-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 10px 16px;
          cursor: pointer;
          user-select: none;
          font-size: 12px;
          font-weight: 600;
          color: var(--text-secondary);
          background: var(--bg-tertiary);
          transition: background 0.12s;
        }

        .response-section-header:hover { background: var(--bg-elevated); }

        .response-section-body {
          padding: 12px 16px;
        }

        .kv-table {
          width: 100%;
          border-collapse: collapse;
        }

        .kv-table td {
          padding: 4px 0;
          vertical-align: top;
          font-family: var(--font-mono);
          font-size: 12px;
          border-bottom: 1px solid rgba(38, 45, 61, 0.5);
        }

        .kv-table td:first-child {
          color: var(--text-muted);
          padding-right: 12px;
          white-space: nowrap;
          width: 1%;
        }

        .kv-table td:last-child {
          color: var(--text-primary);
          word-break: break-all;
        }

        .code-block {
          background: var(--bg-primary);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 12px;
          font-family: var(--font-mono);
          font-size: 11px;
          line-height: 1.6;
          color: var(--text-primary);
          overflow-x: auto;
          white-space: pre-wrap;
          word-break: break-all;
          max-height: 400px;
          overflow-y: auto;
        }

        .code-block::-webkit-scrollbar { width: 4px; height: 4px; }
        .code-block::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }

        /* ── Credential Modal ─────────────── */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .modal {
          background: var(--bg-secondary);
          border: 1px solid var(--border);
          border-radius: var(--radius-lg);
          width: 480px;
          max-width: 90vw;
          box-shadow: 0 24px 48px rgba(0, 0, 0, 0.4);
        }

        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          border-bottom: 1px solid var(--border);
        }

        .modal-title {
          font-family: var(--font-display);
          font-size: 16px;
          font-weight: 700;
        }

        .modal-close {
          background: none;
          border: none;
          color: var(--text-muted);
          font-size: 20px;
          cursor: pointer;
          padding: 4px;
          line-height: 1;
        }

        .modal-close:hover { color: var(--text-primary); }

        .modal-body {
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
          padding: 16px 20px;
          border-top: 1px solid var(--border);
        }

        /* ── Empty / No Data States ───────── */
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 20px;
          color: var(--text-muted);
          text-align: center;
          gap: 8px;
        }

        .empty-state-icon {
          font-size: 32px;
          opacity: 0.4;
          margin-bottom: 4px;
        }

        .empty-state-title {
          font-weight: 600;
          font-size: 14px;
          color: var(--text-secondary);
        }

        .empty-state-desc {
          font-size: 12px;
        }

        /* ── Masked input ────────────────── */
        .masked-value {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-muted);
          letter-spacing: 0.05em;
        }

        /* ── Toggle ──────────────────────── */
        .toggle-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: var(--text-secondary);
        }

        .toggle-switch {
          width: 34px;
          height: 18px;
          background: var(--bg-elevated);
          border: 1px solid var(--border);
          border-radius: 10px;
          position: relative;
          cursor: pointer;
          transition: all 0.2s;
        }

        .toggle-switch.on {
          background: var(--accent-dim);
          border-color: var(--accent);
        }

        .toggle-switch::after {
          content: '';
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: var(--text-secondary);
          position: absolute;
          top: 2px;
          left: 2px;
          transition: all 0.2s;
        }

        .toggle-switch.on::after {
          left: 18px;
          background: var(--accent);
        }

        /* ── Responsive tweaks ───────────── */
        @media (max-width: 1200px) {
          .app-shell { grid-template-columns: 200px 1fr 320px; }
        }

        @media (max-width: 900px) {
          .app-shell { grid-template-columns: 1fr; grid-template-rows: 56px 1fr; }
          .sidebar { display: none; }
          .right-panel { display: none; }
        }

        /* ── Credential list in panel ────── */
        .cred-card {
          padding: 12px 16px;
          border-bottom: 1px solid var(--border);
          cursor: pointer;
          transition: background 0.12s;
        }

        .cred-card:hover { background: var(--bg-tertiary); }
        .cred-card.active { background: var(--bg-elevated); border-left: 3px solid var(--accent); }

        .cred-card-name {
          font-weight: 600;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .cred-card-detail {
          font-family: var(--font-mono);
          font-size: 11px;
          color: var(--text-muted);
          margin-top: 4px;
        }

        .cred-card-actions {
          display: flex;
          gap: 6px;
          margin-top: 8px;
        }

        .inline-env-badge {
          font-family: var(--font-mono);
          font-size: 9px;
          padding: 1px 6px;
          border-radius: 3px;
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        .inline-env-badge.sandbox { background: var(--warning-bg); color: var(--warning); }
        .inline-env-badge.live { background: var(--error-bg); color: var(--error); }
      `}</style>

      <div className="app-shell">
        {/* ── Header ────────────────────────────────────────────────────────── */}
        <header className="header">
          <div className="header-logo">
            <div className="dot" />
            NVP API Tester
          </div>
          <div className="header-sep" />
          {creds.active && (
            <>
              <span className={`header-env ${creds.active.env}`}>
                {creds.active.env}
              </span>
              <span className="header-cred-info">
                {creds.active.name}
              </span>
            </>
          )}
          <div className="header-spacer" />
          <div className="header-cred-select">
            {creds.profiles.length > 0 && (
              <select
                value={creds.activeIdx}
                onChange={(e) => creds.setActiveIdx(Number(e.target.value))}
              >
                {creds.profiles.map((p, i) => (
                  <option key={i} value={i}>
                    {p.name} ({p.env})
                  </option>
                ))}
              </select>
            )}
            <button className="btn-sm accent" onClick={openAddCred}>
              + Credentials
            </button>
          </div>
        </header>

        {/* ── Sidebar ──────────────────────────────────────────────────────── */}
        <nav className="sidebar">
          {Object.entries(OPERATIONS).map(([category, ops]) => (
            <div key={category} className="sidebar-section">
              <div className="sidebar-section-title">{category}</div>
              {ops.map((op, idx) => {
                const isActive = selectedCategory === category && selectedOpIdx === idx;
                return (
                  <div
                    key={op.name}
                    className={`sidebar-item ${isActive ? "active" : ""}`}
                    onClick={() => {
                      setSelectedCategory(category);
                      setSelectedOpIdx(idx);
                    }}
                  >
                    <span className="op-dot" />
                    {op.name}
                  </div>
                );
              })}
            </div>
          ))}
        </nav>

        {/* ── Main Content ─────────────────────────────────────────────────── */}
        <main className="main">
          {currentOp && (
            <>
              <div className="op-header">
                <div>
                  <div className="op-title">{currentOp.name}</div>
                  <div className="op-desc">{currentOp.description}</div>
                </div>
                {currentOp.method && (
                  <span className="op-method-badge">METHOD={currentOp.method}</span>
                )}
              </div>

              {/* Fields or Raw Editor */}
              {currentOp.isRaw ? (
                <div className="raw-editor">
                  <div className="raw-editor-header">
                    <span>Raw NVP Parameters (one per line: KEY=VALUE)</span>
                    <span># lines starting with # are comments</span>
                  </div>
                  <textarea
                    className="raw-textarea"
                    value={rawNvp}
                    onChange={(e) => setRawNvp(e.target.value)}
                    spellCheck={false}
                    placeholder={"METHOD=GetBalance\nRETURNALLCURRENCIES=1"}
                  />
                </div>
              ) : (
                <div className="fields-grid">
                  {currentOp.fields.map((field) => (
                    <div key={field.key} className="field-group">
                      <label className="field-label">
                        {field.label}
                        <span className="field-key">{field.key}</span>
                      </label>
                      {field.options ? (
                        <select
                          className="field-select"
                          value={fieldValues[field.key] || ""}
                          onChange={(e) =>
                            setFieldValues((prev) => ({
                              ...prev,
                              [field.key]: e.target.value,
                            }))
                          }
                        >
                          {field.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt || "(empty)"}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          className="field-input"
                          type="text"
                          value={fieldValues[field.key] || ""}
                          placeholder={field.placeholder || ""}
                          onChange={(e) =>
                            setFieldValues((prev) => ({
                              ...prev,
                              [field.key]: e.target.value,
                            }))
                          }
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Execute bar */}
              <div className="execute-bar">
                <button
                  className={`btn-execute ${loading ? "loading" : ""}`}
                  onClick={executeRequest}
                  disabled={loading || !creds.active}
                >
                  {loading ? "Sending..." : "Execute Request"}
                </button>
                <div className="toggle-row">
                  <div
                    className={`toggle-switch ${showDebug ? "on" : ""}`}
                    onClick={() => setShowDebug(!showDebug)}
                  />
                  Show HTTP Debug
                </div>
                <span style={{ flex: 1 }} />
                {!creds.active && (
                  <span style={{ color: "var(--warning)", fontSize: 12 }}>
                    ⚠ Add credentials first →
                  </span>
                )}
              </div>

              {/* ── Inline Response Preview ─────────────────────────────────── */}
              {activeEntry && (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  {/* Summary */}
                  <div style={{
                    background: activeEntry.success ? "var(--success-bg)" : "var(--error-bg)",
                    border: `1px solid ${activeEntry.success ? "rgba(52,211,153,0.3)" : "rgba(248,113,113,0.3)"}`,
                    borderRadius: "var(--radius-lg)",
                    padding: "14px 18px",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}>
                    <span style={{
                      fontSize: 20,
                      fontWeight: 700,
                      color: activeEntry.success ? "var(--success)" : "var(--error)",
                    }}>
                      {activeEntry.success ? "✓" : "✗"}
                    </span>
                    <div>
                      <div style={{
                        fontFamily: "var(--font-display)",
                        fontWeight: 600,
                        fontSize: 15,
                        color: activeEntry.success ? "var(--success)" : "var(--error)",
                      }}>
                        {activeEntry.ack || (activeEntry.error ? "Error" : "Unknown")}
                      </div>
                      {activeEntry.debug?.timing && (
                        <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--text-muted)" }}>
                          {activeEntry.debug.timing.elapsed_ms}ms
                        </span>
                      )}
                    </div>
                    {activeEntry.parsed?.CORRELATIONID && (
                      <span style={{
                        marginLeft: "auto",
                        fontFamily: "var(--font-mono)",
                        fontSize: 11,
                        color: "var(--text-muted)",
                      }}>
                        CorrelationID: {activeEntry.parsed.CORRELATIONID}
                      </span>
                    )}
                  </div>

                  {/* Parsed Response */}
                  {activeEntry.parsed && (
                    <CollapsibleSection title="Parsed Response" defaultOpen={true}>
                      <table className="kv-table">
                        <tbody>
                          {Object.entries(activeEntry.parsed)
                            .filter(([k]) => !["USER", "PWD", "SIGNATURE"].includes(k))
                            .map(([k, v]) => (
                              <tr key={k}>
                                <td>{k}</td>
                                <td>{v}</td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </CollapsibleSection>
                  )}

                  {/* HTTP Debug */}
                  {showDebug && activeEntry.debug && (
                    <>
                      <CollapsibleSection title="HTTP Request" defaultOpen={false}>
                        <div style={{ marginBottom: 8, fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--accent)" }}>
                          POST {activeEntry.debug.request?.url}
                        </div>
                        <div style={{ marginBottom: 8, fontSize: 11, color: "var(--text-muted)" }}>
                          Headers: Content-Type: application/x-www-form-urlencoded
                        </div>
                        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 4 }}>
                          Body (decoded):
                        </div>
                        <div className="code-block">
                          {activeEntry.debug.request?.bodyDecoded &&
                            Object.entries(activeEntry.debug.request.bodyDecoded).map(([k, v]) => {
                              const isSensitive = ["USER", "PWD", "SIGNATURE"].includes(k);
                              return (
                                <div key={k}>
                                  <span style={{ color: "var(--text-muted)" }}>{k}</span>
                                  <span style={{ color: "var(--accent)" }}>=</span>
                                  <span>{isSensitive ? "••••••••" : v}</span>
                                </div>
                              );
                            })}
                        </div>
                        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)", marginTop: 10, marginBottom: 4 }}>
                          Body (raw URL-encoded):
                        </div>
                        <div className="code-block" style={{ fontSize: 10 }}>
                          {activeEntry.debug.request?.body
                            ?.replace(/USER=[^&]+/, "USER=••••••••")
                            .replace(/PWD=[^&]+/, "PWD=••••••••")
                            .replace(/SIGNATURE=[^&]+/, "SIGNATURE=••••••••")}
                        </div>
                      </CollapsibleSection>

                      <CollapsibleSection title="HTTP Response" defaultOpen={false}>
                        <div style={{ marginBottom: 8 }}>
                          <span style={{
                            fontFamily: "var(--font-mono)",
                            fontSize: 12,
                            color: activeEntry.debug.response?.status === 200 ? "var(--success)" : "var(--error)",
                          }}>
                            {activeEntry.debug.response?.status} {activeEntry.debug.response?.statusText}
                          </span>
                        </div>
                        {activeEntry.debug.response?.headers && (
                          <>
                            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 4 }}>
                              Response Headers:
                            </div>
                            <div className="code-block" style={{ marginBottom: 10, fontSize: 11 }}>
                              {Object.entries(activeEntry.debug.response.headers).map(([k, v]) => (
                                <div key={k}>
                                  <span style={{ color: "var(--text-muted)" }}>{k}:</span> {v}
                                </div>
                              ))}
                            </div>
                          </>
                        )}
                        <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 4 }}>
                          Response Body (raw):
                        </div>
                        <div className="code-block" style={{ fontSize: 10 }}>
                          {activeEntry.debug.response?.body}
                        </div>
                      </CollapsibleSection>
                    </>
                  )}

                  {/* Error */}
                  {activeEntry.error && !activeEntry.parsed && (
                    <div className="code-block" style={{ color: "var(--error)" }}>
                      Error: {activeEntry.error}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </main>

        {/* ── Right Panel ──────────────────────────────────────────────────── */}
        <aside className="right-panel">
          <div className="panel-tabs">
            <div
              className={`panel-tab ${sidePanel === "history" ? "active" : ""}`}
              onClick={() => setSidePanel("history")}
            >
              History ({history.length})
            </div>
            <div
              className={`panel-tab ${sidePanel === "saved" ? "active" : ""}`}
              onClick={() => setSidePanel("saved")}
            >
              Credentials ({creds.profiles.length})
            </div>
          </div>

          <div className="panel-content">
            {sidePanel === "history" ? (
              history.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">⚡</div>
                  <div className="empty-state-title">No requests yet</div>
                  <div className="empty-state-desc">Execute an operation to see results here</div>
                </div>
              ) : (
                history.map((entry, idx) => (
                  <div
                    key={entry.id}
                    className={`history-item ${activeHistoryIdx === idx ? "active" : ""}`}
                    onClick={() => setActiveHistoryIdx(idx)}
                  >
                    <span className={`history-dot ${entry.success ? "success" : "fail"}`} />
                    <div className="history-meta">
                      <div className="history-op">{entry.operation}</div>
                      <div className="history-time">
                        {new Date(entry.timestamp).toLocaleTimeString()} · {entry.credProfile}
                      </div>
                    </div>
                    <span className={`history-ack ${entry.success ? "success" : "fail"}`}>
                      {entry.ack || "ERR"}
                    </span>
                  </div>
                ))
              )
            ) : (
              <>
                {creds.profiles.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">🔑</div>
                    <div className="empty-state-title">No credentials</div>
                    <div className="empty-state-desc">Add API credentials to get started</div>
                    <button className="btn-sm accent" onClick={openAddCred} style={{ marginTop: 8 }}>
                      + Add Credentials
                    </button>
                  </div>
                ) : (
                  creds.profiles.map((p, idx) => (
                    <div
                      key={idx}
                      className={`cred-card ${creds.activeIdx === idx ? "active" : ""}`}
                      onClick={() => creds.setActiveIdx(idx)}
                    >
                      <div className="cred-card-name">
                        {p.name}
                        <span className={`inline-env-badge ${p.env}`}>{p.env}</span>
                      </div>
                      <div className="cred-card-detail">
                        USER: {p.user.slice(0, 12)}...
                      </div>
                      {p.subject && (
                        <div className="cred-card-detail">
                          SUBJECT: {p.subject}
                        </div>
                      )}
                      <div className="cred-card-actions">
                        <button className="btn-sm" onClick={(e) => { e.stopPropagation(); openEditCred(idx); }}>
                          Edit
                        </button>
                        <button className="btn-sm danger" onClick={(e) => { e.stopPropagation(); creds.removeProfile(idx); }}>
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}
          </div>
        </aside>
      </div>

      {/* ── Credential Modal ──────────────────────────────────────────────── */}
      {credFormOpen && (
        <div className="modal-overlay" onClick={() => setCredFormOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">
                {editingCredIdx !== null ? "Edit Credentials" : "Add Credentials"}
              </span>
              <button className="modal-close" onClick={() => setCredFormOpen(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="field-group">
                <label className="field-label">Profile Name</label>
                <input
                  className="field-input"
                  value={credForm.name}
                  onChange={(e) => setCredForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="My Sandbox Account"
                />
              </div>
              <div className="field-group">
                <label className="field-label">Environment</label>
                <select
                  className="field-select"
                  value={credForm.env}
                  onChange={(e) => setCredForm((p) => ({ ...p, env: e.target.value }))}
                >
                  <option value="sandbox">Sandbox</option>
                  <option value="live">Live</option>
                </select>
              </div>
              <div className="field-group">
                <label className="field-label">API Username</label>
                <input
                  className="field-input"
                  value={credForm.user}
                  onChange={(e) => setCredForm((p) => ({ ...p, user: e.target.value }))}
                  placeholder="sb-xxxxx_api1.business.example.com"
                />
              </div>
              <div className="field-group">
                <label className="field-label">API Password</label>
                <input
                  className="field-input"
                  type="password"
                  value={credForm.pwd}
                  onChange={(e) => setCredForm((p) => ({ ...p, pwd: e.target.value }))}
                  placeholder="••••••••"
                />
              </div>
              <div className="field-group">
                <label className="field-label">API Signature</label>
                <input
                  className="field-input"
                  type="password"
                  value={credForm.sig}
                  onChange={(e) => setCredForm((p) => ({ ...p, sig: e.target.value }))}
                  placeholder="••••••••"
                />
              </div>
              <div className="field-group">
                <label className="field-label">Subject (optional, for 3rd-party calls)</label>
                <input
                  className="field-input"
                  value={credForm.subject}
                  onChange={(e) => setCredForm((p) => ({ ...p, subject: e.target.value }))}
                  placeholder="merchant@example.com"
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-sm" onClick={() => setCredFormOpen(false)}>Cancel</button>
              <button className="btn-sm accent" onClick={saveCred}>
                {editingCredIdx !== null ? "Update" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── Collapsible Section Component ────────────────────────────────────────────

function CollapsibleSection({ title, defaultOpen = false, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="response-section" style={{ borderRadius: "var(--radius-lg)", overflow: "hidden", border: "1px solid var(--border)" }}>
      <div className="response-section-header" onClick={() => setOpen(!open)}>
        <span>{title}</span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: 14 }}>
          {open ? "−" : "+"}
        </span>
      </div>
      {open && <div className="response-section-body">{children}</div>}
    </div>
  );
}
