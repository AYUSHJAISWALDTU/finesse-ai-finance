"use client";
import { useState, useEffect, useRef } from "react";
import Papa from "papaparse";
import { PieChart, Pie, Cell, AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Home, CreditCard, MessageCircle, Bell, Wallet, TrendingUp, Users, Target, Download, ArrowUpRight, ArrowDownLeft, Search, Send, Plus, X, Check, AlertTriangle, Eye, EyeOff, RefreshCw, Sparkles, PiggyBank, Receipt, Shield, BarChart3, Bot, BellRing, Landmark, QrCode, FileText, ChevronDown, LogOut, Menu, Brain, Banknote, ScanLine, Mail, Lock, User, Phone, ChevronLeft, CheckCircle, Loader2, Fingerprint, ShieldCheck, ArrowRight, Globe, ChevronRight, Settings, ArrowDown, CircleDollarSign, Repeat, Zap, Upload, FileSpreadsheet, FileType, File, Trash2, Folder } from "lucide-react";
import { appendTransaction, ensureProfile, loadUserState, replaceUserTransactions, saveUserSettings } from "@/lib/supabaseApi";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf";

/* ─── AI-Driven Logo (brain + circuit + arrow) ─── */
const Logo = ({ size = 32, color = "#7CB9E8", showText = false, textColor, textSuffix = "Main" }) => (
  <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
    <svg width={size} height={size * 0.7} viewBox="0 0 100 70" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M28 18 C18 18 12 26 14 34 C8 38 10 48 18 50 C20 56 30 58 34 52" stroke={color} strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M28 18 C34 12 46 14 48 24" stroke={color} strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <circle cx="22" cy="34" r="2.5" fill={color} /><circle cx="32" cy="26" r="2.5" fill={color} /><circle cx="40" cy="24" r="2.5" fill={color} />
      <path d="M22 34 L22 42 M32 26 L32 38 M40 24 L40 36" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <path d="M14 56 C40 60 60 50 78 30" stroke={color} strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M70 30 L80 28 L78 38" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
    {showText && (
      <span style={{ fontSize: size * 0.62, fontWeight: 700, color: textColor || color, letterSpacing: -0.5 }}>
        AI-Driven{ textSuffix ? ` ${textSuffix}` : "" }
      </span>
    )}
  </span>
);

/* ─── Session persistence (localStorage) ─── */
const getStored = () => { try { const v = localStorage.getItem("finesse-v2"); return v ? { value: v } : null; } catch { return null; } };
const setStored = (obj) => { try { localStorage.setItem("finesse-v2", JSON.stringify(obj)); } catch {} };
const clearStored = () => { try { localStorage.removeItem("finesse-v2"); } catch {} };
const getUsers = () => { try { return JSON.parse(localStorage.getItem("finesse-users") || "[]"); } catch { return []; } };
const setUsers = (users) => { try { localStorage.setItem("finesse-users", JSON.stringify(users)); } catch {} };

const DEFAULT_SETTINGS = {
  emailAlerts: true,
  pushAlerts: false,
  darkMode: false,
  autoCategorize: true,
  currency: "INR",
};

const fmt = (n) => { const abs = Math.abs(Math.round(n)); const s = abs.toString(); let r = ""; if (s.length > 3) { r = s.slice(-3); let rem = s.slice(0, -3); while (rem.length > 2) { r = rem.slice(-2) + "," + r; rem = rem.slice(0, -2); } if (rem) r = rem + "," + r; } else r = s; return (n < 0 ? "-" : "") + "₹" + r; };
const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
const fmtShort = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const AVAILABLE_BANKS = [
  { id: "sbi", name: "State Bank of India", short: "SBI", logo: "🏦", grad: ["#1a5276", "#2980b9"] },
  { id: "hdfc", name: "HDFC Bank", short: "HDFC", logo: "🏧", grad: ["#6C3483", "#A569BD"] },
  { id: "icici", name: "ICICI Bank", short: "ICICI", logo: "🏛️", grad: ["#E67E22", "#F5B041"] },
  { id: "axis", name: "Axis Bank", short: "Axis", logo: "🏪", grad: ["#97144d", "#CD6090"] },
  { id: "kotak", name: "Kotak Mahindra", short: "Kotak", logo: "🏢", grad: ["#C0392B", "#E74C3C"] },
  { id: "pnb", name: "Punjab National Bank", short: "PNB", logo: "🏣", grad: ["#0066b3", "#3498DB"] },
  { id: "paytm", name: "Paytm Payments Bank", short: "Paytm", logo: "📱", grad: ["#00B9F5", "#45D4FF"] },
  { id: "bob", name: "Bank of Baroda", short: "BOB", logo: "🏦", grad: ["#E67E22", "#F39C12"] },
];

const CARD_COLORS = [
  { bg: "linear-gradient(135deg, #667eea, #764ba2)", text: "#fff" },
  { bg: "linear-gradient(135deg, #f093fb, #f5576c)", text: "#fff" },
  { bg: "linear-gradient(135deg, #4facfe, #00f2fe)", text: "#fff" },
  { bg: "linear-gradient(135deg, #43e97b, #38f9d7)", text: "#1a3a2a" },
  { bg: "linear-gradient(135deg, #fa709a, #fee140)", text: "#3a1a1a" },
];

const CAT_ICONS = { "Food & Dining": "🍕", Groceries: "🛒", Rent: "🏠", "EMI/Loans": "💳", Subscriptions: "📺", Shopping: "🛍️", Transportation: "🚗", Salary: "💰", Freelance: "💼", Investment: "📈", Utilities: "⚡", Healthcare: "🏥", Entertainment: "🎬", Education: "📚", Insurance: "🛡️", "Cash Withdrawal": "🏧", Transfer: "↔️", Fuel: "⛽", Others: "📋" };
const CAT_COLORS = { "Food & Dining": "#FF6B6B", Groceries: "#FFB547", Rent: "#4A9EFF", "EMI/Loans": "#A78BFA", Subscriptions: "#F472B6", Shopping: "#10B981", Transportation: "#FB923C", Salary: "#34D399", Freelance: "#818CF8", Investment: "#FBBF24", Utilities: "#38BDF8", Healthcare: "#F87171", Entertainment: "#C084FC", Education: "#2DD4BF", Insurance: "#6366F1", "Cash Withdrawal": "#94A3B8", Others: "#64748B", Transfer: "#22D3EE", Fuel: "#F59E0B" };

const CONTACTS = [
  { name: "Rahul", avatar: "R", color: "#667eea" }, { name: "Priya", avatar: "P", color: "#f5576c" },
  { name: "Vikram", avatar: "V", color: "#43e97b" }, { name: "Sneha", avatar: "S", color: "#fa709a" },
  { name: "Arjun", avatar: "A", color: "#4facfe" }, { name: "Neha", avatar: "N", color: "#f093fb" },
  { name: "Amit", avatar: "AM", color: "#FFB547" },
];

const genBankData = (linked) => linked.map((bId, i) => {
  const b = AVAILABLE_BANKS.find(x => x.id === bId); if (!b) return null;
  return { id: `b${i}`, bankId: b.id, name: b.name, short: b.short, type: i === 0 ? "Savings" : i === 1 ? "Current" : "Wallet", number: "XXXX" + Math.floor(1000 + Math.random() * 9000), balance: Math.round(50000 + Math.random() * 300000), logo: b.logo, ifsc: b.short.toUpperCase() + "0" + Math.floor(100000 + Math.random() * 900000), upiId: `ayush@${b.short.toLowerCase()}`, cardColor: CARD_COLORS[i % CARD_COLORS.length] };
}).filter(Boolean);

const genTxns = (banks) => {
  const ms = [
    { name: "Swiggy", cat: "Food & Dining", upi: "swiggy@axisbank", min: 120, max: 850 },
    { name: "Zomato", cat: "Food & Dining", upi: "zomato@hdfcbank", min: 150, max: 900 },
    { name: "Amazon", cat: "Shopping", upi: "amazon@apl", min: 300, max: 8500 },
    { name: "Flipkart", cat: "Shopping", upi: "flipkart@axl", min: 400, max: 12000 },
    { name: "BigBasket", cat: "Groceries", upi: "bigbasket@ybl", min: 500, max: 3500 },
    { name: "Netflix", cat: "Subscriptions", upi: "netflix@icici", min: 199, max: 649 },
    { name: "Spotify", cat: "Subscriptions", upi: "spotify@sbi", min: 119, max: 179 },
    { name: "Uber", cat: "Transportation", upi: "uber@axisbank", min: 80, max: 600 },
    { name: "Indian Oil", cat: "Fuel", upi: "iocl@sbi", min: 1000, max: 4000 },
    { name: "BESCOM", cat: "Utilities", upi: "bescom@ybl", min: 800, max: 2500 },
    { name: "Rent - Landlord", cat: "Rent", upi: "landlord@okicici", min: 15000, max: 15000 },
    { name: "Home Loan EMI", cat: "EMI/Loans", upi: null, min: 22500, max: 22500 },
    { name: "SBI MF SIP", cat: "Investment", upi: null, min: 5000, max: 5000 },
    { name: "Salary Credit", cat: "Salary", upi: null, min: 65000, max: 65000 },
    { name: "Freelance - Upwork", cat: "Freelance", upi: null, min: 15000, max: 35000 },
    { name: "Apollo Pharmacy", cat: "Healthcare", upi: "apollo@hdfcbank", min: 200, max: 2000 },
    { name: "LIC Premium", cat: "Insurance", upi: "lic@sbi", min: 3500, max: 3500 },
    { name: "PVR Cinemas", cat: "Entertainment", upi: "pvr@hdfcbank", min: 250, max: 800 },
    { name: "Myntra", cat: "Shopping", upi: "myntra@ybl", min: 500, max: 5000 },
    { name: "Google Workspace", cat: "Subscriptions", upi: null, min: 136, max: 920 },
  ];
  const txns = [];
  for (let i = 0; i < 200; i++) {
    const d = new Date(Date.now() - Math.random() * 90 * 86400000);
    const m = ms[Math.floor(Math.random() * ms.length)];
    const isC = m.cat === "Salary" || m.cat === "Freelance";
    txns.push({ id: `t${i}`, merchant: m.name, category: m.cat, amount: Math.round(m.min + Math.random() * (m.max - m.min)), type: isC ? "credit" : "debit", date: d.toISOString(), upiId: m.upi, paymentMode: m.upi ? "UPI" : Math.random() > 0.5 ? "NEFT" : "Card", accountId: banks[Math.floor(Math.random() * banks.length)]?.id || "b0", anomalyScore: Math.random() > 0.96 ? Math.round(60 + Math.random() * 40) : Math.round(Math.random() * 30), aiConfidence: Math.round(85 + Math.random() * 14), isRecurring: ["Subscriptions", "EMI/Loans", "Rent", "Insurance", "Investment"].includes(m.cat) });
  }
  return txns.sort((a, b) => new Date(b.date) - new Date(a.date));
};

/* ─── Shared components ─── */
const Card = ({ children, style = {}, onClick }) => (
  <div onClick={onClick} style={{ background: "#fff", borderRadius: 16, padding: "20px 22px", boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.03)", border: "1px solid #f1f5f9", ...style }}>{children}</div>
);
const Badge = ({ children, color = "#10B981" }) => (
  <span style={{ background: color + "15", color, fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 99 }}>{children}</span>
);

/* ═════════════════════════════════════════════════
   LOGIN SCREEN
   ═════════════════════════════════════════════════ */
const LoginScreen = ({ onLogin }) => {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState(""); const [pass, setPass] = useState(""); const [name, setName] = useState(""); const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState(["","","","","",""]); const [loading, setLoading] = useState(false); const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [pendingUser, setPendingUser] = useState(null);
  const otpRefs = useRef([]);

  const handleOtp = (i, v) => { if (v.length > 1) return; const n = [...otp]; n[i] = v; setOtp(n); if (v && i < 5) otpRefs.current[i + 1]?.focus(); };
  const startOtp = () => {
    setOtp(["","","","","",""]);
    setLoading(true);
    setTimeout(() => { setMode("otp"); setLoading(false); }, 900);
  };
  const handleGoogleLogin = () => {
    setError("");
    setLoading(true);
    setTimeout(() => {
      const users = getUsers();
      const existing = users.find(u => u.provider === "google" && u.email === "google.user@gmail.com");
      const profile = existing || { name: "Google User", email: "google.user@gmail.com", provider: "google" };
      if (!existing) { users.push({ ...profile, pass: null }); setUsers(users); }
      onLogin(profile);
    }, 1000);
  };
  const handleSubmit = () => {
    setError("");
    if (mode !== "otp") {
      if (!email || !pass || (mode === "signup" && !name)) {
        setError(mode === "signup" ? "Please enter name, email, and password." : "Please enter email and password.");
        return;
      }
      const users = getUsers();
      if (mode === "signup") {
        if (users.some(u => u.email === email)) {
          setError("An account with this email already exists.");
          return;
        }
        const newUser = { name: name || "User", email, phone, provider: "email", createdAt: new Date().toISOString() };
        users.push({ ...newUser, pass });
        setUsers(users);
        setPendingUser(newUser);
        startOtp();
        return;
      }

      const existing = users.find(u => u.email === email);
      if (!existing || existing.pass !== pass) {
        setError("Invalid email or password.");
        return;
      }
      setPendingUser({ name: existing.name || "User", email: existing.email, phone: existing.phone, provider: existing.provider || "email" });
      startOtp();
      return;
    }
    if (otp.some(d => !d)) {
      setError("Please enter the 6-digit OTP.");
      return;
    }
    setLoading(true);
    setTimeout(() => { onLogin(pendingUser || { name: name || "Ayush", email: email || "ayush@dtu.ac.in" }); setPendingUser(null); }, 1200);
  };

  const inputStyle = { width: "100%", padding: "12px 12px 12px 42px", borderRadius: 12, border: "1.5px solid #e2e8f0", background: "#f8fafc", color: "#1e293b", fontSize: 14, outline: "none", boxSizing: "border-box", transition: "border 0.2s" };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 30%, #f0fdf4 70%, #fefce8 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif" }}>
      
      <div style={{ width: "100%", maxWidth: 400, padding: "0 20px" }}>
        {/* Logo area */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
            <Logo size={48} color="#3b82f6" showText textColor="#1e293b" />
          </div>
          <div style={{ fontSize: 13, color: "#64748b", fontWeight: 500 }}>Personal Finance Analytics Platform</div>
        </div>

        <div style={{ background: "#fff", borderRadius: 24, padding: "32px 28px", boxShadow: "0 20px 60px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.05)" }}>
          {mode !== "otp" ? (
            <>
              <div style={{ display: "flex", background: "#f1f5f9", borderRadius: 12, padding: 3, marginBottom: 24 }}>
                {["login", "signup"].map(m => (
                  <button key={m} type="button" onClick={() => { setMode(m); setError(""); }} style={{ flex: 1, padding: "10px", borderRadius: 10, border: "none", fontSize: 14, fontWeight: 600, cursor: "pointer", background: mode === m ? "#fff" : "transparent", color: mode === m ? "#1e293b" : "#94a3b8", boxShadow: mode === m ? "0 1px 3px rgba(0,0,0,0.1)" : "none", transition: "all 0.2s" }}>{m === "login" ? "Log in" : "Sign up"}</button>
                ))}
              </div>

              <button type="button" onClick={handleGoogleLogin} disabled={loading} style={{ width: "100%", padding: 12, borderRadius: 12, border: "1.5px solid #e2e8f0", background: "#fff", color: "#1e293b", fontSize: 14, cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 20, fontWeight: 500, opacity: loading ? 0.7 : 1 }}>
                <Globe size={18} /> Continue with Google
              </button>

              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}><div style={{ flex: 1, height: 1, background: "#e2e8f0" }} /><span style={{ fontSize: 12, color: "#94a3b8" }}>or</span><div style={{ flex: 1, height: 1, background: "#e2e8f0" }} /></div>

              {mode === "signup" && <div style={{ marginBottom: 14, position: "relative" }}><User size={16} color="#94a3b8" style={{ position: "absolute", left: 14, top: 14 }} /><input value={name} onChange={e => setName(e.target.value)} placeholder="Full name" style={inputStyle} /></div>}
              <div style={{ marginBottom: 14, position: "relative" }}><Mail size={16} color="#94a3b8" style={{ position: "absolute", left: 14, top: 14 }} /><input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email address" type="email" style={inputStyle} /></div>
              {mode === "signup" && <div style={{ marginBottom: 14, position: "relative" }}><Phone size={16} color="#94a3b8" style={{ position: "absolute", left: 14, top: 14 }} /><input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210" style={inputStyle} /></div>}
              <div style={{ marginBottom: 24, position: "relative" }}><Lock size={16} color="#94a3b8" style={{ position: "absolute", left: 14, top: 14 }} /><input value={pass} onChange={e => setPass(e.target.value)} type={showPass ? "text" : "password"} placeholder="Password" style={{ ...inputStyle, paddingRight: 42 }} /><button type="button" onClick={() => setShowPass(!showPass)} style={{ position: "absolute", right: 14, top: 12, background: "none", border: "none", cursor: "pointer" }}>{showPass ? <EyeOff size={16} color="#94a3b8" /> : <Eye size={16} color="#94a3b8" />}</button></div>
              {error && <div style={{ fontSize: 12, color: "#ef4444", marginTop: -14, marginBottom: 14 }}>{error}</div>}
            </>
          ) : (
            <>
              <button type="button" onClick={() => { setMode("login"); setLoading(false); setError(""); setPendingUser(null); }} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, fontSize: 13, marginBottom: 16, padding: 0 }}><ChevronLeft size={16} /> Back</button>
              <div style={{ textAlign: "center", marginBottom: 24 }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: "linear-gradient(135deg, #3b82f6, #10b981)", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}><Fingerprint size={26} color="#fff" /></div>
                <h3 style={{ fontSize: 18, fontWeight: 600, color: "#1e293b", margin: "0 0 4px" }}>Enter OTP</h3>
                <p style={{ fontSize: 13, color: "#64748b", margin: 0 }}>Sent to {email || "your email"}</p>
              </div>
              <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 24 }}>
                {otp.map((d, i) => <input key={i} ref={el => otpRefs.current[i] = el} value={d} maxLength={1} onChange={e => handleOtp(i, e.target.value)} onKeyDown={e => { if (e.key === "Backspace" && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus(); }} style={{ width: 48, height: 54, textAlign: "center", fontSize: 22, fontWeight: 600, borderRadius: 12, border: d ? "2px solid #3b82f6" : "1.5px solid #e2e8f0", background: d ? "#eff6ff" : "#f8fafc", color: "#1e293b", outline: "none" }} />)}
              </div>
              {error && <div style={{ fontSize: 12, color: "#ef4444", marginTop: -14, marginBottom: 14, textAlign: "center" }}>{error}</div>}
            </>
          )}

          <button type="button" onClick={handleSubmit} disabled={loading} style={{ width: "100%", padding: 13, borderRadius: 12, border: "none", background: "linear-gradient(135deg, #3b82f6, #10b981)", color: "#fff", fontSize: 15, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            {loading ? <><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> Please wait...</> : mode === "otp" ? <><ShieldCheck size={16} /> Verify & continue</> : mode === "login" ? "Log in" : "Create account"}
          </button>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 16 }}>
          <span style={{ fontSize: 11, color: "#94a3b8", display: "flex", alignItems: "center", gap: 4 }}><Shield size={11} /> AES-256 encrypted</span>
          <span style={{ fontSize: 11, color: "#94a3b8", display: "flex", alignItems: "center", gap: 4 }}><Lock size={11} /> RBI compliant</span>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

/* ═════════════════════════════════════════════════
   ONBOARDING
   ═════════════════════════════════════════════════ */
const Onboarding = ({ user, onComplete }) => {
  const [step, setStep] = useState(0);
  const [selBanks, setSelBanks] = useState([]);
  const [upiIds, setUpiIds] = useState([""]);
  const [consent, setConsent] = useState(false);
  const [syncPct, setSyncPct] = useState(0);
  const [syncMsg, setSyncMsg] = useState("");

  const toggleBank = (id) => setSelBanks(p => p.includes(id) ? p.filter(b => b !== id) : [...p, id]);

  const startSync = () => {
    setStep(4);
    const steps = [{ p: 12, m: "Connecting to Account Aggregator..." }, { p: 30, m: "Fetching account details..." }, { p: 50, m: "Downloading transactions..." }, { p: 68, m: "Parsing UPI data..." }, { p: 85, m: "AI categorizing transactions..." }, { p: 96, m: "Building your dashboard..." }, { p: 100, m: "All set!" }];
    steps.forEach((s, i) => setTimeout(() => { setSyncPct(s.p); setSyncMsg(s.m); }, i * 650));
    setTimeout(() => { const b = genBankData(selBanks.length > 0 ? selBanks : ["sbi", "hdfc"]); onComplete({ banks: b, txns: genTxns(b), upiIds: upiIds.filter(u => u.trim()) }); }, steps.length * 650 + 400);
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 30%, #f0fdf4 70%, #fefce8 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif" }}>
      
      <div style={{ width: "100%", maxWidth: 500, padding: "0 20px" }}>
        <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 28 }}>
          {[0,1,2,3].map(i => <div key={i} style={{ width: i <= step ? 28 : 10, height: 6, borderRadius: 3, background: i < step ? "#10b981" : i === step ? "#3b82f6" : "#cbd5e1", transition: "all 0.3s" }} />)}
        </div>

        <div style={{ background: "#fff", borderRadius: 24, padding: "36px 32px", boxShadow: "0 20px 60px rgba(0,0,0,0.08)" }}>
          {step === 0 && (
            <div style={{ textAlign: "center" }}>
              <div style={{ width: 60, height: 60, borderRadius: 16, background: "linear-gradient(135deg, #3b82f6, #10b981)", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}><Sparkles size={30} color="#fff" /></div>
              <h2 style={{ fontSize: 22, fontWeight: 700, color: "#1e293b", margin: "0 0 6px" }}>Welcome, {user.name}!</h2>
              <p style={{ fontSize: 14, color: "#64748b", margin: "0 0 24px" }}>Let&apos;s set up your financial dashboard in 3 easy steps.</p>
              {[
                { icon: Landmark, t: "Link bank accounts", d: "Via RBI Account Aggregator — no passwords shared" },
                { icon: QrCode, t: "Add UPI IDs", d: "Track every UPI transaction automatically", badge: "Coming soon" },
                { icon: Brain, t: "AI analysis begins", d: "Smart categorization, anomaly detection, budgeting" },
              ].map((item, i) => (
                <div key={i} style={{ display: "flex", gap: 14, padding: "14px 16px", background: "#f8fafc", borderRadius: 14, border: "1px solid #f1f5f9", marginBottom: 10, textAlign: "left" }}>
                  <div style={{ width: 40, height: 40, borderRadius: 10, background: "linear-gradient(135deg, #eff6ff, #f0fdf4)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><item.icon size={20} color="#3b82f6" /></div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: "#1e293b", display: "flex", alignItems: "center", gap: 8 }}>
                      {item.t}
                      {item.badge && (
                        <span style={{ fontSize: 10, fontWeight: 700, color: "#0f172a", background: "#e2e8f0", padding: "2px 6px", borderRadius: 999 }}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 12, color: "#94a3b8" }}>{item.d}</div>
                  </div>
                </div>
              ))}
              <button onClick={() => setStep(1)} style={{ width: "100%", padding: 13, borderRadius: 12, border: "none", background: "linear-gradient(135deg, #3b82f6, #10b981)", color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer", marginTop: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>Get started <ArrowRight size={16} /></button>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: "0 0 4px" }}>Link your bank accounts</h2>
              <p style={{ fontSize: 13, color: "#64748b", margin: "0 0 20px" }}>Select the banks you use. Connected via RBI&apos;s Account Aggregator.</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                {AVAILABLE_BANKS.map(b => { const sel = selBanks.includes(b.id); return (
                  <div key={b.id} onClick={() => toggleBank(b.id)} style={{ padding: 14, borderRadius: 14, cursor: "pointer", border: sel ? "2px solid #3b82f6" : "1.5px solid #e2e8f0", background: sel ? "#eff6ff" : "#fff", transition: "all 0.15s" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}><span style={{ width: 34, height: 34, borderRadius: 8, background: `linear-gradient(135deg, ${b.grad[0]}, ${b.grad[1]})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: "#fff" }}>{b.short.slice(0, 3)}</span><div><div style={{ fontSize: 13, fontWeight: 600, color: "#1e293b" }}>{b.short}</div><div style={{ fontSize: 10, color: "#94a3b8" }}>{b.name}</div></div></div>
                      {sel && <CheckCircle size={20} color="#3b82f6" />}
                    </div>
                  </div>
                ); })}
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setStep(0)} style={{ flex: 1, padding: 12, borderRadius: 12, border: "1.5px solid #e2e8f0", background: "#fff", color: "#64748b", fontSize: 14, cursor: "pointer", fontWeight: 500 }}><ChevronLeft size={16} style={{ verticalAlign: -3 }} /> Back</button>
                <button onClick={() => setStep(3)} disabled={!selBanks.length} style={{ flex: 2, padding: 12, borderRadius: 12, border: "none", background: selBanks.length ? "linear-gradient(135deg, #3b82f6, #10b981)" : "#e2e8f0", color: selBanks.length ? "#fff" : "#94a3b8", fontSize: 14, fontWeight: 600, cursor: selBanks.length ? "pointer" : "not-allowed" }}>Continue ({selBanks.length}) <ArrowRight size={14} style={{ verticalAlign: -2 }} /></button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: "0 0 4px" }}>Add your UPI IDs</h2>
              <p style={{ fontSize: 13, color: "#64748b", margin: "0 0 20px" }}>UPI linking is coming soon. We&apos;ll notify you when it&apos;s ready.</p>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderRadius: 12, border: "1px dashed #cbd5e1", background: "#f8fafc", marginBottom: 20 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center" }}><QrCode size={18} color="#64748b" /></div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#1e293b" }}>UPI accounts — Coming soon</div>
                  <div style={{ fontSize: 12, color: "#94a3b8" }}>This feature isn&apos;t live yet, so it won&apos;t appear in your demo.</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setStep(1)} style={{ flex: 1, padding: 12, borderRadius: 12, border: "1.5px solid #e2e8f0", background: "#fff", color: "#64748b", fontSize: 14, cursor: "pointer" }}><ChevronLeft size={14} style={{ verticalAlign: -2 }} /> Back</button>
                <button onClick={() => setStep(3)} style={{ flex: 2, padding: 12, borderRadius: 12, border: "none", background: "linear-gradient(135deg, #3b82f6, #10b981)", color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Continue <ArrowRight size={14} style={{ verticalAlign: -2 }} /></button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div style={{ textAlign: "center" }}>
              <div style={{ width: 52, height: 52, borderRadius: 14, background: "linear-gradient(135deg, #3b82f6, #10b981)", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}><ShieldCheck size={26} color="#fff" /></div>
              <h2 style={{ fontSize: 20, fontWeight: 700, color: "#1e293b", margin: "0 0 4px" }}>Approve data access</h2>
              <p style={{ fontSize: 13, color: "#64748b", margin: "0 0 20px" }}>RBI Account Aggregator consent</p>
              {["Account balances", "Transaction history (12 months)", "UPI transaction details (coming soon)", "Account metadata"].map((t, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", background: "#f8fafc", borderRadius: 10, marginBottom: 6, textAlign: "left" }}><Check size={16} color="#10b981" /><span style={{ fontSize: 13, color: "#1e293b" }}>{t}</span></div>
              ))}
              <div onClick={() => setConsent(!consent)} style={{ display: "flex", gap: 10, padding: "12px 14px", background: consent ? "#eff6ff" : "#f8fafc", borderRadius: 12, marginTop: 16, marginBottom: 20, cursor: "pointer", border: consent ? "1.5px solid #3b82f6" : "1.5px solid #e2e8f0", textAlign: "left" }}>
                <div style={{ width: 22, height: 22, borderRadius: 6, border: consent ? "none" : "2px solid #cbd5e1", background: consent ? "#3b82f6" : "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{consent && <Check size={14} color="#fff" strokeWidth={3} />}</div>
                <span style={{ fontSize: 13, color: "#475569", lineHeight: 1.5 }}>I consent to Finesse accessing my financial data via RBI-licensed Account Aggregator.</span>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setStep(1)} style={{ flex: 1, padding: 12, borderRadius: 12, border: "1.5px solid #e2e8f0", background: "#fff", color: "#64748b", fontSize: 14, cursor: "pointer" }}>Back</button>
                <button onClick={startSync} disabled={!consent} style={{ flex: 2, padding: 12, borderRadius: 12, border: "none", background: consent ? "linear-gradient(135deg, #3b82f6, #10b981)" : "#e2e8f0", color: consent ? "#fff" : "#94a3b8", fontSize: 14, fontWeight: 600, cursor: consent ? "pointer" : "not-allowed" }}>Approve & sync</button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{ position: "relative", width: 100, height: 100, margin: "0 auto 20px" }}>
                <svg width="100" height="100" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="none" stroke="#e2e8f0" strokeWidth="6" /><circle cx="50" cy="50" r="42" fill="none" stroke="url(#sg)" strokeWidth="6" strokeDasharray={`${syncPct * 2.64} 264`} strokeLinecap="round" transform="rotate(-90 50 50)" style={{ transition: "stroke-dasharray 0.5s" }} /><defs><linearGradient id="sg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#3b82f6" /><stop offset="100%" stopColor="#10b981" /></linearGradient></defs></svg>
                <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", fontSize: 22, fontWeight: 700, color: "#1e293b" }}>{syncPct}%</div>
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: "#1e293b", margin: "0 0 6px" }}>{syncPct < 100 ? "Setting up..." : "Ready!"}</h3>
              <p style={{ fontSize: 13, color: "#3b82f6" }}>{syncMsg}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ═════════════════════════════════════════════════
   DASHBOARD (matching the reference design)
   ═════════════════════════════════════════════════ */
const DashboardPage = ({ txns, banks, user, onNavigate, onQuickTransfer, onQuickAction, onNotify }) => {
  const totalBal = banks.reduce((s, b) => s + b.balance, 0);
  const thisMonth = txns.filter(t => { const d = new Date(t.date); const n = new Date(); return d.getMonth() === n.getMonth(); });
  const income = thisMonth.filter(t => t.type === "credit").reduce((s, t) => s + t.amount, 0);
  const expense = thisMonth.filter(t => t.type === "debit").reduce((s, t) => s + t.amount, 0);
  const budgetLimit = 85000;
  const budgetPct = Math.min(Math.round((expense / budgetLimit) * 100), 100);
  const [selectedContact, setSelectedContact] = useState(CONTACTS[0]?.name || "");
  const [transferAmount, setTransferAmount] = useState("5000");
  const [transferNote, setTransferNote] = useState("");
  const [activeQuickAction, setActiveQuickAction] = useState("Send");

  // Chart data by month
  const chartData = [];
  for (let i = 11; i >= 0; i--) { const d = new Date(); d.setMonth(d.getMonth() - i); const m = d.getMonth(); const y = d.getFullYear(); const mt = txns.filter(t => { const td = new Date(t.date); return td.getMonth() === m && td.getFullYear() === y; }); chartData.push({ month: d.toLocaleDateString("en", { month: "short" }), income: mt.filter(t => t.type === "credit").reduce((s, t) => s + t.amount, 0), expense: mt.filter(t => t.type === "debit").reduce((s, t) => s + t.amount, 0) }); }

  // Money movement (last 6 months bar)
  const barData = chartData.slice(-6);

  const [activeCard, setActiveCard] = useState(0);
  const handleTransfer = () => {
    const amt = parseFloat((transferAmount || "").toString().replace(/[^0-9.]/g, ""));
    if (!selectedContact) { onNotify?.("Pick a contact to send money."); return; }
    if (!amt || amt <= 0) { onNotify?.("Enter a valid amount."); return; }
    onQuickTransfer?.({ to: selectedContact, amount: amt, note: transferNote });
    setTransferNote("");
  };

  return (
    <div>
      {/* Welcome */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
  <div><h1 style={{ fontSize: 22, fontWeight: 700, color: "#1e293b", margin: "0 0 2px" }}>Welcome back, {user.name}!</h1><p style={{ fontSize: 13, color: "#94a3b8", margin: 0 }}>Here&apos;s your financial overview</p></div>
        <div style={{ display: "flex", gap: 8 }}>
          {["Send", "Request", "Transfer", "Deposit"].map(a => {
            const isActive = a === activeQuickAction;
            return (
              <button
                key={a}
                type="button"
                onClick={() => { setActiveQuickAction(a); onQuickAction?.(a); }}
                aria-pressed={isActive}
                style={{
                  padding: "8px 14px",
                  borderRadius: 10,
                  border: isActive ? "none" : "1px solid #e2e8f0",
                  background: isActive ? "linear-gradient(135deg, #3b82f6, #10b981)" : "#fff",
                  color: isActive ? "#fff" : "#64748b",
                  fontSize: 12,
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                {isActive && "◉ "}{a}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 16, marginBottom: 16 }}>
        {/* Wallet cards */}
        <div>
          <Card style={{ padding: 0, overflow: "hidden" }}>
            {/* Active card display */}
            <div style={{ background: banks[activeCard]?.cardColor?.bg || CARD_COLORS[0].bg, padding: "20px 22px", borderRadius: "16px 16px 0 0", color: "#fff", position: "relative" }}>
              <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 4 }}>{banks[activeCard]?.short || "Bank"}</div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{banks[activeCard]?.number}</div>
              <div style={{ fontSize: 11, opacity: 0.7, marginTop: 2 }}>UPI: <span style={{ fontWeight: 600 }}>Coming soon</span></div>
            </div>
            {/* Mini card selector */}
            <div style={{ display: "flex", gap: 6, padding: "12px 16px", borderBottom: "1px solid #f1f5f9" }}>
              {banks.map((b, i) => (
                <div key={b.id} onClick={() => setActiveCard(i)} style={{ width: 32, height: 20, borderRadius: 4, background: b.cardColor?.bg || CARD_COLORS[i % CARD_COLORS.length].bg, cursor: "pointer", border: activeCard === i ? "2px solid #1e293b" : "none", opacity: activeCard === i ? 1 : 0.5 }} />
              ))}
              <div onClick={() => onNotify?.("Link another bank from Settings → Connected banks.")} style={{ width: 28, height: 20, borderRadius: 4, border: "1.5px dashed #cbd5e1", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Plus size={10} color="#94a3b8" /></div>
            </div>
            {/* Balance */}
            <div style={{ padding: "14px 18px" }}>
              <div style={{ fontSize: 12, color: "#94a3b8" }}>Wallet balance • {fmtShort(new Date())}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: "#1e293b", letterSpacing: -1 }}>{fmt(totalBal)}</div>
            </div>
          </Card>
        </div>

        {/* Chart overview */}
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: "#1e293b" }}>Overview</div>
            <div style={{ display: "flex", gap: 16 }}>
              <span style={{ fontSize: 12, color: "#3b82f6", display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: "#3b82f6" }} /> Income {fmt(income)}</span>
              <span style={{ fontSize: 12, color: "#f97316", display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: "#f97316" }} /> Expense {fmt(expense)}</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={chartData}>
              <CartesianGrid stroke="#f1f5f9" strokeDasharray="3 3" /><XAxis dataKey="month" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => Math.round(v / 1000) + "k"} />
              <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, fontSize: 12 }} formatter={v => fmt(v)} />
              <Line type="monotone" dataKey="income" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 3, fill: "#3b82f6" }} /><Line type="monotone" dataKey="expense" stroke="#f97316" strokeWidth={2.5} dot={{ r: 3, fill: "#f97316" }} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        {/* Monthly spending limit */}
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
            <div><div style={{ fontSize: 15, fontWeight: 600, color: "#1e293b" }}>Monthly spending limit</div><div style={{ fontSize: 22, fontWeight: 700, color: "#1e293b", marginTop: 4 }}>{fmt(budgetLimit)}</div></div>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center", border: "1px solid #f1f5f9" }}><BarChart3 size={18} color="#64748b" /></div>
          </div>
          <div style={{ width: "100%", height: 10, background: "#f1f5f9", borderRadius: 5, overflow: "hidden", marginBottom: 8 }}>
            <div style={{ width: budgetPct + "%", height: "100%", background: budgetPct > 80 ? "linear-gradient(90deg, #f97316, #ef4444)" : "linear-gradient(90deg, #3b82f6, #10b981)", borderRadius: 5 }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 12, color: "#64748b" }}>Spent: {fmt(expense)}</span>
            <span style={{ fontSize: 12, color: "#10b981" }}>Left: {fmt(Math.max(0, budgetLimit - expense))}</span>
          </div>
        </Card>

        {/* Quick transfer */}
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: "#1e293b" }}>Quick transfer</div>
            <button type="button" onClick={() => onNotify?.("Contacts sync coming from your address book.")} style={{ fontSize: 12, color: "#3b82f6", background: "none", border: "none", cursor: "pointer", fontWeight: 500 }}>Book contacts</button>
          </div>
          <div style={{ display: "flex", gap: 10, marginBottom: 14, overflowX: "auto" }}>
            <div onClick={() => onNotify?.("Add a new contact from Book contacts.")} style={{ width: 44, height: 44, borderRadius: 12, border: "1.5px dashed #cbd5e1", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, cursor: "pointer" }}><Plus size={16} color="#94a3b8" /></div>
            {CONTACTS.map(c => (
              <div key={c.name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flexShrink: 0 }}>
                <div onClick={() => setSelectedContact(c.name)} style={{ width: 44, height: 44, borderRadius: 12, background: c.color + "20", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 600, color: c.color, cursor: "pointer", border: selectedContact === c.name ? `2px solid ${c.color}` : "2px solid transparent" }}>{c.avatar}</div>
                <span style={{ fontSize: 10, color: "#94a3b8" }}>{c.name}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ flex: 1 }}>
              <input value={transferAmount} onChange={e => setTransferAmount(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: 12, border: "1.5px solid #e2e8f0", background: "#fff", color: "#1e293b", fontSize: 14, fontWeight: 600 }} />
              <input value={transferNote} onChange={e => setTransferNote(e.target.value)} placeholder="Add note (optional)" style={{ width: "100%", marginTop: 6, padding: "8px 12px", borderRadius: 10, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#64748b", fontSize: 12 }} />
            </div>
            <button type="button" onClick={handleTransfer} style={{ padding: "10px 24px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #3b82f6, #10b981)", color: "#fff", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Send</button>
          </div>
        </Card>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Transactions */}
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: "#1e293b" }}>Transactions</div>
            <button type="button" onClick={() => onNavigate?.("transactions")} style={{ fontSize: 12, color: "#3b82f6", background: "none", border: "none", cursor: "pointer", fontWeight: 500 }}>See all</button>
          </div>
          {txns.slice(0, 5).map((t, i) => (
            <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i < 4 ? "1px solid #f8fafc" : "none" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: (CAT_COLORS[t.category] || "#94a3b8") + "15", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>{CAT_ICONS[t.category] || "📋"}</div>
                <div><div style={{ fontSize: 13, fontWeight: 500, color: "#1e293b" }}>{t.merchant}</div><div style={{ fontSize: 11, color: "#94a3b8" }}>{fmtDate(t.date)}</div></div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: t.type === "credit" ? "#10b981" : "#1e293b" }}>{t.type === "credit" ? "+" : "-"}{fmt(t.amount)}</div>
                <div style={{ fontSize: 10, color: "#94a3b8" }}>{t.paymentMode}{t.upiId ? " • " + t.upiId.split("@")[0] : ""}</div>
              </div>
            </div>
          ))}
        </Card>

        {/* Money movement */}
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: "#1e293b" }}>Money movement</div>
            <span style={{ fontSize: 12, color: "#94a3b8" }}>Last 6 months</span>
          </div>
          <div style={{ display: "flex", gap: 16, marginBottom: 8 }}>
            <span style={{ fontSize: 13, color: "#64748b" }}>In: <strong style={{ color: "#10b981" }}>{fmt(barData.reduce((s, d) => s + d.income, 0))}</strong></span>
            <span style={{ fontSize: 13, color: "#64748b" }}>Out: <strong style={{ color: "#f97316" }}>{fmt(barData.reduce((s, d) => s + d.expense, 0))}</strong></span>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={barData} barGap={4}>
              <CartesianGrid stroke="#f8fafc" strokeDasharray="3 3" /><XAxis dataKey="month" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} /><YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => Math.round(v / 1000) + "k"} />
              <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, fontSize: 12 }} formatter={v => fmt(v)} />
              <Bar dataKey="income" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={16} /><Bar dataKey="expense" fill="#1e293b" radius={[4, 4, 0, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
};

/* ═════════════════════════════════════════════════
   AI CHAT PAGE
   ═════════════════════════════════════════════════ */
const ChatPage = ({ txns, initialMsgs, onUpdate }) => {
  const [msgs, setMsgs] = useState(initialMsgs && initialMsgs.length ? initialMsgs : [{ role: "assistant", content: "Hey! I'm your AI financial advisor. Ask me anything — spending patterns, UPI analysis, budgets, or predictions." }]);
  const [input, setInput] = useState(""); const [loading, setLoading] = useState(false); const chatEnd = useRef(null);
  const suggestions = ["How much did I spend on food?", "Show UPI breakdown", "What subscriptions am I paying?", "Biggest expense category?"];
  const process = (q) => {
    const ql = q.toLowerCase(); const tm = txns.filter(t => { const d = new Date(t.date); const n = new Date(); return d.getMonth() === n.getMonth(); });
    if (ql.includes("upi")) { const upi = txns.filter(t => t.paymentMode === "UPI"); const apps = {}; upi.forEach(t => { if (t.upiId) { apps[t.upiId.split("@")[1]] = (apps[t.upiId.split("@")[1]] || 0) + 1; } }); return `📱 UPI breakdown:\n\nTotal: ${upi.length} transactions (${fmt(upi.filter(t => t.type === "debit").reduce((s, t) => s + t.amount, 0))})\n\nHandles:\n${Object.entries(apps).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([a, c]) => `• @${a}: ${c} txns`).join("\n")}`; }
    if (ql.includes("food") || ql.includes("swiggy")) { const f = tm.filter(t => t.category === "Food & Dining" && t.type === "debit"); return `🍕 Food this month: ${fmt(f.reduce((s, t) => s + t.amount, 0))} across ${f.length} orders\n\n💡 ${f.reduce((s, t) => s + t.amount, 0) > 5000 ? "Consider cooking more to save ~₹3,000/mo" : "Well controlled!"}`; }
    if (ql.includes("subscription")) { const s = {}; txns.filter(t => t.isRecurring && t.type === "debit").forEach(t => { if (!s[t.merchant]) s[t.merchant] = t; }); return `📺 Subscriptions:\n\n${Object.values(s).map(t => `• ${t.merchant}: ${fmt(t.amount)}/mo`).join("\n")}\n\nTotal: ${fmt(Object.values(s).reduce((a, t) => a + t.amount, 0))}/month`; }
    if (ql.includes("biggest") || ql.includes("top")) { const c = {}; tm.filter(t => t.type === "debit").forEach(t => { c[t.category] = (c[t.category] || 0) + t.amount; }); const s = Object.entries(c).sort((a, b) => b[1] - a[1]); return `📊 Top categories:\n\n${s.slice(0, 6).map(([c, a], i) => `${i + 1}. ${c}: ${fmt(a)}`).join("\n")}`; }
    return `🤖 I analyzed ${txns.length} transactions. Try: "UPI breakdown", "food spending", "subscriptions", "biggest expense"`;
  };
  const buildContext = () => {
    const total = txns.reduce((s, t) => s + (t.type === "debit" ? t.amount : 0), 0);
    const income = txns.reduce((s, t) => s + (t.type === "credit" ? t.amount : 0), 0);
    const categories = {};
    txns.forEach(t => { if (t.type === "debit") categories[t.category] = (categories[t.category] || 0) + t.amount; });
    const topCats = Object.entries(categories).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return `Transactions: ${txns.length}\nTotal spending: ${fmt(total)}\nTotal income: ${fmt(income)}\nTop categories: ${topCats.map(([c, a]) => `${c} (${fmt(a)})`).join(", ")}`;
  };

  const send = async (t) => {
    const q = t || input;
    if (!q.trim()) return;
    setMsgs(p => [...p, { role: "user", content: q }]);
    setInput("");
    setLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q, context: buildContext() }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.ok) throw new Error(payload.error || "AI unavailable");
      setMsgs(p => [...p, { role: "assistant", content: payload.content }]);
    } catch (err) {
      setMsgs(p => [...p, { role: "assistant", content: process(q) }]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);
  useEffect(() => { onUpdate?.(msgs); }, [msgs, onUpdate]);
  useEffect(() => {
    if (initialMsgs && initialMsgs.length && msgs.length <= 1) setMsgs(initialMsgs);
  }, [initialMsgs, msgs.length]);
  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 120px)" }}>
      <div style={{ flex: 1, overflowY: "auto", marginBottom: 12 }}>
        {msgs.map((m, i) => (<div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", marginBottom: 10 }}><div style={{ maxWidth: "80%", padding: "14px 18px", borderRadius: 16, background: m.role === "user" ? "linear-gradient(135deg, #3b82f6, #10b981)" : "#f8fafc", color: m.role === "user" ? "#fff" : "#1e293b", border: m.role === "user" ? "none" : "1px solid #f1f5f9", fontSize: 13, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{m.role === "assistant" && <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8, fontSize: 11, color: "#3b82f6", fontWeight: 600 }}><Brain size={13} /> AI Advisor</div>}{m.content}</div></div>))}
        {loading && <div style={{ padding: 16, display: "flex", gap: 4 }}>{[0,1,2].map(i => <div key={i} style={{ width: 8, height: 8, borderRadius: 4, background: "#3b82f6", animation: `pulse 1s ${i * 0.15}s infinite` }} />)}</div>}
        <div ref={chatEnd} />
      </div>
      {msgs.length <= 1 && <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 8 }}>{suggestions.map(s => <button key={s} onClick={() => send(s)} style={{ background: "#f8fafc", border: "1px solid #f1f5f9", borderRadius: 10, padding: "6px 14px", color: "#64748b", fontSize: 12, cursor: "pointer" }}>{s}</button>)}</div>}
      <div style={{ display: "flex", gap: 8 }}><input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Ask about your finances..." style={{ flex: 1, padding: "12px 16px", borderRadius: 12, border: "1.5px solid #e2e8f0", background: "#f8fafc", color: "#1e293b", fontSize: 14, outline: "none" }} /><button onClick={() => send()} style={{ padding: "0 18px", borderRadius: 12, border: "none", background: "linear-gradient(135deg, #3b82f6, #10b981)", color: "#fff", cursor: "pointer" }}><Send size={16} /></button></div>
      <style>{`@keyframes pulse { 0%,100% { opacity:0.3; transform:scale(0.8); } 50% { opacity:1; transform:scale(1.2); } }`}</style>
    </div>
  );
};

/* ═════════════════════════════════════════════════
   TRANSACTIONS PAGE
   ═════════════════════════════════════════════════ */
const TxnPage = ({ txns }) => {
  const [search, setSearch] = useState(""); const [mode, setMode] = useState("All");
  const filtered = txns.filter(t => { if (mode !== "All" && t.paymentMode !== mode) return false; if (search && !t.merchant.toLowerCase().includes(search.toLowerCase()) && !(t.upiId || "").toLowerCase().includes(search.toLowerCase())) return false; return true; }).slice(0, 30);
  return (
    <div>
      <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
        <div style={{ flex: 1, position: "relative" }}><Search size={16} color="#94a3b8" style={{ position: "absolute", left: 14, top: 12 }} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search merchant or UPI ID..." style={{ width: "100%", padding: "10px 10px 10px 42px", borderRadius: 12, border: "1.5px solid #e2e8f0", background: "#fff", color: "#1e293b", fontSize: 14, outline: "none", boxSizing: "border-box" }} /></div>
        <select value={mode} onChange={e => setMode(e.target.value)} style={{ padding: "10px 14px", borderRadius: 12, border: "1.5px solid #e2e8f0", background: "#fff", color: "#1e293b", fontSize: 13, outline: "none" }}>{["All", "UPI", "NEFT", "Card"].map(m => <option key={m} value={m}>{m === "All" ? "All modes" : m}</option>)}</select>
      </div>
      <Card style={{ padding: 0 }}>
        {filtered.map((t, i) => (
          <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 20px", borderBottom: i < filtered.length - 1 ? "1px solid #f8fafc" : "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: (CAT_COLORS[t.category] || "#94a3b8") + "12", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{CAT_ICONS[t.category] || "📋"}</div>
              <div><div style={{ fontSize: 14, fontWeight: 500, color: "#1e293b", display: "flex", alignItems: "center", gap: 6 }}>{t.merchant} {t.anomalyScore > 60 && <AlertTriangle size={13} color="#ef4444" />}</div><div style={{ fontSize: 12, color: "#94a3b8" }}>{fmtDate(t.date)} • {t.paymentMode}{t.upiId ? ` • ${t.upiId}` : ""}</div></div>
            </div>
            <div style={{ textAlign: "right" }}><div style={{ fontSize: 15, fontWeight: 600, color: t.type === "credit" ? "#10b981" : "#1e293b" }}>{t.type === "credit" ? "+" : "-"}{fmt(t.amount)}</div><Badge color={CAT_COLORS[t.category]}>{t.category}</Badge></div>
          </div>
        ))}
      </Card>
    </div>
  );
};

/* ═════════════════════════════════════════════════
   DOCUMENTS PAGE — Upload & analyze CSV/PDF/Word
   ═════════════════════════════════════════════════ */
const autoCategory = (desc) => {
  const d = (desc || "").toLowerCase();
  const map = [
    ["Food & Dining", ["swiggy", "zomato", "restaurant", "cafe", "food", "dining", "chai", "pizza", "dominos", "mcdonald", "kfc"]],
    ["Groceries", ["bigbasket", "dmart", "grocery", "blinkit", "zepto", "instamart", "supermarket"]],
    ["Shopping", ["amazon", "flipkart", "myntra", "ajio", "shop", "mall", "store"]],
    ["Transportation", ["uber", "ola", "rapido", "metro", "irctc", "railway", "cab", "auto"]],
    ["Fuel", ["petrol", "diesel", "fuel", "iocl", "hpcl", "bpcl", "indian oil"]],
    ["Subscriptions", ["netflix", "spotify", "prime", "hotstar", "youtube", "subscription", "google workspace"]],
    ["Utilities", ["electricity", "bescom", "water", "gas", "jio", "airtel", "vi", "recharge", "broadband", "wifi"]],
    ["Rent", ["rent", "landlord", "lease"]],
    ["EMI/Loans", ["emi", "loan", "instalment", "installment"]],
    ["Healthcare", ["pharmacy", "hospital", "apollo", "medical", "doctor", "clinic", "medicine"]],
    ["Investment", ["sip", "mutual fund", "zerodha", "groww", "investment", "fd ", "ppf"]],
    ["Insurance", ["lic", "insurance", "premium", "policy"]],
    ["Salary", ["salary", "payroll", "stipend"]],
    ["Entertainment", ["pvr", "inox", "movie", "bookmyshow", "cinema", "game"]],
    ["Cash Withdrawal", ["atm", "cash withdrawal", "cwdr"]],
  ];
  for (const [cat, keys] of map) { if (keys.some(k => d.includes(k))) return cat; }
  return "Others";
};

const DocsPage = ({ onImportTransactions, onNotify }) => {
  const [files, setFiles] = useState([]);
  const [parsed, setParsed] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState("");
  const [txnSearch, setTxnSearch] = useState("");
  const [txnPage, setTxnPage] = useState(0);
  const fileRef = useRef(null);
  const PAGE_SIZE = 15;

  const extractPdfText = async (file) => {
    pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/5.7.284/pdf.worker.min.js";
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let text = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map(item => item.str).join(" ");
      text += strings + "\n";
    }
    return text.trim();
  };

  const handleFile = (file) => {
    if (!file) return;
    setError(""); setParsed(null); setParsing(true); setTxnPage(0); setTxnSearch("");
    const ext = file.name.split(".").pop().toLowerCase();
    setFiles(p => [...p, { name: file.name, size: (file.size / 1024).toFixed(1) + " KB", type: ext }]);

    if (ext === "csv") {
      Papa.parse(file, {
        header: true, skipEmptyLines: true,
        complete: (res) => {
          try {
            const rows = res.data;
            // Try to detect amount + description columns
            const keys = Object.keys(rows[0] || {});
            if (!keys.length) {
              setError("No usable data found in this CSV.");
              setParsing(false);
              return;
            }
            const amtKey = keys.find(k => /amount|amt|debit|credit|value|₹|rs/i.test(k)) || keys[keys.length - 1];
            const descKey = keys.find(k => /desc|narration|particular|merchant|detail|transaction|name/i.test(k)) || keys[0];
            const dateKey = keys.find(k => /date|time/i.test(k));
            const txns = rows.map((r, i) => {
              const rawAmt = (r[amtKey] || "0").toString().replace(/[^0-9.\-]/g, "");
              const amt = Math.abs(parseFloat(rawAmt) || 0);
              const desc = r[descKey] || `Transaction ${i + 1}`;
              const isCredit = /credit|cr|received|salary|deposit/i.test(JSON.stringify(r));
              return { id: i, desc, amount: amt, category: autoCategory(desc), type: isCredit ? "credit" : "debit", date: dateKey ? r[dateKey] : null };
            }).filter(t => t.amount > 0);
            if (!txns.length) {
              setError("No valid transactions found. Please upload a bank statement CSV.");
              setParsing(false);
              return;
            }
            analyze(txns, file.name);
          } catch (e) { setError("Couldn't parse this CSV. Make sure it has columns like Date, Description, Amount."); setParsing(false); }
        },
        error: () => { setError("Failed to read CSV file."); setParsing(false); }
      });
    } else if (ext === "pdf") {
      (async () => {
        try {
          const text = await extractPdfText(file);
          if (!text || text.length < 80) {
            setError("No readable text found in this PDF.");
            setParsing(false);
            return;
          }
          const response = await fetch("/api/statement", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text }),
          });
          const payload = await response.json();
          if (!response.ok || !payload.ok) {
            setError(payload.error || "Failed to analyze PDF.");
            setParsing(false);
            return;
          }
          const txns = (payload.result?.transactions || []).map((t, i) => ({
            id: i,
            desc: t.desc || `Transaction ${i + 1}`,
            amount: Math.abs(parseFloat(t.amount) || 0),
            category: t.category || autoCategory(t.desc || ""),
            type: t.type === "credit" ? "credit" : "debit",
            date: t.date || null,
          })).filter(t => t.amount > 0);
          if (!txns.length) {
            setError("No valid transactions found in this PDF.");
            setParsing(false);
            return;
          }
          analyze(txns, file.name);
        } catch (err) {
          setError("Failed to read PDF. Please try another file.");
          setParsing(false);
        }
      })();
    } else if (ext === "doc" || ext === "docx" || ext === "xlsx" || ext === "xls") {
      setError("This file type needs real parsing to extract data. Please upload a CSV or PDF statement.");
      setParsing(false);
    } else {
      setError("Unsupported file type. Please upload CSV, PDF, Word, or Excel.");
      setParsing(false);
    }
  };
  const analyze = (txns, fileName) => {
    if (!txns?.length) { setError("No valid transactions found."); setParsing(false); return; }
    const total = txns.filter(t => t.type === "debit").reduce((s, t) => s + t.amount, 0);
    const income = txns.filter(t => t.type === "credit").reduce((s, t) => s + t.amount, 0);
    const byCat = {};
    txns.forEach(t => { if (t.type === "debit") byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
    const catData = Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([name, value]) => ({ name, value }));
    setParsed({ txns, total, income, catData, fileName, count: txns.length });
    onImportTransactions?.(txns, fileName);
    if (txns.length) onNotify?.(`Imported ${txns.length} transactions from ${fileName}.`);
    setParsing(false);
  };

  // Derived analytics
  let trendData = null, topMerchants = [], savings = 0, savingsPct = 0;
  if (parsed) {
    savings = parsed.income - parsed.total;
    savingsPct = parsed.income > 0 ? Math.round((savings / parsed.income) * 100) : 0;
    const mTotals = {};
    parsed.txns.filter(t => t.type === "debit").forEach(t => {
      const key = (t.desc || "Unknown").split(/\s+/).slice(0, 3).join(" ").slice(0, 22);
      mTotals[key] = (mTotals[key] || 0) + t.amount;
    });
    topMerchants = Object.entries(mTotals).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([name, value]) => ({ name, value }));
    const dated = parsed.txns.filter(t => t.date && !isNaN(new Date(t.date)));
    if (dated.length >= 3) {
      const sorted = [...dated].sort((a, b) => new Date(a.date) - new Date(b.date));
      const spanDays = (new Date(sorted[sorted.length - 1].date) - new Date(sorted[0].date)) / 86400000;
      const getBucket = (d) => { const dt = new Date(d); return spanDays > 60 ? dt.toLocaleDateString("en-IN", { month: "short", year: "2-digit" }) : dt.toLocaleDateString("en-IN", { day: "numeric", month: "short" }); };
      const buckets = {};
      dated.forEach(t => { const k = getBucket(t.date); if (!buckets[k]) buckets[k] = { label: k, income: 0, expense: 0 }; if (t.type === "credit") buckets[k].income += t.amount; else buckets[k].expense += t.amount; });
      trendData = Object.values(buckets);
    }
  }
  const filteredTxns = parsed ? parsed.txns.filter(t => !txnSearch || (t.desc || "").toLowerCase().includes(txnSearch.toLowerCase()) || (t.category || "").toLowerCase().includes(txnSearch.toLowerCase())) : [];
  const totalTxnPages = Math.ceil(filteredTxns.length / PAGE_SIZE);
  const pageTxns = filteredTxns.slice(txnPage * PAGE_SIZE, (txnPage + 1) * PAGE_SIZE);

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, fontWeight: 600, color: "#1e293b", margin: "0 0 2px" }}>Statement Analysis</h2>
        <p style={{ fontSize: 13, color: "#94a3b8", margin: 0 }}>Upload a bank statement — AI extracts and visualises every transaction</p>
      </div>

      {!parsed ? (
        <Card style={{ marginBottom: 16, border: "2px dashed #cbd5e1", background: "#fafbfc", textAlign: "center", padding: 40, cursor: "pointer" }}
          onClick={() => fileRef.current?.click()}>
          <input ref={fileRef} type="file" accept=".csv,.pdf" style={{ display: "none" }} onChange={e => handleFile(e.target.files[0])} />
          <div style={{ width: 64, height: 64, borderRadius: 18, background: "linear-gradient(135deg, #eff6ff, #f0fdf4)", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
            <Upload size={30} color="#3b82f6" />
          </div>
          <div style={{ fontSize: 16, fontWeight: 600, color: "#1e293b", marginBottom: 6 }}>Upload your bank statement</div>
          <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 16 }}>CSV or PDF — AI extracts all transactions and builds a full analytics report</div>
          <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
            {[{ icon: FileSpreadsheet, label: "CSV", c: "#10b981" }, { icon: FileText, label: "PDF", c: "#ef4444" }].map(f => (
              <span key={f.label} style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, color: "#64748b", background: "#fff", padding: "5px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontWeight: 500 }}><f.icon size={14} color={f.c} /> {f.label}</span>
            ))}
          </div>
        </Card>
      ) : (
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 16px", background: "#f8fafc", borderRadius: 12, border: "1px solid #f1f5f9", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <FileText size={15} color="#3b82f6" />
            <span style={{ fontSize: 13, fontWeight: 600, color: "#1e293b" }}>{parsed.fileName}</span>
            <span style={{ fontSize: 12, color: "#94a3b8" }}>• {parsed.count} transactions</span>
            <Badge color="#10b981">Analyzed</Badge>
          </div>
          <button onClick={() => { setParsed(null); setFiles([]); setError(""); setTxnSearch(""); setTxnPage(0); }} style={{ fontSize: 12, color: "#3b82f6", background: "none", border: "1px solid #dbeafe", borderRadius: 8, padding: "5px 12px", cursor: "pointer", fontWeight: 500 }}>Upload another</button>
        </div>
      )}

      {error && <Card style={{ marginBottom: 16, background: "#fef2f2", border: "1px solid #fecaca" }}><div style={{ display: "flex", alignItems: "center", gap: 8, color: "#dc2626", fontSize: 13 }}><AlertTriangle size={16} /> {error}</div></Card>}
      {parsing && <Card style={{ marginBottom: 16, textAlign: "center", padding: 36 }}><Loader2 size={28} color="#3b82f6" style={{ animation: "spin 1s linear infinite", marginBottom: 10 }} /><div style={{ fontSize: 14, color: "#64748b" }}>AI is extracting and categorizing transactions...</div><style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style></Card>}

      {parsed && !parsing && (
        <>
          {/* 4 summary stat cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 16 }}>
            {[
              { label: "Transactions", value: parsed.count, icon: Receipt, color: "#3b82f6", sub: "extracted" },
              { label: "Total Expenses", value: fmt(parsed.total), icon: ArrowDownLeft, color: "#ef4444", sub: `${parsed.txns.filter(t => t.type === "debit").length} debits` },
              { label: "Total Income", value: fmt(parsed.income), icon: ArrowUpRight, color: "#10b981", sub: `${parsed.txns.filter(t => t.type === "credit").length} credits` },
              { label: "Net Savings", value: fmt(savings), icon: PiggyBank, color: savings >= 0 ? "#10b981" : "#f97316", sub: parsed.income > 0 ? `${savingsPct}% of income` : "no income in file" },
            ].map(s => (
              <Card key={s.label}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4, fontWeight: 500 }}>{s.label}</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: s.color, letterSpacing: -0.5 }}>{s.value}</div>
                    <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 3 }}>{s.sub}</div>
                  </div>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: s.color + "15", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}><s.icon size={17} color={s.color} /></div>
                </div>
              </Card>
            ))}
          </div>

          {/* Cash flow trend + category pie */}
          <div style={{ display: "grid", gridTemplateColumns: trendData ? "1.5fr 1fr" : "1fr 1fr", gap: 16, marginBottom: 16 }}>
            {trendData ? (
              <Card>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#1e293b", marginBottom: 4 }}>Cash Flow Over Time</div>
                <div style={{ display: "flex", gap: 16, marginBottom: 10 }}>
                  <span style={{ fontSize: 12, color: "#64748b", display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: "#10b981" }} /> Income</span>
                  <span style={{ fontSize: 12, color: "#64748b", display: "flex", alignItems: "center", gap: 4 }}><span style={{ width: 8, height: 8, borderRadius: 4, background: "#ef4444" }} /> Expenses</span>
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="gInc" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.15} /><stop offset="95%" stopColor="#10b981" stopOpacity={0} /></linearGradient>
                      <linearGradient id="gExp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} /><stop offset="95%" stopColor="#ef4444" stopOpacity={0} /></linearGradient>
                    </defs>
                    <CartesianGrid stroke="#f1f5f9" strokeDasharray="3 3" />
                    <XAxis dataKey="label" tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => Math.round(v / 1000) + "k"} />
                    <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, fontSize: 12 }} formatter={v => fmt(v)} />
                    <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} fill="url(#gInc)" />
                    <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} fill="url(#gExp)" />
                  </AreaChart>
                </ResponsiveContainer>
              </Card>
            ) : (
              <Card>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#1e293b", marginBottom: 12 }}>Spending by Category</div>
                <ResponsiveContainer width="100%" height={210}>
                  <BarChart data={parsed.catData.slice(0, 8)} layout="vertical">
                    <XAxis type="number" tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => Math.round(v / 1000) + "k"} />
                    <YAxis type="category" dataKey="name" width={110} tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, fontSize: 12 }} formatter={v => fmt(v)} />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={18}>{parsed.catData.slice(0, 8).map((e, i) => <Cell key={i} fill={CAT_COLORS[e.name] || "#94a3b8"} />)}</Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            )}

            <Card>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1e293b", marginBottom: 2 }}>Category Breakdown</div>
              <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 8 }}>Spending distribution</div>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={parsed.catData.slice(0, 7)} cx="50%" cy="50%" innerRadius={38} outerRadius={64} dataKey="value" stroke="none">
                    {parsed.catData.slice(0, 7).map((e, i) => <Cell key={i} fill={CAT_COLORS[e.name] || "#94a3b8"} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, fontSize: 12 }} formatter={v => fmt(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", flexDirection: "column", gap: 5, marginTop: 4 }}>
                {parsed.catData.slice(0, 5).map(d => (
                  <div key={d.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 11, color: "#64748b", display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 8, height: 8, borderRadius: 2, background: CAT_COLORS[d.name] || "#94a3b8", flexShrink: 0 }} />{d.name}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, color: "#1e293b" }}>{fmt(d.value)}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Top merchants + category bar */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            {topMerchants.length > 0 && (
              <Card>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#1e293b", marginBottom: 12 }}>Top Merchants by Spend</div>
                <ResponsiveContainer width="100%" height={210}>
                  <BarChart data={topMerchants} layout="vertical">
                    <XAxis type="number" tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => Math.round(v / 1000) + "k"} />
                    <YAxis type="category" dataKey="name" width={118} tick={{ fill: "#64748b", fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, fontSize: 12 }} formatter={v => fmt(v)} />
                    <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={18} />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            )}

            {trendData ? (
              <Card>
                <div style={{ fontSize: 14, fontWeight: 600, color: "#1e293b", marginBottom: 12 }}>Spending by Category</div>
                <ResponsiveContainer width="100%" height={210}>
                  <BarChart data={parsed.catData.slice(0, 7)}>
                    <CartesianGrid stroke="#f8fafc" strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 9 }} axisLine={false} tickLine={false} interval={0} angle={-20} textAnchor="end" height={44} />
                    <YAxis tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => Math.round(v / 1000) + "k"} />
                    <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, fontSize: 12 }} formatter={v => fmt(v)} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={22}>{parsed.catData.slice(0, 7).map((e, i) => <Cell key={i} fill={CAT_COLORS[e.name] || "#94a3b8"} />)}</Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            ) : (
              <Card style={{ background: "linear-gradient(135deg, #eff6ff, #f0fdf4)", border: "1px solid #dbeafe" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                  <Brain size={18} color="#3b82f6" style={{ marginTop: 2, flexShrink: 0 }} />
                  <div style={{ fontSize: 13, color: "#1e40af", lineHeight: 1.7 }}>
                    <strong>AI Insight</strong><br />
                    Top category: <strong>{parsed.catData[0]?.name}</strong> ({fmt(parsed.catData[0]?.value || 0)})<br />
                    {parsed.income > 0 ? `Income: ${fmt(parsed.income)} · Expenses: ${fmt(parsed.total)} · ` : ""}
                    {savings >= 0 ? `Savings: ${fmt(savings)} (${savingsPct}%)` : `Overspent by ${fmt(Math.abs(savings))}`}<br />
                    {parsed.catData.length > 2 ? `Top areas: ${parsed.catData.slice(0, 3).map(d => d.name).join(", ")}` : ""}
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* AI insight (when trend data available) */}
          {trendData && (
            <Card style={{ marginBottom: 16, background: "linear-gradient(135deg, #eff6ff, #f0fdf4)", border: "1px solid #dbeafe" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                <Brain size={18} color="#3b82f6" style={{ marginTop: 2, flexShrink: 0 }} />
                <div style={{ fontSize: 13, color: "#1e40af", lineHeight: 1.7 }}>
                  <strong>AI Insight — {parsed.fileName}</strong><br />
                  Top spend category: <strong>{parsed.catData[0]?.name}</strong> at {fmt(parsed.catData[0]?.value || 0)}.{" "}
                  {parsed.income > parsed.total ? `Income exceeds expenses by ${fmt(savings)} (${savingsPct}% savings rate) — healthy position.` : `Expenses exceed income by ${fmt(Math.abs(savings))} — review your top categories.`}{" "}
                  {topMerchants[0] ? `Highest-spend merchant: ${topMerchants[0].name} (${fmt(topMerchants[0].value)}).` : ""}
                </div>
              </div>
            </Card>
          )}

          {/* Full transaction table */}
          <Card>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#1e293b" }}>All Transactions <span style={{ fontSize: 12, color: "#94a3b8", fontWeight: 400 }}>({filteredTxns.length})</span></div>
              <div style={{ position: "relative" }}>
                <Search size={13} color="#94a3b8" style={{ position: "absolute", left: 10, top: 9 }} />
                <input value={txnSearch} onChange={e => { setTxnSearch(e.target.value); setTxnPage(0); }} placeholder="Filter by merchant or category..." style={{ padding: "7px 10px 7px 28px", borderRadius: 10, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#1e293b", fontSize: 12, width: 220, outline: "none" }} />
              </div>
            </div>
            {pageTxns.map((t, i) => (
              <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "9px 0", borderBottom: i < pageTxns.length - 1 ? "1px solid #f8fafc" : "none" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: (CAT_COLORS[t.category] || "#94a3b8") + "12", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>{CAT_ICONS[t.category] || "📋"}</div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "#1e293b", maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.desc}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                      {t.date && <span style={{ fontSize: 11, color: "#94a3b8" }}>{fmtDate(t.date)}</span>}
                      <Badge color={CAT_COLORS[t.category] || "#94a3b8"}>{t.category}</Badge>
                    </div>
                  </div>
                </div>
                <span style={{ fontSize: 14, fontWeight: 600, color: t.type === "credit" ? "#10b981" : "#1e293b", flexShrink: 0 }}>{t.type === "credit" ? "+" : "-"}{fmt(t.amount)}</span>
              </div>
            ))}
            {totalTxnPages > 1 && (
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, marginTop: 14, paddingTop: 12, borderTop: "1px solid #f1f5f9" }}>
                <button onClick={() => setTxnPage(p => Math.max(0, p - 1))} disabled={txnPage === 0} style={{ padding: "5px 14px", borderRadius: 8, border: "1px solid #e2e8f0", background: "#fff", color: txnPage === 0 ? "#cbd5e1" : "#1e293b", fontSize: 12, cursor: txnPage === 0 ? "not-allowed" : "pointer" }}>← Prev</button>
                <span style={{ fontSize: 12, color: "#64748b" }}>Page {txnPage + 1} of {totalTxnPages}</span>
                <button onClick={() => setTxnPage(p => Math.min(totalTxnPages - 1, p + 1))} disabled={txnPage >= totalTxnPages - 1} style={{ padding: "5px 14px", borderRadius: 8, border: "1px solid #e2e8f0", background: "#fff", color: txnPage >= totalTxnPages - 1 ? "#cbd5e1" : "#1e293b", fontSize: 12, cursor: txnPage >= totalTxnPages - 1 ? "not-allowed" : "pointer" }}>Next →</button>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════
   NAV + MAIN APP
   ═══════════════════════════════════════ */
const NAV = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "transactions", label: "Transactions", icon: Receipt },
  { id: "documents", label: "Documents", icon: Folder },
  { id: "chat", label: "AI Chat", icon: Bot },
  { id: "settings", label: "Settings", icon: Settings },
];

const SettingsPage = ({ user, settings, onUpdate, onLogout, onNotify }) => {
  const current = settings || DEFAULT_SETTINGS;
  const update = (patch, message) => {
    onUpdate?.({ ...current, ...patch });
    if (message) onNotify?.(message);
  };

  const row = { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: "1px solid #f1f5f9" };
  const label = { fontSize: 13, fontWeight: 600, color: "#1e293b" };
  const desc = { fontSize: 12, color: "#94a3b8" };
  const toggle = (on) => ({ width: 42, height: 24, borderRadius: 999, background: on ? "#3b82f6" : "#e2e8f0", display: "flex", alignItems: "center", padding: 2, cursor: "pointer", justifyContent: on ? "flex-end" : "flex-start", transition: "all 0.2s" });
  const knob = { width: 20, height: 20, borderRadius: 999, background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" };

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#1e293b" }}>Profile</div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>Manage your account details</div>
          </div>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700, color: "#3b82f6" }}>{(user?.name || "A")[0]}</div>
        </div>
        <div style={{ marginTop: 14 }}>
          <div style={row}>
            <div>
              <div style={label}>Name</div>
              <div style={desc}>{user?.name || "Ayush Jaiswal"}</div>
            </div>
            <button type="button" style={{ fontSize: 12, color: "#3b82f6", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>Edit</button>
          </div>
          <div style={row}>
            <div>
              <div style={label}>Email</div>
              <div style={desc}>{user?.email || "ayush@dtu.ac.in"}</div>
            </div>
            <button type="button" style={{ fontSize: 12, color: "#3b82f6", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>Update</button>
          </div>
          <div style={{ ...row, borderBottom: "none" }}>
            <div>
              <div style={label}>Account status</div>
              <div style={desc}>Verified • RBI AA connected</div>
            </div>
            <Badge color="#10b981">Active</Badge>
          </div>
        </div>
      </Card>

      <Card>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>Preferences</div>
        <div style={row}>
          <div>
            <div style={label}>Email alerts</div>
            <div style={desc}>Monthly summary and anomaly alerts</div>
          </div>
          <div onClick={() => update({ emailAlerts: !current.emailAlerts }, "Email alert preferences updated.")} style={toggle(current.emailAlerts)}><div style={knob} /></div>
        </div>
        <div style={row}>
          <div>
            <div style={label}>Push notifications</div>
            <div style={desc}>Instant UPI or card updates</div>
          </div>
          <div onClick={() => update({ pushAlerts: !current.pushAlerts }, "Push notification preferences updated.")} style={toggle(current.pushAlerts)}><div style={knob} /></div>
        </div>
        <div style={row}>
          <div>
            <div style={label}>Auto-categorize</div>
            <div style={desc}>AI tags incoming transactions</div>
          </div>
          <div onClick={() => update({ autoCategorize: !current.autoCategorize }, "Auto-categorize preference updated.")} style={toggle(current.autoCategorize)}><div style={knob} /></div>
        </div>
        <div style={{ ...row, borderBottom: "none" }}>
          <div>
            <div style={label}>Theme</div>
            <div style={desc}>Use dark mode</div>
          </div>
          <div onClick={() => update({ darkMode: !current.darkMode }, current.darkMode ? "Light mode enabled." : "Dark mode enabled.")} style={toggle(current.darkMode)}><div style={knob} /></div>
        </div>
      </Card>

      <Card>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>Security & Billing</div>
        <div style={row}>
          <div>
            <div style={label}>Primary currency</div>
            <div style={desc}>Used for reports and budgets</div>
          </div>
          <select value={current.currency} onChange={e => update({ currency: e.target.value }, "Currency preference updated.")} style={{ padding: "6px 10px", borderRadius: 8, border: "1px solid #e2e8f0", background: "#fff", fontSize: 12, color: "#1e293b" }}>
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
          </select>
        </div>
        <div style={row}>
          <div>
            <div style={label}>Connected banks</div>
            <div style={desc}>2 banks linked • last sync today</div>
          </div>
          <button type="button" style={{ fontSize: 12, color: "#3b82f6", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>Manage</button>
        </div>
        <div style={{ ...row, borderBottom: "none" }}>
          <div>
            <div style={label}>Security</div>
            <div style={desc}>Change password or enable 2FA</div>
          </div>
          <button type="button" style={{ fontSize: 12, color: "#3b82f6", background: "none", border: "none", cursor: "pointer", fontWeight: 600 }}>Review</button>
        </div>
      </Card>

      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#1e293b" }}>Session</div>
            <div style={{ fontSize: 12, color: "#94a3b8" }}>Log out of this device</div>
          </div>
          <button type="button" onClick={onLogout} style={{ padding: "8px 14px", borderRadius: 10, border: "none", background: "#fee2e2", color: "#b91c1c", fontSize: 12, cursor: "pointer", fontWeight: 700 }}>Log out</button>
        </div>
      </Card>
    </div>
  );
};

export default function App() {
  const [auth, setAuth] = useState("login");
  const [user, setUser] = useState(null);
  const [data, setData] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [chatMsgs, setChatMsgs] = useState([]);
  const [toast, setToast] = useState(null);
  const [dbUserId, setDbUserId] = useState(null);
  const [dbHydrated, setDbHydrated] = useState(false);
  const [dbStatus, setDbStatus] = useState("idle");
  const [showNotif, setShowNotif] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const notifRef = useRef(null);
  const userMenuRef = useRef(null);
  const toastTimer = useRef(null);
  const dbSyncTimer = useRef(null);

  useEffect(() => { (async () => { try { const r = getStored(); if (r?.value) { const d = JSON.parse(r.value); if (d.user) setUser(d.user); if (d.data) setData(d.data); if (d.settings) setSettings({ ...DEFAULT_SETTINGS, ...d.settings }); if (d.chat) setChatMsgs(d.chat); if (d.dbUserId) setDbUserId(d.dbUserId); if (d.user && d.data) setAuth("app"); } } catch {} })(); }, []);
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotif(false);
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setShowUserMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  useEffect(() => {
    if (auth === "app" && user && data) setStored({ user, data, settings, chat: chatMsgs, dbUserId });
  }, [auth, user, data, settings, chatMsgs, dbUserId]);

  const showToast = (message) => {
    if (!message) return;
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  };

  const connectDbUser = async (profile) => {
    if (!profile?.email) return null;
    try {
      setDbStatus("connecting");
      const dbProfile = await ensureProfile(profile);
      setDbUserId(dbProfile?.id || null);
      setDbStatus("connected");
      return dbProfile;
    } catch (err) {
      console.error("Supabase connect error", err);
      setDbStatus("error");
      return null;
    }
  };

  const onLogin = async (u) => { setUser(u); await connectDbUser(u); setAuth("onboarding"); };
  const onBoard = async (d) => {
    setData(d);
    setAuth("app");
    showToast("Dashboard ready. Welcome to Finesse!");
    if (dbUserId) {
      try {
        await saveUserSettings(dbUserId, settings);
        await replaceUserTransactions(dbUserId, d?.txns || []);
      } catch (err) {
        console.error("Supabase sync error", err);
      }
    }
  };
  const logout = async () => { setAuth("login"); setUser(null); setData(null); setChatMsgs([]); setSettings(DEFAULT_SETTINGS); try { clearStored(); } catch {} };

  useEffect(() => {
    if (auth !== "app" || !user || dbHydrated) return;
    (async () => {
      const dbProfile = dbUserId ? { id: dbUserId } : await connectDbUser(user);
      if (!dbProfile) return;
      const state = await loadUserState(user.email);
      if (state?.settings) setSettings({ ...DEFAULT_SETTINGS, ...{
        emailAlerts: state.settings.email_alerts,
        pushAlerts: state.settings.push_alerts,
        darkMode: state.settings.dark_mode,
        autoCategorize: state.settings.auto_categorize,
        currency: state.settings.currency || "INR",
      }});
      if (state?.txns?.length) setData(prev => ({ ...prev, txns: state.txns }));
      if (state?.user?.id) setDbUserId(state.user.id);
      setDbHydrated(true);
    })();
  }, [auth, user, dbHydrated, dbUserId]);

  useEffect(() => {
    if (auth !== "app" || !dbUserId || !data) return;
    if (dbSyncTimer.current) clearTimeout(dbSyncTimer.current);
    dbSyncTimer.current = setTimeout(async () => {
      try {
        await saveUserSettings(dbUserId, settings);
        await replaceUserTransactions(dbUserId, data?.txns || []);
      } catch (err) {
        console.error("Supabase sync error", err);
      }
    }, 1400);
  }, [auth, dbUserId, data, settings]);

  const addTxn = (txn) => {
    setData(prev => {
      if (!prev) return prev;
      return { ...prev, txns: [txn, ...(prev.txns || [])] };
    });
    if (dbUserId) appendTransaction(dbUserId, txn).catch(err => console.error("Supabase insert error", err));
  };

  const handleQuickTransfer = ({ to, amount, note }) => {
    const bankId = data?.banks?.[0]?.id || "b0";
    addTxn({ id: `qt-${Date.now()}`, merchant: `Transfer to ${to}`, category: "Transfer", amount, type: "debit", date: new Date().toISOString(), upiId: `${to.toLowerCase()}@upi`, paymentMode: "UPI", accountId: bankId, anomalyScore: 0, aiConfidence: 98, isRecurring: false, note });
    showToast(`Sent ${fmt(amount)} to ${to}.`);
  };

  const handleQuickAction = (action) => {
    if (action === "Deposit") {
      const amount = 10000;
      const bankId = data?.banks?.[0]?.id || "b0";
      addTxn({ id: `dep-${Date.now()}`, merchant: "Manual deposit", category: "Salary", amount, type: "credit", date: new Date().toISOString(), paymentMode: "NEFT", accountId: bankId, anomalyScore: 0, aiConfidence: 96, isRecurring: false });
      showToast(`Added a ${fmt(amount)} deposit.`);
      return;
    }
    if (action === "Send") { setPage("dashboard"); showToast("Use Quick transfer to send money."); return; }
    if (action === "Request") { showToast("Payment request sent."); return; }
    if (action === "Transfer") { showToast("Transfer scheduled."); return; }
  };

  const handleImportTransactions = (txns, fileName) => {
    if (!txns?.length) return;
    const bankId = data?.banks?.[0]?.id || "b0";
    const mapped = txns.map((t, i) => ({
      id: `doc-${Date.now()}-${i}`,
      merchant: t.desc || "Statement entry",
      category: t.category || "Others",
      amount: t.amount || 0,
      type: t.type || "debit",
      date: t.date ? new Date(t.date).toISOString() : new Date().toISOString(),
      paymentMode: "Statement",
      upiId: null,
      accountId: bankId,
      anomalyScore: Math.round(Math.random() * 25),
      aiConfidence: 90,
      isRecurring: false,
      source: fileName,
    }));
    setData(prev => ({ ...prev, txns: [...mapped, ...(prev?.txns || [])] }));
  };

  if (auth === "login") return <LoginScreen onLogin={onLogin} />;
  if (auth === "onboarding") return <Onboarding user={user} onComplete={onBoard} />;

  const { banks = [], txns = [] } = data || {};

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: settings.darkMode ? "#0f172a" : "#f8fafc", fontFamily: "'DM Sans', sans-serif" }}>
      
      {toast && (
        <div style={{ position: "fixed", top: 20, right: 24, background: "#0f172a", color: "#fff", padding: "10px 14px", borderRadius: 10, fontSize: 12, boxShadow: "0 10px 20px rgba(0,0,0,0.2)", zIndex: 50 }}>{toast}</div>
      )}

      {/* Sidebar */}
      <div style={{ width: 68, background: "#fff", borderRight: "1px solid #f1f5f9", display: "flex", flexDirection: "column", alignItems: "center", padding: "16px 0", flexShrink: 0 }}>
        <div style={{ marginBottom: 24, display: "flex", alignItems: "center", justifyContent: "center" }}><Logo size={34} color="#3b82f6" /></div>
        {NAV.map(n => { const Icon = n.icon; const active = page === n.id; return (
          <button key={n.id} onClick={() => setPage(n.id)} title={n.label} style={{ width: 44, height: 44, borderRadius: 12, border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 6, background: active ? "linear-gradient(135deg, #eff6ff, #f0fdf4)" : "transparent", color: active ? "#3b82f6" : "#94a3b8", transition: "all 0.15s" }}><Icon size={20} /></button>
        ); })}
        <div style={{ flex: 1 }} />
        <div style={{ width: 36, height: 36, borderRadius: 10, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 600, color: "#3b82f6", marginBottom: 6, cursor: "pointer" }}>{(user?.name || "A")[0]}</div>
        <button onClick={logout} title="Log out" style={{ width: 36, height: 36, borderRadius: 10, border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><LogOut size={16} color="#ef4444" /></button>
      </div>

      {/* Top bar + content */}
      <div style={{ flex: 1, overflow: "auto" }}>
        <div style={{ padding: "12px 24px", background: "#fff", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ position: "relative" }}><Search size={16} color="#94a3b8" style={{ position: "absolute", left: 12, top: 10 }} /><input placeholder="Search items to..." style={{ padding: "9px 9px 9px 38px", borderRadius: 12, border: "1px solid #e2e8f0", background: "#f8fafc", color: "#1e293b", fontSize: 13, width: 240, outline: "none" }} /></div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 13, color: "#64748b" }}>Mon. Money</span>
            <div ref={notifRef} style={{ position: "relative" }}>
              <button type="button" onClick={() => { setShowNotif(v => !v); setShowUserMenu(false); }} style={{ background: "none", border: "none", cursor: "pointer", position: "relative" }}><Bell size={20} color="#94a3b8" /><span style={{ position: "absolute", top: 0, right: 0, width: 7, height: 7, background: "#ef4444", borderRadius: 4, border: "2px solid #fff" }} /></button>
              {showNotif && (
                <div style={{ position: "absolute", right: -4, top: 36, width: 260, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, boxShadow: "0 10px 30px rgba(0,0,0,0.08)", padding: 10, zIndex: 10 }}>
                  {["AI detected a large transfer", "Your budget hit 82%", "New bank statement uploaded"].map((n, i) => (
                    <div key={i} style={{ padding: "8px 10px", borderRadius: 10, fontSize: 12, color: "#475569", background: i === 0 ? "#eff6ff" : "transparent" }}>{n}</div>
                  ))}
                </div>
              )}
            </div>
            <div ref={userMenuRef} style={{ position: "relative" }}>
              <button type="button" onClick={() => { setShowUserMenu(v => !v); setShowNotif(false); }} style={{ width: 34, height: 34, borderRadius: 10, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 600, color: "#3b82f6", border: "none", cursor: "pointer" }}>{(user?.name || "A")[0]}</button>
              {showUserMenu && (
                <div style={{ position: "absolute", right: 0, top: 38, width: 180, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, boxShadow: "0 10px 30px rgba(0,0,0,0.08)", padding: 8, zIndex: 10 }}>
                  <div style={{ padding: "8px 10px", fontSize: 12, color: "#64748b" }}>{user?.email || "user@finesse.ai"}</div>
                  <button type="button" onClick={logout} style={{ width: "100%", padding: "8px 10px", borderRadius: 10, border: "none", background: "#fee2e2", color: "#b91c1c", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>Log out</button>
                </div>
              )}
            </div>
          </div>
        </div>
        <div style={{ padding: 24 }}>
          {page === "dashboard" && <DashboardPage txns={txns} banks={banks} user={user} onNavigate={setPage} onQuickTransfer={handleQuickTransfer} onQuickAction={handleQuickAction} onNotify={showToast} />}
          {page === "transactions" && <TxnPage txns={txns} />}
          {page === "documents" && <DocsPage onImportTransactions={handleImportTransactions} onNotify={showToast} />}
          {page === "chat" && <ChatPage txns={txns} initialMsgs={chatMsgs} onUpdate={setChatMsgs} />}
          {page === "settings" && <SettingsPage user={user} settings={settings} onUpdate={setSettings} onNotify={showToast} onLogout={logout} />}
        </div>
      </div>
    </div>
  );
}
