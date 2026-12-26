const { useState, useEffect, useRef } = React;

const BASE_URL =
  window.location.origin && window.location.origin.startsWith("http")
    ? window.location.origin
    : "http://localhost:8080";
const API = {
  login: `${BASE_URL}/api/auth/login`,
  plans: `${BASE_URL}/api/plans`,
  trainers: `${BASE_URL}/api/trainers`,
  members: `${BASE_URL}/api/members`,
  payments: `${BASE_URL}/api/payments`,
  diet: `${BASE_URL}/api/diet/generate`
};

// Web Audio API Kinetic Sound Synthesizer
let audioCtx = null;
function playSfx(enabled, type = "tick") {
  if (!enabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === "thud") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(135, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 0.16);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
      osc.start(now);
      osc.stop(now + 0.18);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.start(now);
      osc.stop(now + 0.32);
    }
  } catch (e) {}
}

// 3D Tilt Wrapper Component
function TiltCard({ children, className = "", cursor = "INSPECT" }) {
  const cardRef = useRef(null);

  const handleMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -5.5;
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 5.5;
    el.style.setProperty("--mouse-x", `${x}px`);
    el.style.setProperty("--mouse-y", `${y}px`);
    el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)";
  };

  return (
    <div
      ref={cardRef}
      data-cursor={cursor}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`tilt-card ${className}`}
    >
      {children}
    </div>
  );
}

const CLASSES_DATA = [
  { title: "Barbell Club: Squat & Pull", category: "strength", badge: "Power & Hypertrophy", time: "06:30 AM – 07:45 AM", days: "Mon • Wed • Fri", coach: "Marcus Vane", spots: "4 spots left", zone: "Zone 01 // Iron Floor" },
  { title: "HYROX Engine Simulation", category: "conditioning", badge: "HYROX & Conditioning", time: "08:00 AM – 09:00 AM", days: "Tue • Thu • Sat", coach: "Elena Rostova", spots: "6 spots left", zone: "Zone 03 // Turf Arena" },
  { title: "Muay Thai & Heavy Bag", category: "combat", badge: "Combat & Striking", time: "05:30 PM – 06:30 PM", days: "Mon • Wed • Fri", coach: "Kai Takahashi", spots: "3 spots left", zone: "Zone 03 // Combat Corner" },
  { title: "Upper Body Hypertrophy", category: "strength", badge: "Power & Hypertrophy", time: "06:00 PM – 07:15 PM", days: "Tue • Thu", coach: "Devon Brooks", spots: "5 spots left", zone: "Zone 02 // Dumbbell Vault" },
  { title: "Metcon Sled & Erg Burn", category: "conditioning", badge: "HYROX & Conditioning", time: "12:00 PM – 01:00 PM", days: "Mon – Fri", coach: "Elena Rostova", spots: "8 spots left", zone: "Zone 03 // Turf Arena" },
  { title: "Saturday Strongman Gauntlet", category: "strength", badge: "Power & Hypertrophy", time: "10:00 AM – 11:30 AM", days: "Saturday", coach: "Marcus Vane", spots: "2 spots left", zone: "Zone 01 & 03" }
];

const COACHES_DATA = [
  { name: 'Marcus "Titan" Vane', role: "Head of Strength", creds: "CSCS • National Powerlifting Medalist", bio: "Specializes in raw squat/bench/deadlift peaking, barbell biomechanics, and progressive overload programming.", img: "https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=800&q=80" },
  { name: "Elena Rostova", role: "HYROX & Conditioning", creds: "M.S. Exercise Science • HYROX Elite", bio: "Architect of our metabolic turf programming, VO2 max conditioning, and hybrid endurance athletics.", img: "https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=800&q=80" },
  { name: "Devon Brooks", role: "Hypertrophy & Physique", creds: "IFBB Pro • Sports Nutritionist", bio: "Master of body recomposition, contest prep, precision macro periodization, and hypertrophy execution.", img: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=800&q=80" },
  { name: "Kai Takahashi", role: "Combat & Mobility", creds: "Pro Muay Thai • FRC Mobility Specialist", bio: "Blends explosive striking drills, rotational core power, and bulletproofing joint mobility for longevity.", img: "https://images.unsplash.com/photo-1549476464-37392f717541?auto=format&fit=crop&w=800&q=80" }
];

function addMonthsStr(dateStr, months) {
  const d = dateStr ? new Date(dateStr) : new Date();
  d.setMonth(d.getMonth() + Number(months || 1));
  return d.toISOString().slice(0, 10);
}

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function App() {
  // Navigation & Global State
  const [isAdminAuth, setIsAdminAuth] = useState(() => sessionStorage.getItem("bk_admin_logged_in") === "true");
  const [viewMode, setViewMode] = useState(() => (window.location.hash === "#admin" && sessionStorage.getItem("bk_admin_logged_in") === "true") ? "admin" : "public");
  const [sfxOn, setSfxOn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Custom Cursor State
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
  const [cursorLabel, setCursorLabel] = useState("");
  const [cursorHover, setCursorHover] = useState(false);

  // Preloader
  const [preloaderPct, setPreloaderPct] = useState(0);
  const [preloaderDone, setPreloaderDone] = useState(false);

  // Scroll Telemetry HUD
  const [scrollPct, setScrollPct] = useState(0);
  const [activeSector, setActiveSector] = useState("01 // APEX");

  // Backend Live Data
  const [plans, setPlans] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [members, setMembers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [apiOnline, setApiOnline] = useState(false);

  // Public Interactive States
  const [scheduleFilter, setScheduleFilter] = useState("all");
  const [billingPeriod, setBillingPeriod] = useState("monthly");
  const [facilityModal, setFacilityModal] = useState(null);

  // Bio-Lab State
  const [bioGender, setBioGender] = useState("male");
  const [bioActivity, setBioActivity] = useState(1.55);
  const [bioAge, setBioAge] = useState(26);
  const [bioWeight, setBioWeight] = useState(78);
  const [bioHeight, setBioHeight] = useState(178);
  const [bioGoal, setBioGoal] = useState("bulk");
  const [dietPref, setDietPref] = useState("Vegetarian");
  const [aiDietPlan, setAiDietPlan] = useState(null);
  const [loadingDiet, setLoadingDiet] = useState(false);

  // Holographic Keycard Modal (Public Enrollment -> Saves directly to MySQL!)
  const [keycardModal, setKeycardModal] = useState(null);
  const [cardHolder, setCardHolder] = useState("");
  const [cardPhone, setCardPhone] = useState("");
  const [cardGender, setCardGender] = useState("Male");
  const [cardAge, setCardAge] = useState(25);
  const [cardSerial, setCardSerial] = useState("#BK-9402-APEX");
  const [keycardSuccess, setKeycardSuccess] = useState(null);
  const [submittingKeycard, setSubmittingKeycard] = useState(false);

  // Admin Dashboard States
  const [adminTab, setAdminTab] = useState("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [receiptPayment, setReceiptPayment] = useState(null);
  const [toast, setToast] = useState(null);

  // Admin Forms
  const [memberForm, setMemberForm] = useState({ id: null, name: "", phone: "", gender: "Male", age: 24, height: 175, weight: 75, planName: "", planDuration: 1, trainerId: "", startDate: todayStr() });
  const [trainerForm, setTrainerForm] = useState({ id: null, name: "", phone: "", speciality: "" });
  const [planForm, setPlanForm] = useState({ name: "", duration: 1, price: 1500 });
  const [paymentForm, setPaymentForm] = useState({ memberId: "", amount: "", mode: "UPI", paidOn: todayStr() });

  const showToast = (msg, type = "ok") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Custom Cursor Controller
  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const syncBodyClass = () => {
      if (finePointer.matches) {
        document.body.classList.add("custom-cursor-active");
      } else {
        document.body.classList.remove("custom-cursor-active");
      }
    };
    syncBodyClass();
    finePointer.addEventListener("change", syncBodyClass);

    const onMouseMove = (e) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
      const interactive = e.target.closest("[data-cursor], a, button, select, input, label");
      if (interactive) {
        setCursorHover(true);
        setCursorLabel(interactive.getAttribute("data-cursor") || "");
        document.body.classList.add("cursor-hover");
      } else {
        setCursorHover(false);
        setCursorLabel("");
        document.body.classList.remove("cursor-hover");
      }
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    return () => {
      finePointer.removeEventListener("change", syncBodyClass);
      window.removeEventListener("mousemove", onMouseMove);
      document.body.classList.remove("custom-cursor-active");
      document.body.classList.remove("cursor-hover");
    };
  }, []);

  // Preloader timer
  useEffect(() => {
    let p = 0;
    const iv = setInterval(() => {
      p += Math.floor(Math.random() * 22) + 15;
      if (p >= 100) {
        p = 100;
        setPreloaderPct(100);
        clearInterval(iv);
        setTimeout(() => setPreloaderDone(true), 250);
      } else {
        setPreloaderPct(p);
      }
    }, 75);
    return () => clearInterval(iv);
  }, []);

  // Scroll HUD listener
  useEffect(() => {
    const onScroll = () => {
      const st = window.scrollY;
      const dh = document.documentElement.scrollHeight - window.innerHeight;
      const pct = dh > 0 ? Math.min(100, Math.max(0, Math.round((st / dh) * 100))) : 0;
      setScrollPct(pct);

      const secs = document.querySelectorAll(".sector-section");
      secs.forEach((s) => {
        const r = s.getBoundingClientRect();
        if (r.top <= window.innerHeight * 0.45 && r.bottom >= window.innerHeight * 0.25) {
          if (s.dataset.sector) setActiveSector(s.dataset.sector);
        }
      });
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Load All Data from Node.js + Express + MySQL Backend
  const fetchAllData = async () => {
    try {
      const [pRes, tRes, mRes, payRes] = await Promise.all([
        fetch(API.plans),
        fetch(API.trainers),
        fetch(API.members),
        fetch(API.payments)
      ]);
      if (pRes.ok && tRes.ok && mRes.ok && payRes.ok) {
        const [pData, tData, mData, payData] = await Promise.all([pRes.json(), tRes.json(), mRes.json(), payRes.json()]);
        setPlans(pData);
        setTrainers(tData);
        setMembers(mData);
        setPayments(payData);
        setApiOnline(true);
      }
    } catch (err) {
      setApiOnline(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Bio-Lab Real-Time Calculation
  const calcBio = () => {
    const bmr = 10 * bioWeight + 6.25 * bioHeight - 5 * bioAge + (bioGender === "male" ? 5 : -161);
    let tdee = Math.round(bmr * bioActivity);
    if (bioGoal === "cut") tdee -= 450;
    if (bioGoal === "bulk") tdee += 350;

    const protein = Math.round(bioWeight * 2.2);
    const fats = Math.round((tdee * 0.25) / 9);
    const carbs = Math.max(50, Math.round((tdee - protein * 4 - fats * 9) / 4));
    const bmi = (bioWeight / Math.pow(bioHeight / 100, 2)).toFixed(1);
    let bmiCat = "Optimal Athletic";
    if (bmi < 18.5) bmiCat = "Lean / Lightweight";
    else if (bmi >= 25 && bmi < 30) bmiCat = "Athletic / Muscular";
    else if (bmi >= 30) bmiCat = "Heavyweight Class";

    const totalCal = protein * 4 + carbs * 4 + fats * 9;
    const pPct = Math.round(((protein * 4) / totalCal) * 100);
    const cPct = Math.round(((carbs * 4) / totalCal) * 100);
    const fPct = Math.max(5, 100 - pPct - cPct);
    return { tdee, protein, carbs, fats, bmi, bmiCat, pPct, cPct, fPct };
  };

  const bio = calcBio();
  const circ = 402;
  const pLen = (bio.pPct / 100) * circ;
  const cLen = (bio.cPct / 100) * circ;
  const fLen = (bio.fPct / 100) * circ;

  const generateAiDiet = async () => {
    playSfx(sfxOn, "thud");
    setLoadingDiet(true);
    try {
      const prompt = `Diet preference: ${dietPref}. Daily target: ${bio.tdee} kcal. Goal: ${bioGoal}.`;
      const res = await fetch(API.diet, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });
      if (res.ok) {
        setAiDietPlan(await res.json());
        playSfx(sfxOn, "chime");
      }
    } catch (e) {
      showToast("Connect Backend server.js to generate AI meal plans.", "err");
    } finally {
      setLoadingDiet(false);
    }
  };

  // Open Keycard Minting Modal (Public -> Saves Member + Payment in MySQL)
  const openKeycard = (title, badge, planName = "Apex Beast", duration = 1, price = 2499) => {
    playSfx(sfxOn, "chime");
    setKeycardModal({ title, badge, planName, duration, price });
    setCardHolder("");
    setCardPhone("");
    setKeycardSuccess(null);
    setCardSerial(`#BK-${Math.floor(1000 + Math.random() * 9000)}-APEX`);
  };

  const handleMintKeycard = async (e) => {
    e.preventDefault();
    if (!keycardModal) return;
    setSubmittingKeycard(true);
    const start = todayStr();
    const end = addMonthsStr(start, keycardModal.duration);

    try {
      const mRes = await fetch(API.members, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cardHolder.trim(),
          phone: cardPhone.trim(),
          gender: cardGender,
          age: Number(cardAge),
          height: 175,
          weight: 75,
          planName: keycardModal.planName,
          planDuration: Number(keycardModal.duration),
          trainerId: trainers[0]?.id || null,
          startDate: start,
          endDate: end
        })
      });
      if (mRes.ok) {
        const createdMember = await mRes.json();
        if (keycardModal.price > 0) {
          await fetch(API.payments, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              memberId: createdMember.id,
              memberName: createdMember.name,
              planName: keycardModal.planName,
              amount: Number(keycardModal.price),
              mode: "UPI / Online",
              paidOn: start
            })
          });
        }
        await fetchAllData();
      }
      playSfx(sfxOn, "chime");
      setKeycardSuccess({
        name: cardHolder.trim(),
        serial: cardSerial,
        plan: keycardModal.title,
        synced: apiOnline
      });
    } catch (err) {
      setKeycardSuccess({
        name: cardHolder.trim(),
        serial: cardSerial,
        plan: keycardModal.title,
        synced: false
      });
    } finally {
      setSubmittingKeycard(false);
    }
  };

  // ==================== ADMIN CRUD HANDLERS ====================
  const handleSaveMember = async (e) => {
    e.preventDefault();
    const selectedPlan = plans.find((p) => p.name === memberForm.planName);
    const dur = selectedPlan ? selectedPlan.duration : Number(memberForm.planDuration || 1);
    const payload = {
      ...memberForm,
      age: Number(memberForm.age),
      height: Number(memberForm.height),
      weight: Number(memberForm.weight),
      planDuration: dur,
      trainerId: memberForm.trainerId ? Number(memberForm.trainerId) : null,
      endDate: addMonthsStr(memberForm.startDate, dur)
    };
    const url = memberForm.id ? `${API.members}/${memberForm.id}` : API.members;
    const method = memberForm.id ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (res.ok) {
      playSfx(sfxOn, "chime");
      showToast(memberForm.id ? "Athlete telemetry updated in MySQL." : "New athlete registered in MySQL.");
      setMemberForm({ id: null, name: "", phone: "", gender: "Male", age: 24, height: 175, weight: 75, planName: "", planDuration: 1, trainerId: "", startDate: todayStr() });
      fetchAllData();
    }
  };

  const handleDeleteMember = async (id) => {
    const res = await fetch(`${API.members}/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const msg = await res.text();
      return showToast(msg || "Cannot delete athlete with payment history.", "err");
    }
    playSfx(sfxOn, "thud");
    showToast("Athlete removed from roster.");
    fetchAllData();
  };

  const handleSaveTrainer = async (e) => {
    e.preventDefault();
    const url = trainerForm.id ? `${API.trainers}/${trainerForm.id}` : API.trainers;
    const method = trainerForm.id ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(trainerForm)
    });
    if (res.ok) {
      playSfx(sfxOn, "chime");
      showToast(trainerForm.id ? "Coach updated." : "Vanguard coach added.");
      setTrainerForm({ id: null, name: "", phone: "", speciality: "" });
      fetchAllData();
    }
  };

  const handleDeleteTrainer = async (id) => {
    const res = await fetch(`${API.trainers}/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const msg = await res.text();
      return showToast(msg || "Coach is currently assigned to athletes.", "err");
    }
    playSfx(sfxOn, "thud");
    showToast("Coach removed.");
    fetchAllData();
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    const res = await fetch(API.plans, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: planForm.name, duration: Number(planForm.duration), price: Number(planForm.price) })
    });
    if (res.ok) {
      playSfx(sfxOn, "chime");
      showToast("Membership tier created.");
      setPlanForm({ name: "", duration: 1, price: 1500 });
      fetchAllData();
    }
  };

  const handleDeletePlan = async (id) => {
    await fetch(`${API.plans}/${id}`, { method: "DELETE" });
    playSfx(sfxOn, "thud");
    showToast("Tier deleted.");
    fetchAllData();
  };

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    const m = members.find((x) => String(x.id) === String(paymentForm.memberId));
    if (!m) return showToast("Select an athlete first.", "err");
    const res = await fetch(API.payments, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        memberId: m.id,
        memberName: m.name,
        planName: m.planName || "Standard Tier",
        amount: Number(paymentForm.amount),
        mode: paymentForm.mode,
        paidOn: paymentForm.paidOn
      })
    });
    if (res.ok) {
      playSfx(sfxOn, "chime");
      showToast("Payment logged to MySQL ledger.");
      setPaymentForm({ memberId: "", amount: "", mode: "UPI", paidOn: todayStr() });
      fetchAllData();
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("bk_admin_logged_in");
    setIsAdminAuth(false);
    setViewMode("public");
    window.location.hash = "";
  };

  // Default Membership Tiers (Fallback + Live MySQL Plans)
  const displayTiers = [
    {
      tier: "TIER 01",
      name: "Iron Citizen",
      desc: "Full 24/7 access to all three training arenas and luxury locker suites.",
      monthly: 1499,
      annual: 1199,
      featured: false,
      perks: ["24/7 Biometric Keycard Access", "Full Iron Floor, Vault & Turf Access", "Luxury Showers & Digital Lockers", "1 Free InBody Body Composition Scan"]
    },
    {
      tier: "TIER 02",
      name: "Apex Beast",
      desc: "Unlimited forge classes, contrast recovery lounge, and monthly biometric scans.",
      monthly: 2499,
      annual: 1999,
      featured: true,
      perks: ["Everything in Iron Citizen", "Unlimited HYROX, Strength & Combat Classes", "Infrared Sauna & Cold Plunge Recovery", "Monthly InBody Scan + Macro Review", "2 Free Guest Passes Every Month"]
    },
    {
      tier: "TIER 03",
      name: "Kingdom Sovereign",
      desc: "All-inclusive VIP coaching, private laundry locker, and priority recovery.",
      monthly: 4499,
      annual: 3599,
      featured: false,
      perks: ["Everything in Apex Beast", "4x Monthly 1-on-1 Personal Training", "Dedicated Permanent Locker + Laundry", "Normatec Compression & Cryo Therapy", "Unlimited Guest Privileges"]
    }
  ];

  // Computed Admin KPIs
  const totalRevenue = payments.reduce((acc, p) => acc + Number(p.amount || 0), 0);
  const activeMembers = members.filter((m) => !m.endDate || m.endDate >= todayStr()).length;
  const filteredMembers = members.filter(
    (m) =>
      (m.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.phone || "").includes(searchQuery) ||
      (m.planName || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen relative">
      {/* Custom Cursor Overlay */}
      <div
        aria-hidden="true"
        className={`hidden md:flex fixed top-0 left-0 pointer-events-none z-[90] items-center gap-2 transition-transform duration-75 ease-out ${cursorHover ? "scale-110" : "scale-100"}`}
        style={{ transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0) translate(-50%, -50%)` }}
      >
        <span className="w-3 h-3 rounded-full bg-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.9)]" />
        {cursorLabel && (
          <span className="px-2 py-0.5 rounded bg-zinc-950/95 border border-amber-500/50 font-mono text-[9px] font-bold uppercase tracking-wider text-amber-300 whitespace-nowrap">
            {cursorLabel}
          </span>
        )}
      </div>

      {/* ================================================================= */}
      {/* 0. CINEMATIC BIOMETRIC PRELOADER                                  */}
      {/* ================================================================= */}
      {!preloaderDone && (
        <div className="fixed inset-0 z-[100] bg-[#060608] flex flex-col items-center justify-center transition-opacity duration-500">
          <div className="w-24 h-24 rounded-2xl bg-zinc-950 border border-amber-500/30 flex items-center justify-center shadow-[0_0_50px_rgba(245,158,11,0.25)] mb-6">
            <svg className="w-14 h-14 text-amber-500" viewBox="0 0 64 64" fill="none">
              <path className="crown-stroke" d="M12 20L20 30L32 14L44 30L52 20L48 44H16L12 20Z" stroke="currentColor" strokeWidth="3.5" strokeLinejoin="round" />
              <path className="crown-stroke" d="M16 50H48" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="32" cy="34" r="3" fill="currentColor" className="animate-ping" />
            </svg>
          </div>
          <div className="font-mono text-[11px] tracking-[0.35em] text-amber-400 uppercase mb-2">BEAST KINGDOM // BIOMETRIC INIT</div>
          <div className="font-display text-4xl font-bold text-white tracking-wider">{preloaderPct}%</div>
          <div className="w-56 h-1 bg-zinc-900 rounded-full overflow-hidden mt-4 border border-zinc-800">
            <div className="h-full bg-gradient-to-r from-amber-500 via-yellow-300 to-red-500 transition-all duration-100" style={{ width: `${preloaderPct}%` }} />
          </div>
          <button type="button" onClick={() => setPreloaderDone(true)} aria-label="Skip loading screen" title="Skip Sequence" className="mt-6 font-mono text-[10px] uppercase tracking-widest text-zinc-500 hover:text-amber-400">
            [ Skip Sequence ]
          </button>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div role="status" className={`fixed bottom-6 right-6 z-[95] px-5 py-3.5 rounded-2xl border backdrop-blur-xl font-mono text-xs font-bold shadow-2xl ${toast.type === "err" ? "bg-red-950/90 border-red-500/50 text-red-200" : "bg-zinc-950/90 border-amber-500/50 text-amber-300"}`}>
          {toast.msg}
        </div>
      )}

      {/* ================================================================= */}
      {/* 1. STICKY GLASSMORPHIC NAVIGATION BAR                              */}
      {/* ================================================================= */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-nav border-b border-zinc-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Brand Logo */}
            <a
              href="#home"
              onClick={() => { setViewMode("public"); playSfx(sfxOn, "thud"); }}
              data-cursor="APEX"
              className="flex items-center gap-3 group"
            >
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 via-amber-500 to-red-600 p-0.5 shadow-lg shadow-amber-500/25 group-hover:scale-105 transition-transform">
                <div className="w-full h-full bg-zinc-950 rounded-[10px] flex items-center justify-center">
                  <svg className="w-7 h-7 text-amber-500" viewBox="0 0 64 64" fill="none">
                    <path d="M12 20L20 30L32 14L44 30L52 20L48 44H16L12 20Z" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" />
                    <path d="M16 50H48" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
                    <circle cx="32" cy="34" r="3" fill="currentColor" />
                  </svg>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-display text-2xl font-bold tracking-wider text-white leading-none">
                  BEAST <span className="text-amber-500">KINGDOM</span>
                </span>
                <span className="font-mono text-[9px] font-semibold tracking-[0.28em] text-zinc-400 uppercase mt-1 flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${apiOnline ? "bg-emerald-400" : "bg-amber-500"}`}></span>
                  {apiOnline ? "MYSQL LIVE // CLOUD" : "IRON & PERFORMANCE"}
                </span>
              </div>
            </a>

            {/* Desktop Nav */}
            {viewMode === "public" && (
              <nav aria-label="Primary Navigation" className="hidden lg:flex items-center space-x-7">
                <a href="#facilities" data-cursor="ARENAS" className="text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-amber-400 transition-colors">Facilities</a>
                <a href="#schedule" data-cursor="FORGE" className="text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-amber-400 transition-colors">Schedule</a>
                <a href="#trainers" data-cursor="COACHES" className="text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-amber-400 transition-colors">Vanguard</a>
                <a href="#calculator" data-cursor="BIO-LAB" className="text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-amber-400 transition-colors">Bio-Lab</a>
                <a href="#pricing" data-cursor="TIERS" className="text-xs font-bold uppercase tracking-wider text-zinc-300 hover:text-amber-400 transition-colors">Memberships</a>
              </nav>
            )}

            {/* Right Controls */}
            <div className="hidden md:flex items-center gap-3">
              <button
                type="button"
                onClick={() => { const next = !sfxOn; setSfxOn(next); if (next) playSfx(true, "chime"); }}
                data-cursor="AUDIO"
                aria-label="Toggle sound effects"
                title="Toggle Sound Effects"
                className="px-3 py-2 rounded-xl bg-zinc-900/90 border border-zinc-800 hover:border-amber-500/50 text-zinc-400 hover:text-amber-400 font-mono text-[11px] font-bold uppercase tracking-wider flex items-center gap-2 transition-all"
              >
                <span className={`w-2 h-2 rounded-full ${sfxOn ? "bg-amber-400 animate-ping" : "bg-zinc-600"}`}></span>
                <span>{sfxOn ? "SFX: ON" : "SFX: OFF"}</span>
              </button>

              {isAdminAuth ? (
                <button
                  type="button"
                  onClick={() => { setViewMode(viewMode === "admin" ? "public" : "admin"); playSfx(sfxOn, "thud"); }}
                  data-cursor="COMMAND"
                  className="px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-amber-400 bg-amber-500/10 border border-amber-500/40 hover:bg-amber-500 hover:text-zinc-950 rounded-xl transition-all"
                >
                  {viewMode === "admin" ? "← Public Club" : "Command Center"}
                </button>
              ) : (
                <a
                  href="login.html"
                  data-cursor="ADMIN"
                  className="px-4 py-2.5 text-xs font-mono font-bold uppercase tracking-wider text-zinc-200 hover:text-amber-400 border border-zinc-700 hover:border-amber-500/50 rounded-xl transition-all"
                >
                  Admin Portal
                </a>
              )}

              {viewMode === "public" && (
                <button
                  type="button"
                  onClick={() => openKeycard("Free 3-Day VIP Pass", "VIP TRIAL", "Free 3-Day Trial", 0, 0)}
                  data-cursor="PASS"
                  className="px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-zinc-950 bg-amber-500 hover:bg-amber-400 rounded-xl shadow-lg shadow-amber-500/25 transition-all"
                >
                  Mint Day Pass
                </button>
              )}
            </div>

            {/* Mobile Hamburger */}
            <div className="md:hidden flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle mobile menu"
                title="Toggle Menu"
                className="p-2.5 rounded-xl text-zinc-300 hover:bg-zinc-800 border border-zinc-800"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={mobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-zinc-950/95 backdrop-blur-xl border-b border-zinc-800 px-4 pt-2 pb-6 space-y-2">
            <a href="#facilities" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-3 rounded-xl text-sm font-medium text-zinc-200 hover:bg-zinc-900">01 // Facilities & Arenas</a>
            <a href="#schedule" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-3 rounded-xl text-sm font-medium text-zinc-200 hover:bg-zinc-900">02 // Forge Schedule</a>
            <a href="#trainers" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-3 rounded-xl text-sm font-medium text-zinc-200 hover:bg-zinc-900">03 // Vanguard Coaches</a>
            <a href="#calculator" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-3 rounded-xl text-sm font-medium text-zinc-200 hover:bg-zinc-900">04 // Bio-Lab Macro Engine</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-3 rounded-xl text-sm font-medium text-zinc-200 hover:bg-zinc-900">05 // Memberships</a>
            <div className="pt-2 grid grid-cols-2 gap-3">
              <a href="login.html" className="py-3 text-center text-xs font-mono font-bold uppercase text-white border border-zinc-700 rounded-xl">Admin Login</a>
              <button type="button" onClick={() => { setMobileMenuOpen(false); openKeycard("Free 3-Day VIP Pass", "VIP TRIAL", "Free Trial", 0, 0); }} className="py-3 text-center text-xs font-extrabold uppercase text-zinc-950 bg-amber-500 rounded-xl">Free Pass</button>
            </div>
          </div>
        )}
      </header>

      {/* ================================================================= */}
      {/* VIEW 1: PUBLIC KINETIC LUXURY CLUB WEBSITE                        */}
      {/* ================================================================= */}
      {viewMode === "public" ? (
        <main>
          {/* Fixed Scroll-Linked Telemetry HUD */}
          <aside aria-label="Scroll Telemetry" className="hidden xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-40 flex-col items-end gap-3 pointer-events-none">
            <div className="bg-zinc-950/85 backdrop-blur-md border border-zinc-800/90 rounded-xl px-3 py-2 text-right shadow-xl">
              <div className="font-mono text-[9px] text-zinc-500 uppercase tracking-widest">Active Sector</div>
              <div className="font-mono text-xs font-bold text-amber-400 mt-0.5">{activeSector}</div>
            </div>
            <div className="relative w-1.5 h-44 bg-zinc-900 rounded-full border border-zinc-800 overflow-hidden mr-2">
              <div className="w-full bg-gradient-to-b from-amber-400 via-amber-500 to-red-500 rounded-full transition-all duration-100" style={{ height: `${Math.max(8, scrollPct)}%` }} />
            </div>
            <div className="font-mono text-[10px] font-bold text-zinc-400 mr-1">
              <span className="text-white">{String(scrollPct).padStart(2, "0")}</span>%
            </div>
          </aside>

          {/* HERO SECTION */}
          <section id="home" data-sector="01 // APEX" className="sector-section relative min-h-screen flex items-center pt-20 overflow-hidden">
            <div className="absolute inset-0 z-0">
              <img src="images/gym-main.webp" onError={(e) => { e.target.src = "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2070&q=85"; }} alt="Beast Kingdom Arena" className="w-full h-full object-cover object-center scale-105" />
              <div className="absolute inset-0 hero-overlay" />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 w-full">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-xs font-bold uppercase tracking-widest mb-6 backdrop-blur-md">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                  24/7 BIOMETRIC ACCESS • 35,000 SQ. FT. IRON SANCTUARY
                </div>

                <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl font-bold uppercase tracking-tight text-white leading-[0.98]">
                  Unleash Your <br />
                  <span className="text-shimmer">Apex Strength</span>
                </h1>

                <p className="mt-6 text-lg sm:text-xl text-zinc-300 leading-relaxed max-w-2xl">
                  Welcome to <strong className="text-white">Beast Kingdom</strong>—an architectural cathedral engineered for elite lifters, HYROX competitors, and relentless transformation. Calibrated Eleiko steel, 45-yard turf lanes, and zero compromises.
                </p>

                <div className="mt-10 flex flex-col sm:flex-row gap-4">
                  <a href="#pricing" data-cursor="CLAIM" className="px-8 py-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold text-sm uppercase tracking-widest text-center shadow-[0_0_35px_rgba(245,158,11,0.35)] transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2.5">
                    Claim Membership →
                  </a>
                  <button type="button" onClick={() => openKeycard("Free 3-Day All-Access Pass", "FREE TRIAL", "Free 3-Day Trial", 0, 0)} data-cursor="ENTER" className="px-8 py-4 rounded-xl bg-zinc-950/80 hover:bg-zinc-900 text-white border border-zinc-700 hover:border-amber-500/60 font-bold text-sm uppercase tracking-widest text-center backdrop-blur-md transition-all">
                    Forge Free Day Pass
                  </button>
                </div>

                {/* Live Telemetry Strip */}
                <div className="mt-14 pt-8 border-t border-zinc-800/80 grid grid-cols-2 sm:grid-cols-4 gap-6">
                  <div>
                    <div className="font-display text-3xl sm:text-4xl font-bold text-white">35,000</div>
                    <div className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest mt-1">Sq. Ft. Iron Floor</div>
                  </div>
                  <div>
                    <div className="font-display text-3xl sm:text-4xl font-bold text-amber-500">200 LB</div>
                    <div className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest mt-1">Max Dumbbell Vault</div>
                  </div>
                  <div>
                    <div className="font-display text-3xl sm:text-4xl font-bold text-white">24/7</div>
                    <div className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest mt-1">Biometric Access</div>
                  </div>
                  <div>
                    <div className="font-display text-3xl sm:text-4xl font-bold text-amber-500">{members.length > 0 ? `${members.length}+` : "1,400+"}</div>
                    <div className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest mt-1">Active Athletes</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* KINETIC MARQUEE TICKER */}
          <div className="bg-zinc-950 border-y border-zinc-800/90 py-3.5 overflow-hidden select-none">
            <div className="marquee-track flex items-center gap-8 font-display text-lg sm:text-xl font-bold uppercase tracking-widest text-zinc-400">
              <span>FORGE YOUR LEGACY</span><span className="text-amber-500">✦</span>
              <span className="text-white">CALIBRATED ELEIKO STEEL</span><span className="text-red-500">✦</span>
              <span>ZERO COMPROMISE</span><span className="text-amber-500">✦</span>
              <span className="text-white">45-YARD HYROX PERFORMANCE TURF</span><span className="text-red-500">✦</span>
              <span>INFRARED SAUNA & COLD PLUNGE</span><span className="text-amber-500">✦</span>
              <span>200 LB DUMBBELL VAULT</span><span className="text-red-500">✦</span>
              <span>FORGE YOUR LEGACY</span><span className="text-amber-500">✦</span>
              <span className="text-white">CALIBRATED ELEIKO STEEL</span><span className="text-red-500">✦</span>
              <span>ZERO COMPROMISE</span><span className="text-amber-500">✦</span>
              <span className="text-white">45-YARD HYROX PERFORMANCE TURF</span><span className="text-red-500">✦</span>
              <span>INFRARED SAUNA & COLD PLUNGE</span><span className="text-amber-500">✦</span>
              <span>200 LB DUMBBELL VAULT</span><span className="text-red-500">✦</span>
            </div>
          </div>

          {/* 3D PERSPECTIVE TILT FACILITY ARENAS */}
          <section id="facilities" data-sector="02 // ARENAS" className="sector-section py-24 bg-[#060608]/95">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
                <div>
                  <span className="font-mono text-amber-500 font-bold text-xs uppercase tracking-[0.25em]">02 // Specialized Domains</span>
                  <h2 className="font-display text-4xl sm:text-6xl font-bold text-white uppercase mt-2">
                    The Kingdom <span className="text-shimmer">Arenas</span>
                  </h2>
                </div>
                <p className="text-zinc-400 max-w-md text-sm sm:text-base">
                  Hover over each arena to inspect 3D telemetry. Every square foot is engineered with competition biomechanics and chalk-friendly platforms.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {[
                  {
                    zone: "ZONE 01 // MAIN FLOOR",
                    title: "The Grand Iron Floor",
                    img: "images/gym-main.webp",
                    fallback: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=1000&q=80",
                    desc: "Our central cathedral of strength featuring custom plate-loaded biomechanics, 16 competition power racks, deadlift platforms, and panoramic lighting.",
                    bullets: ["Eleiko & Rogue Competition Bars", "Custom Hammer Strength Plate Line", "Dedicated Chalk & Lifting Platforms"],
                    specs: "Outfitted with 16 calibrated squat & deadlift platforms, competition powerlifting combo racks, specialty bars (trap, safety squat, Swiss, camber), and full chalk stations."
                  },
                  {
                    zone: "ZONE 02 // FREE WEIGHTS",
                    title: "Heavy Iron & Dumbbell Vault",
                    img: "images/gym-weights.webp",
                    fallback: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1000&q=80",
                    desc: "Engineered for hypertrophy and raw power. Home to custom urethane dumbbells scaling up to 200 lbs, calibrated kilo plates, and dual cable towers.",
                    bullets: ["Dumbbells from 5 lbs up to 200 lbs", "Over 15,000 lbs of Calibrated Steel Plates", "Heavy-Duty Monolift & Preacher Benches"],
                    specs: "Zero waiting for weights. Triple pairs of high-demand dumbbells (20–100 lbs) and single pairs up to 200 lbs, paired with 12 heavy-duty adjustable benches."
                  },
                  {
                    zone: "ZONE 03 // PERFORMANCE TURF",
                    title: "Metabolic & Turf Arena",
                    img: "images/gym-training.webp",
                    fallback: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1000&q=80",
                    desc: "45-yard shock-absorbing sprint turf equipped with weighted prowler sleds, Concept2 ergometers, assault bikes, battle ropes, and combat bags.",
                    bullets: ["45-Yard Marked Sprint & Sled Track", "SkiErgs, RowErgs, Assault & Echo Bikes", "Atlas Stones, Yokes & Farmer Walk Handles"],
                    specs: "Built for athletic conditioning, HYROX prep, and Strongman events. Includes a 45-yard turf track, 6 prowler sleds, Concept2 rowers/skiers, and kettlebells up to 48kg."
                  }
                ].map((f, idx) => (
                  <TiltCard key={idx} cursor="INSPECT" className="molten-border group bg-beast-card border border-zinc-800 hover:border-amber-500/60 rounded-2xl flex flex-col">
                    <div className="relative h-64 overflow-hidden">
                      <img src={f.img} onError={(e) => { e.target.src = f.fallback; }} alt={f.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-t from-beast-card via-transparent to-transparent" />
                      <span className="absolute top-4 left-4 px-3 py-1 rounded-lg bg-zinc-950/85 backdrop-blur font-mono text-amber-400 text-[11px] font-bold uppercase tracking-wider border border-zinc-800">
                        {f.zone}
                      </span>
                    </div>
                    <div className="p-7 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-display text-2xl font-bold text-white uppercase">{f.title}</h3>
                        <p className="text-zinc-400 text-sm mt-3 leading-relaxed">{f.desc}</p>
                        <ul className="mt-5 space-y-2 text-xs text-zinc-300">
                          {f.bullets.map((b, i) => (
                            <li key={i} className="flex items-center gap-2"><span className="text-amber-500">▸</span> {b}</li>
                          ))}
                        </ul>
                      </div>
                      <button type="button" onClick={() => setFacilityModal(f)} className="mt-6 w-full py-3 rounded-xl bg-zinc-900 hover:bg-amber-500 hover:text-zinc-950 text-amber-400 font-mono text-xs font-bold uppercase tracking-wider border border-zinc-800 transition-colors">
                        Inspect Equipment Specs →
                      </button>
                    </div>
                  </TiltCard>
                ))}
              </div>
            </div>
          </section>

          {/* INTERACTIVE CLASS SCHEDULE */}
          <section id="schedule" data-sector="03 // FORGE" className="sector-section py-24 bg-[#09090d]/95 border-t border-zinc-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <span className="font-mono text-amber-500 font-bold text-xs uppercase tracking-[0.25em]">03 // Daily Forge</span>
                <h2 className="font-display text-4xl sm:text-6xl font-bold text-white uppercase mt-2">
                  Training <span className="text-shimmer">Schedule</span>
                </h2>
                <p className="text-zinc-400 text-sm sm:text-base mt-3">
                  High-intensity group sessions led by championship coaches. Select a discipline to filter live battlegrounds.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2.5 sm:gap-3 mb-10">
                {[
                  { id: "all", label: "All Sessions" },
                  { id: "strength", label: "Power & Hypertrophy" },
                  { id: "conditioning", label: "HYROX & Conditioning" },
                  { id: "combat", label: "Combat & Striking" }
                ].map((tab) => (
                  <button
                    type="button"
                    key={tab.id}
                    onClick={() => { setScheduleFilter(tab.id); playSfx(sfxOn, "thud"); }}
                    className={`px-5 py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all ${scheduleFilter === tab.id ? "bg-amber-500 text-zinc-950 shadow-lg shadow-amber-500/20" : "bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800"}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {CLASSES_DATA.filter((c) => scheduleFilter === "all" || c.category === scheduleFilter).map((cls, i) => (
                  <TiltCard key={i} cursor="RESERVE" className="bg-beast-card border border-zinc-800 hover:border-amber-500/50 rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-400 font-mono text-[10px] font-bold uppercase tracking-wider border border-amber-500/20">
                          {cls.badge}
                        </span>
                        <span className="font-mono text-[11px] font-semibold text-emerald-400">{cls.spots}</span>
                      </div>
                      <h3 className="font-display text-2xl font-bold text-white uppercase">{cls.title}</h3>
                      <p className="font-mono text-[11px] text-zinc-400 mt-1">{cls.zone}</p>

                      <div className="mt-5 pt-4 border-t border-zinc-800/80 space-y-2 text-xs text-zinc-300">
                        <div className="flex justify-between"><span className="text-zinc-500">Schedule:</span><span className="font-semibold text-white">{cls.days}</span></div>
                        <div className="flex justify-between"><span className="text-zinc-500">Time:</span><span className="font-mono font-semibold text-amber-400">{cls.time}</span></div>
                        <div className="flex justify-between"><span className="text-zinc-500">Coach:</span><span className="font-semibold text-white">{cls.coach}</span></div>
                      </div>
                    </div>

                    <button type="button" onClick={() => openKeycard(`Class Spot: ${cls.title}`, "CLASS PASS", cls.title, 1, 0)} className="mt-6 w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-amber-500 hover:text-zinc-950 text-zinc-200 font-mono text-xs font-bold uppercase tracking-wider border border-zinc-800 transition-colors">
                      Reserve Battleground Spot
                    </button>
                  </TiltCard>
                ))}
              </div>
            </div>
          </section>

          {/* VANGUARD COACHING ROSTER */}
          <section id="trainers" data-sector="04 // VANGUARD" className="sector-section py-24 bg-[#060608]/95 border-t border-zinc-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
                <div>
                  <span className="font-mono text-amber-500 font-bold text-xs uppercase tracking-[0.25em]">04 // Commanders of Iron</span>
                  <h2 className="font-display text-4xl sm:text-6xl font-bold text-white uppercase mt-2">
                    Vanguard <span className="text-shimmer">Coaches</span>
                  </h2>
                </div>
                <p className="text-zinc-400 max-w-md text-sm sm:text-base">
                  Train 1-on-1 with certified strength specialists, IFBB pros, and collegiate conditioning directors.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {COACHES_DATA.map((c, idx) => (
                  <TiltCard key={idx} cursor="COACH" className="bg-beast-card border border-zinc-800 rounded-2xl group hover:border-amber-500/60">
                    <div className="h-72 overflow-hidden relative">
                      <img src={c.img} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      <div className="absolute inset-0 bg-gradient-to-t from-beast-card via-transparent to-transparent" />
                      <span className="absolute bottom-3 left-4 px-2.5 py-1 rounded bg-amber-500 text-zinc-950 font-mono text-[10px] font-extrabold uppercase tracking-wider">
                        {c.role}
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-display text-xl font-bold text-white uppercase">{c.name}</h3>
                      <p className="font-mono text-[11px] text-zinc-400 mt-1">{c.creds}</p>
                      <p className="text-xs text-zinc-300 mt-3 leading-relaxed">{c.bio}</p>
                      <button type="button" onClick={() => openKeycard(`1-on-1 Consult: ${c.name}`, "COACH CONSULT", `PT Consult (${c.name})`, 1, 0)} className="mt-4 w-full py-2.5 rounded-xl bg-zinc-900 hover:bg-amber-500 hover:text-zinc-950 text-zinc-200 font-mono text-xs font-bold uppercase tracking-wider border border-zinc-800 transition-colors">
                        Book Session
                      </button>
                    </div>
                  </TiltCard>
                ))}
              </div>
            </div>
          </section>

          {/* BIO-LAB: INTERACTIVE MACRO & AI NUTRITION ENGINE */}
          <section id="calculator" data-sector="05 // BIO-LAB" className="sector-section py-24 bg-[#09090d]/95 border-t border-zinc-900">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="molten-border bg-beast-card border border-zinc-800 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-2xl">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                  {/* Left Sliders */}
                  <div className="lg:col-span-7">
                    <span className="font-mono text-amber-500 font-bold text-xs uppercase tracking-[0.25em]">05 // Biometric Fuel Engine</span>
                    <h2 className="font-display text-3xl sm:text-5xl font-bold text-white uppercase mt-2">
                      Bio-Lab <span className="text-shimmer">Macro Engine</span>
                    </h2>
                    <p className="text-zinc-400 text-sm mt-2">
                      Drag sliders or tap a physiological preset to morph your metabolic telemetry & generate an AI Indian meal plan.
                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {[
                        { id: "cut", label: "Shredded Cut" },
                        { id: "maintain", label: "Peak Recomp" },
                        { id: "bulk", label: "Hypertrophy Bulk" }
                      ].map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => { setBioGoal(g.id); playSfx(sfxOn, "thud"); }}
                          className={`px-3.5 py-2 rounded-xl font-mono text-[11px] font-bold uppercase transition-all ${bioGoal === g.id ? "bg-amber-500 text-zinc-950" : "bg-zinc-900 border border-zinc-800 text-zinc-300 hover:border-amber-500/50"}`}
                        >
                          {g.label}
                        </button>
                      ))}
                    </div>

                    <div className="mt-6 space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label htmlFor="bio-profile-select" className="block font-mono text-[10px] font-semibold text-zinc-400 uppercase mb-1">Profile</label>
                          <select id="bio-profile-select" aria-label="Athlete Profile" value={bioGender} onChange={(e) => setBioGender(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-amber-500 focus:outline-none">
                            <option value="male">Male Athlete</option>
                            <option value="female">Female Athlete</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="bio-intensity-select" className="block font-mono text-[10px] font-semibold text-zinc-400 uppercase mb-1">Intensity</label>
                          <select id="bio-intensity-select" aria-label="Training Intensity" value={bioActivity} onChange={(e) => setBioActivity(Number(e.target.value))} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-amber-500 focus:outline-none">
                            <option value={1.375}>Light (1–3d/wk)</option>
                            <option value={1.55}>Moderate (3–5d/wk)</option>
                            <option value={1.725}>Heavy (6–7d/wk)</option>
                            <option value={1.9}>Two-a-Day Pro</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="bio-diet-select" className="block font-mono text-[10px] font-semibold text-zinc-400 uppercase mb-1">Diet Type</label>
                          <select id="bio-diet-select" aria-label="Diet Preference" value={dietPref} onChange={(e) => setDietPref(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-white focus:border-amber-500 focus:outline-none">
                            <option value="Vegetarian">Vegetarian</option>
                            <option value="Non-vegetarian">Non-Vegetarian</option>
                            <option value="Vegan">Vegan</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-4 bg-zinc-950/70 border border-zinc-800/80 rounded-2xl p-4">
                        <div>
                          <div className="flex justify-between font-mono text-xs mb-1.5">
                            <label htmlFor="bio-age-range" className="text-zinc-400 uppercase">Age</label>
                            <span className="text-amber-400 font-bold">{bioAge} YRS</span>
                          </div>
                          <input id="bio-age-range" aria-label="Age in years" type="range" min="16" max="75" value={bioAge} onChange={(e) => setBioAge(Number(e.target.value))} className="w-full beast-slider" />
                        </div>
                        <div>
                          <div className="flex justify-between font-mono text-xs mb-1.5">
                            <label htmlFor="bio-weight-range" className="text-zinc-400 uppercase">Body Mass</label>
                            <span className="text-amber-400 font-bold">{bioWeight} KG</span>
                          </div>
                          <input id="bio-weight-range" aria-label="Body mass in kilograms" type="range" min="42" max="165" value={bioWeight} onChange={(e) => setBioWeight(Number(e.target.value))} className="w-full beast-slider" />
                        </div>
                        <div>
                          <div className="flex justify-between font-mono text-xs mb-1.5">
                            <label htmlFor="bio-height-range" className="text-zinc-400 uppercase">Height</label>
                            <span className="text-amber-400 font-bold">{bioHeight} CM</span>
                          </div>
                          <input id="bio-height-range" aria-label="Height in centimeters" type="range" min="140" max="215" value={bioHeight} onChange={(e) => setBioHeight(Number(e.target.value))} className="w-full beast-slider" />
                        </div>
                      </div>

                      <button type="button" onClick={generateAiDiet} disabled={loadingDiet} className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-mono text-xs font-extrabold uppercase tracking-wider shadow-lg shadow-amber-500/20 transition-all">
                        {loadingDiet ? "SYNTHESIZING AI MEAL PROTOCOL..." : `Generate ${dietPref} Meal Plan (${bio.tdee} kcal)`}
                      </button>
                    </div>
                  </div>

                  {/* Right Radial SVG Donut & Macro Telemetry */}
                  <div className="lg:col-span-5 bg-zinc-950 border border-zinc-800 rounded-2xl p-6 sm:p-8 flex flex-col items-center">
                    <div className="relative w-52 h-52 flex items-center justify-center">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
                        <circle cx="80" cy="80" r="64" fill="none" stroke="#18181b" strokeWidth="12" />
                        <circle cx="80" cy="80" r="64" fill="none" stroke="#f59e0b" strokeWidth="12" strokeDasharray={`${Math.max(8, pLen - 4)} ${circ}`} strokeDashoffset="0" strokeLinecap="round" className="transition-all duration-500" />
                        <circle cx="80" cy="80" r="64" fill="none" stroke="#ef4444" strokeWidth="12" strokeDasharray={`${Math.max(8, cLen - 4)} ${circ}`} strokeDashoffset={`${-pLen}`} strokeLinecap="round" className="transition-all duration-500" />
                        <circle cx="80" cy="80" r="64" fill="none" stroke="#10b981" strokeWidth="12" strokeDasharray={`${Math.max(8, fLen - 4)} ${circ}`} strokeDashoffset={`${-(pLen + cLen)}`} strokeLinecap="round" className="transition-all duration-500" />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-400">DAILY TARGET</span>
                        <span className="font-display text-4xl font-bold text-white mt-0.5">{bio.tdee.toLocaleString()}</span>
                        <span className="font-mono text-[10px] font-bold text-amber-400">KCAL / DAY</span>
                      </div>
                    </div>

                    <div className="mt-3 px-3.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 font-mono text-[11px] text-zinc-300">
                      BMI <strong className="text-white">{bio.bmi}</strong> • <span className="text-amber-400">{bio.bmiCat}</span>
                    </div>

                    <div className="w-full mt-6 space-y-3.5 pt-5 border-t border-zinc-800/90">
                      <div>
                        <div className="flex justify-between font-mono text-xs font-bold mb-1">
                          <span className="text-zinc-200">PROTEIN (2.2g/kg)</span>
                          <span className="text-amber-400">{bio.protein}g</span>
                        </div>
                        <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
                          <div className="bg-amber-500 h-full rounded-full transition-all duration-300" style={{ width: `${bio.pPct}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between font-mono text-xs font-bold mb-1">
                          <span className="text-zinc-200">CARBOHYDRATES</span>
                          <span className="text-red-400">{bio.carbs}g</span>
                        </div>
                        <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
                          <div className="bg-red-500 h-full rounded-full transition-all duration-300" style={{ width: `${bio.cPct}%` }} />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between font-mono text-xs font-bold mb-1">
                          <span className="text-zinc-200">HEALTHY FATS</span>
                          <span className="text-emerald-400">{bio.fats}g</span>
                        </div>
                        <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
                          <div className="bg-emerald-500 h-full rounded-full transition-all duration-300" style={{ width: `${bio.fPct}%` }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Generated AI Diet Output */}
                {aiDietPlan && (
                  <div className="mt-8 pt-8 border-t border-zinc-800 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {aiDietPlan.meals.map((m, i) => (
                      <div key={i} className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4">
                        <div className="flex items-center justify-between font-mono text-[11px] font-bold text-amber-400 uppercase">
                          <span>{m.meal}</span>
                          <span>{m.calories} kcal</span>
                        </div>
                        <p className="text-xs text-zinc-300 mt-2 leading-relaxed">{m.items}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* SOVEREIGN MEMBERSHIPS */}
          <section id="pricing" data-sector="06 // SOVEREIGN" className="sector-section py-24 bg-[#060608]/95 border-t border-zinc-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <span className="font-mono text-amber-500 font-bold text-xs uppercase tracking-[0.25em]">06 // Claim Your Throne</span>
                <h2 className="font-display text-4xl sm:text-6xl font-bold text-white uppercase mt-2">
                  Kingdom <span className="text-shimmer">Memberships</span>
                </h2>
                <p className="text-zinc-400 text-sm sm:text-base mt-3">
                  Zero hidden initiation fees. Select any tier to mint your holographic biometric keycard and sync straight to MySQL.
                </p>

                <div className="mt-8 inline-flex items-center p-1.5 rounded-2xl bg-zinc-900 border border-zinc-800">
                  <button type="button" onClick={() => setBillingPeriod("monthly")} className={`px-5 py-2 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all ${billingPeriod === "monthly" ? "bg-amber-500 text-zinc-950" : "text-zinc-400 hover:text-white"}`}>
                    Monthly
                  </button>
                  <button type="button" onClick={() => setBillingPeriod("annual")} className={`px-5 py-2 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${billingPeriod === "annual" ? "bg-amber-500 text-zinc-950" : "text-zinc-400 hover:text-white"}`}>
                    Annual <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px]">Save 20%</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
                {displayTiers.map((t, idx) => {
                  const price = billingPeriod === "annual" ? t.annual : t.monthly;
                  const dur = billingPeriod === "annual" ? 12 : 1;
                  return (
                    <TiltCard
                      key={idx}
                      cursor={t.featured ? "APEX TIER" : "FORGE"}
                      className={`rounded-3xl p-8 flex flex-col justify-between ${t.featured ? "molten-border bg-gradient-to-b from-zinc-900 to-beast-card border-2 border-amber-500 relative shadow-[0_0_50px_rgba(245,158,11,0.15)] lg:-translate-y-3" : "bg-beast-card border border-zinc-800 hover:border-zinc-700"}`}
                    >
                      {t.featured && (
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-amber-500 text-zinc-950 font-mono text-[11px] font-extrabold uppercase tracking-widest shadow-lg">
                          Most Popular
                        </div>
                      )}
                      <div>
                        <div className={`font-mono text-xs font-bold uppercase tracking-widest ${t.featured ? "text-amber-400" : "text-zinc-400"}`}>{t.tier}</div>
                        <h3 className="font-display text-3xl font-bold text-white uppercase mt-1">{t.name}</h3>
                        <p className="text-zinc-400 text-sm mt-2">{t.desc}</p>
                        <div className="mt-6 flex items-baseline gap-1">
                          <span className={`font-display text-5xl font-bold ${t.featured ? "text-amber-500" : "text-white"}`}>₹{price.toLocaleString()}</span>
                          <span className="text-zinc-400 text-sm">/ month</span>
                        </div>
                        <ul className="mt-8 space-y-3.5 text-sm text-zinc-300 border-t border-zinc-800 pt-6">
                          {t.perks.map((p, i) => (
                            <li key={i} className="flex items-center gap-3"><span className="text-amber-500 font-bold">✓</span> {p}</li>
                          ))}
                        </ul>
                      </div>
                      <button
                        type="button"
                        onClick={() => openKeycard(`${t.name} (${billingPeriod})`, t.name.toUpperCase(), t.name, dur, billingPeriod === "annual" ? price * 12 : price)}
                        className={`mt-8 w-full py-4 rounded-xl font-mono text-xs uppercase tracking-wider transition-all ${t.featured ? "bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold shadow-lg shadow-amber-500/25" : "bg-zinc-900 hover:bg-zinc-800 text-white border border-zinc-700 font-bold"}`}
                      >
                        Mint {t.name} Keycard
                      </button>
                    </TiltCard>
                  );
                })}
              </div>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="bg-[#040406] border-t border-zinc-900 pt-16 pb-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-zinc-900">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-500 flex items-center justify-center text-zinc-950 font-display font-bold text-xl">BK</div>
                    <span className="font-display text-xl font-bold tracking-wider text-white">BEAST <span className="text-amber-500">KINGDOM</span></span>
                  </div>
                  <p className="text-zinc-400 text-sm mt-4 leading-relaxed">
                    Forging elite strength, relentless conditioning, and unbreakable discipline 24 hours a day, 365 days a year.
                  </p>
                </div>
                <div>
                  <h4 className="font-mono text-xs font-bold uppercase tracking-widest text-white mb-4">Navigation</h4>
                  <ul className="space-y-2.5 text-sm text-zinc-400">
                    <li><a href="#facilities" className="hover:text-amber-400">Training Arenas</a></li>
                    <li><a href="#schedule" className="hover:text-amber-400">Class Schedule</a></li>
                    <li><a href="#trainers" className="hover:text-amber-400">Vanguard Roster</a></li>
                    <li><a href="#calculator" className="hover:text-amber-400">Bio-Lab Macro Engine</a></li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-mono text-xs font-bold uppercase tracking-widest text-white mb-4">Headquarters</h4>
                  <ul className="space-y-2.5 text-sm text-zinc-400">
                    <li>740 Ironworks Boulevard, Pune / Mumbai</li>
                    <li>Open 24/7 Biometric Access</li>
                    <li className="text-amber-400 font-mono font-bold">+91 94234 55266</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-mono text-xs font-bold uppercase tracking-widest text-white mb-4">Command Access</h4>
                  <p className="text-xs text-zinc-400 mb-3">Staff & administrators can manage MySQL rosters and receipts directly.</p>
                  <a href="login.html" className="block text-center w-full py-3 rounded-xl bg-zinc-900 hover:bg-amber-500 hover:text-zinc-950 text-amber-400 border border-zinc-800 font-mono text-xs font-extrabold uppercase tracking-wider transition-all">
                    Open Admin Terminal →
                  </a>
                </div>
              </div>
              <div className="pt-8 flex flex-col sm:flex-row items-center justify-between font-mono text-[11px] text-zinc-500 gap-4">
                <p>© 2026 BEAST KINGDOM ATHLETICS // NODE.JS + EXPRESS + MYSQL + REACT.</p>
                <p>BIOMETRIC KEYCARD SYSTEM ACTIVE</p>
              </div>
            </div>
          </footer>
        </main>
      ) : (
        /* ================================================================= */
        /* VIEW 2: KINETIC ADMIN COMMAND CENTER (Connected to MySQL API)     */
        /* ================================================================= */
        <main className="pt-28 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Command Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-zinc-800">
            <div>
              <span className="font-mono text-amber-500 text-xs font-bold uppercase tracking-[0.25em]">SECTOR 00 // LIVE MYSQL TELEMETRY</span>
              <h1 className="font-display text-4xl sm:text-5xl font-bold text-white uppercase mt-1">
                Kingdom <span className="text-shimmer">Command Center</span>
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={fetchAllData} className="px-4 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 hover:border-amber-500/50 font-mono text-xs font-bold text-zinc-300 uppercase">
                Sync MySQL
              </button>
              <button type="button" onClick={handleLogout} className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/40 hover:bg-red-500 hover:text-white font-mono text-xs font-bold text-red-400 uppercase transition-all">
                End Session
              </button>
            </div>
          </div>

          {/* Admin Navigation Pills */}
          <div className="flex flex-wrap gap-2.5 my-8">
            {[
              { id: "overview", label: "01 // Telemetry Overview" },
              { id: "members", label: `02 // Athletes (${members.length})` },
              { id: "trainers", label: `03 // Coaches (${trainers.length})` },
              { id: "plans", label: `04 // Plans (${plans.length})` },
              { id: "payments", label: `05 // Ledger & Receipts (${payments.length})` }
            ].map((t) => (
              <button
                type="button"
                key={t.id}
                onClick={() => { setAdminTab(t.id); playSfx(sfxOn, "thud"); }}
                className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold uppercase tracking-wider transition-all ${adminTab === t.id ? "bg-amber-500 text-zinc-950 shadow-lg shadow-amber-500/20" : "bg-zinc-900 text-zinc-300 border border-zinc-800 hover:text-white"}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: OVERVIEW */}
          {adminTab === "overview" && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <TiltCard className="molten-border bg-beast-card border border-zinc-800 rounded-2xl p-6">
                  <div className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest">Total Revenue</div>
                  <div className="font-display text-4xl font-bold text-amber-500 mt-2">₹{totalRevenue.toLocaleString()}</div>
                  <div className="font-mono text-[11px] text-emerald-400 mt-2">{payments.length} verified transactions</div>
                </TiltCard>
                <TiltCard className="bg-beast-card border border-zinc-800 rounded-2xl p-6">
                  <div className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest">Active Athletes</div>
                  <div className="font-display text-4xl font-bold text-white mt-2">{activeMembers} / {members.length}</div>
                  <div className="font-mono text-[11px] text-zinc-400 mt-2">Valid biometric keycards</div>
                </TiltCard>
                <TiltCard className="bg-beast-card border border-zinc-800 rounded-2xl p-6">
                  <div className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest">Vanguard Coaches</div>
                  <div className="font-display text-4xl font-bold text-white mt-2">{trainers.length}</div>
                  <div className="font-mono text-[11px] text-amber-400 mt-2">Active floor specialists</div>
                </TiltCard>
                <TiltCard className="bg-beast-card border border-zinc-800 rounded-2xl p-6">
                  <div className="font-mono text-[10px] text-zinc-400 uppercase tracking-widest">Database Engine</div>
                  <div className="font-display text-4xl font-bold text-emerald-400 mt-2">{apiOnline ? "ONLINE" : "OFFLINE"}</div>
                  <div className="font-mono text-[11px] text-zinc-400 mt-2">MySQL: beast_kingdom</div>
                </TiltCard>
              </div>

              {/* Recent Payments Table */}
              <div className="bg-beast-card border border-zinc-800 rounded-2xl p-6 overflow-x-auto">
                <h3 className="font-display text-2xl font-bold text-white uppercase mb-4">Recent Ledger Transactions</h3>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 font-mono text-[11px] text-zinc-400 uppercase">
                      <th className="py-3 px-3">Receipt ID</th>
                      <th className="py-3 px-3">Athlete</th>
                      <th className="py-3 px-3">Tier</th>
                      <th className="py-3 px-3">Amount</th>
                      <th className="py-3 px-3">Mode</th>
                      <th className="py-3 px-3">Date</th>
                      <th className="py-3 px-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 text-sm">
                    {payments.slice().reverse().slice(0, 6).map((p) => (
                      <tr key={p.id} className="hover:bg-zinc-900/50">
                        <td className="py-3 px-3 font-mono text-xs text-amber-400">#BK-{String(p.id).padStart(4, "0")}</td>
                        <td className="py-3 px-3 font-semibold text-white">{p.memberName}</td>
                        <td className="py-3 px-3 text-zinc-300">{p.planName}</td>
                        <td className="py-3 px-3 font-mono font-bold text-emerald-400">₹{Number(p.amount).toLocaleString()}</td>
                        <td className="py-3 px-3 font-mono text-xs text-zinc-400">{p.mode}</td>
                        <td className="py-3 px-3 font-mono text-xs text-zinc-400">{p.paidOn}</td>
                        <td className="py-3 px-3">
                          <button type="button" onClick={() => setReceiptPayment(p)} className="px-3 py-1 rounded-lg bg-amber-500/15 text-amber-400 hover:bg-amber-500 hover:text-zinc-950 font-mono text-[11px] font-bold uppercase">
                            Receipt
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: ATHLETES (MEMBERS) */}
          {adminTab === "members" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form onSubmit={handleSaveMember} className="lg:col-span-4 bg-beast-card border border-zinc-800 rounded-2xl p-6 space-y-4 h-fit">
                <h3 className="font-display text-2xl font-bold text-white uppercase">
                  {memberForm.id ? "Edit Athlete" : "Register Athlete"}
                </h3>
                <input required aria-label="Athlete full name" placeholder="Full Name" value={memberForm.name} onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white" />
                <input required aria-label="Athlete phone number" placeholder="Phone Number" value={memberForm.phone} onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white" />
                <div className="grid grid-cols-2 gap-3">
                  <select aria-label="Athlete gender" value={memberForm.gender} onChange={(e) => setMemberForm({ ...memberForm, gender: e.target.value })} className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-white">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                  <input type="number" aria-label="Athlete age" placeholder="Age" value={memberForm.age} onChange={(e) => setMemberForm({ ...memberForm, age: e.target.value })} className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-white" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input type="number" aria-label="Athlete height in centimeters" placeholder="Height (cm)" value={memberForm.height} onChange={(e) => setMemberForm({ ...memberForm, height: e.target.value })} className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-white" />
                  <input type="number" aria-label="Athlete weight in kilograms" placeholder="Weight (kg)" value={memberForm.weight} onChange={(e) => setMemberForm({ ...memberForm, weight: e.target.value })} className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-sm text-white" />
                </div>
                <select required aria-label="Select membership tier" value={memberForm.planName} onChange={(e) => setMemberForm({ ...memberForm, planName: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white">
                  <option value="">Select Membership Tier</option>
                  {plans.map((p) => <option key={p.id} value={p.name}>{p.name} ({p.duration} mo - ₹{p.price})</option>)}
                  <option value="Iron Citizen">Iron Citizen (1 mo)</option>
                  <option value="Apex Beast">Apex Beast (1 mo)</option>
                  <option value="Kingdom Sovereign">Kingdom Sovereign (1 mo)</option>
                </select>
                <select aria-label="Assign coach" value={memberForm.trainerId} onChange={(e) => setMemberForm({ ...memberForm, trainerId: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white">
                  <option value="">Assign Vanguard Coach (Optional)</option>
                  {trainers.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.speciality})</option>)}
                </select>
                <div>
                  <label htmlFor="member-start-date" className="block font-mono text-[10px] text-zinc-400 uppercase mb-1">Start Date</label>
                  <input id="member-start-date" aria-label="Membership start date" type="date" value={memberForm.startDate} onChange={(e) => setMemberForm({ ...memberForm, startDate: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white" />
                </div>
                <button type="submit" className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-mono text-xs font-extrabold uppercase tracking-wider">
                  {memberForm.id ? "Update Athlete" : "Save Athlete to MySQL"}
                </button>
              </form>

              <div className="lg:col-span-8 bg-beast-card border border-zinc-800 rounded-2xl p-6 overflow-x-auto">
                <div className="flex flex-col sm:flex-row justify-between gap-3 mb-4">
                  <h3 className="font-display text-2xl font-bold text-white uppercase">Athlete Roster</h3>
                  <input aria-label="Search athletes" placeholder="Search name, phone, plan..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-xs text-white w-full sm:w-64" />
                </div>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 font-mono text-[11px] text-zinc-400 uppercase">
                      <th className="py-3 px-2">Athlete</th>
                      <th className="py-3 px-2">Tier</th>
                      <th className="py-3 px-2">Valid Until</th>
                      <th className="py-3 px-2">Status</th>
                      <th className="py-3 px-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 text-sm">
                    {filteredMembers.map((m) => {
                      const active = !m.endDate || m.endDate >= todayStr();
                      return (
                        <tr key={m.id} className="hover:bg-zinc-900/50">
                          <td className="py-3 px-2">
                            <div className="font-semibold text-white">{m.name}</div>
                            <div className="font-mono text-[11px] text-zinc-400">{m.phone}</div>
                          </td>
                          <td className="py-3 px-2 text-amber-400 font-medium">{m.planName || "—"}</td>
                          <td className="py-3 px-2 font-mono text-xs text-zinc-300">{m.endDate || "—"}</td>
                          <td className="py-3 px-2">
                            <span className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold uppercase ${active ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/15 text-red-400"}`}>
                              {active ? "ACTIVE" : "EXPIRED"}
                            </span>
                          </td>
                          <td className="py-3 px-2 flex gap-2">
                            <button type="button" onClick={() => setMemberForm({ ...m, trainerId: m.trainerId || "" })} className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 font-mono text-[10px] font-bold uppercase">Edit</button>
                            <button type="button" onClick={() => handleDeleteMember(m.id)} className="px-2.5 py-1 rounded bg-red-500/15 text-red-400 hover:bg-red-500 hover:text-white font-mono text-[10px] font-bold uppercase">Del</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: COACHES */}
          {adminTab === "trainers" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form onSubmit={handleSaveTrainer} className="lg:col-span-4 bg-beast-card border border-zinc-800 rounded-2xl p-6 space-y-4 h-fit">
                <h3 className="font-display text-2xl font-bold text-white uppercase">{trainerForm.id ? "Edit Coach" : "Add Vanguard Coach"}</h3>
                <input required aria-label="Coach name" placeholder="Coach Name" value={trainerForm.name} onChange={(e) => setTrainerForm({ ...trainerForm, name: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white" />
                <input required aria-label="Coach phone number" placeholder="Phone Number" value={trainerForm.phone} onChange={(e) => setTrainerForm({ ...trainerForm, phone: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white" />
                <input required aria-label="Coach speciality" placeholder="Speciality (e.g., Powerlifting, HYROX)" value={trainerForm.speciality} onChange={(e) => setTrainerForm({ ...trainerForm, speciality: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white" />
                <button type="submit" className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-mono text-xs font-extrabold uppercase tracking-wider">
                  {trainerForm.id ? "Update Coach" : "Save Coach"}
                </button>
              </form>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {trainers.map((t) => (
                  <div key={t.id} className="bg-beast-card border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between">
                    <div>
                      <span className="px-2.5 py-0.5 rounded bg-amber-500/15 text-amber-400 font-mono text-[10px] font-bold uppercase">{t.speciality}</span>
                      <h4 className="font-display text-2xl font-bold text-white uppercase mt-2">{t.name}</h4>
                      <p className="font-mono text-xs text-zinc-400 mt-1">{t.phone}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-zinc-800 flex gap-2">
                      <button type="button" onClick={() => setTrainerForm(t)} className="px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 font-mono text-[11px] font-bold uppercase">Edit</button>
                      <button type="button" onClick={() => handleDeleteTrainer(t.id)} className="px-3 py-1.5 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500 hover:text-white font-mono text-[11px] font-bold uppercase">Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: PLANS */}
          {adminTab === "plans" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form onSubmit={handleSavePlan} className="lg:col-span-4 bg-beast-card border border-zinc-800 rounded-2xl p-6 space-y-4 h-fit">
                <h3 className="font-display text-2xl font-bold text-white uppercase">Create Membership Tier</h3>
                <input required aria-label="Membership tier name" placeholder="Tier Name (e.g., Apex Beast)" value={planForm.name} onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white" />
                <input required aria-label="Duration in months" type="number" min="1" placeholder="Duration (Months)" value={planForm.duration} onChange={(e) => setPlanForm({ ...planForm, duration: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white" />
                <input required aria-label="Plan price in rupees" type="number" min="0" placeholder="Price (₹)" value={planForm.price} onChange={(e) => setPlanForm({ ...planForm, price: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white" />
                <button type="submit" className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-mono text-xs font-extrabold uppercase tracking-wider">
                  Add Tier to MySQL
                </button>
              </form>

              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
                {plans.map((p) => (
                  <div key={p.id} className="bg-beast-card border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="font-mono text-[10px] text-amber-400 uppercase">{p.duration} MONTH(S)</div>
                      <h4 className="font-display text-2xl font-bold text-white uppercase mt-1">{p.name}</h4>
                      <div className="font-display text-3xl font-bold text-amber-500 mt-3">₹{Number(p.price).toLocaleString()}</div>
                    </div>
                    <button type="button" onClick={() => handleDeletePlan(p.id)} className="mt-5 w-full py-2 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500 hover:text-white font-mono text-[11px] font-bold uppercase">
                      Delete Tier
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: LEDGER & RECEIPTS */}
          {adminTab === "payments" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <form onSubmit={handleRecordPayment} className="lg:col-span-4 bg-beast-card border border-zinc-800 rounded-2xl p-6 space-y-4 h-fit">
                <h3 className="font-display text-2xl font-bold text-white uppercase">Log Fee Payment</h3>
                <select required aria-label="Select athlete for payment" value={paymentForm.memberId} onChange={(e) => setPaymentForm({ ...paymentForm, memberId: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white">
                  <option value="">Select Athlete</option>
                  {members.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.planName || "No Plan"})</option>)}
                </select>
                <input required aria-label="Payment amount in rupees" type="number" placeholder="Amount (₹)" value={paymentForm.amount} onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white" />
                <select aria-label="Payment mode" value={paymentForm.mode} onChange={(e) => setPaymentForm({ ...paymentForm, mode: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white">
                  <option value="UPI">UPI / QR</option>
                  <option value="Card">Credit / Debit Card</option>
                  <option value="Cash">Cash</option>
                </select>
                <input aria-label="Payment date" type="date" value={paymentForm.paidOn} onChange={(e) => setPaymentForm({ ...paymentForm, paidOn: e.target.value })} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white" />
                <button type="submit" className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-mono text-xs font-extrabold uppercase tracking-wider">
                  Record Payment
                </button>
              </form>

              <div className="lg:col-span-8 bg-beast-card border border-zinc-800 rounded-2xl p-6 overflow-x-auto">
                <h3 className="font-display text-2xl font-bold text-white uppercase mb-4">Payment Ledger</h3>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 font-mono text-[11px] text-zinc-400 uppercase">
                      <th className="py-3 px-2">ID</th>
                      <th className="py-3 px-2">Athlete</th>
                      <th className="py-3 px-2">Amount</th>
                      <th className="py-3 px-2">Mode</th>
                      <th className="py-3 px-2">Date</th>
                      <th className="py-3 px-2">Invoice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 text-sm">
                    {payments.map((p) => (
                      <tr key={p.id}>
                        <td className="py-3 px-2 font-mono text-xs text-amber-400">#BK-{String(p.id).padStart(4, "0")}</td>
                        <td className="py-3 px-2 font-semibold text-white">{p.memberName}</td>
                        <td className="py-3 px-2 font-mono font-bold text-emerald-400">₹{Number(p.amount).toLocaleString()}</td>
                        <td className="py-3 px-2 font-mono text-xs text-zinc-400">{p.mode}</td>
                        <td className="py-3 px-2 font-mono text-xs text-zinc-400">{p.paidOn}</td>
                        <td className="py-3 px-2">
                          <button type="button" onClick={() => setReceiptPayment(p)} className="px-3 py-1 rounded bg-amber-500 text-zinc-950 font-mono text-[10px] font-extrabold uppercase">
                            Print PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      )}

      {/* ================================================================= */}
      {/* HOLOGRAPHIC 3D VIP KEYCARD FORGE MODAL                            */}
      {/* ================================================================= */}
      {keycardModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-beast-card border border-zinc-800 rounded-3xl max-w-lg w-full p-6 sm:p-8 relative shadow-[0_0_80px_rgba(245,158,11,0.2)]">
            <button type="button" onClick={() => setKeycardModal(null)} aria-label="Close keycard modal" title="Close" className="absolute top-5 right-5 p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 z-30">✕</button>

            {/* Live Holographic Keycard */}
            <div className="mb-6">
              <div className="holo-card molten-border relative w-full h-48 rounded-2xl border border-amber-500/40 p-5 flex flex-col justify-between overflow-hidden shadow-2xl select-none">
                <div className="holo-foil absolute inset-0 pointer-events-none" />
                <div className="scan-laser absolute left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_12px_#fbbf24] pointer-events-none" />

                <div className="relative z-10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-amber-500 flex items-center justify-center text-zinc-950 font-display font-bold text-sm">BK</div>
                    <span className="font-display text-sm font-bold tracking-widest text-white">BEAST KINGDOM</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 font-mono text-[10px] font-bold text-amber-300 uppercase">
                    {keycardModal.badge}
                  </span>
                </div>

                <div className="relative z-10">
                  <div className="font-mono text-[9px] text-zinc-400 uppercase tracking-widest">BIOMETRIC HOLDER</div>
                  <div className="font-display text-2xl font-bold text-white uppercase tracking-wide truncate mt-0.5">
                    {cardHolder.trim() ? cardHolder.toUpperCase() : "YOUR NAME HERE"}
                  </div>
                </div>

                <div className="relative z-10 flex items-end justify-between border-t border-zinc-800/80 pt-2.5">
                  <div>
                    <div className="font-mono text-[8px] text-zinc-500 uppercase">ACCESS KEY ID</div>
                    <div className="font-mono text-xs font-bold text-amber-400">{cardSerial}</div>
                  </div>
                  <div className="flex items-center gap-[2px] h-5 opacity-80">
                    <span className="w-[2px] h-full bg-amber-400" />
                    <span className="w-[1px] h-full bg-white" />
                    <span className="w-[3px] h-full bg-amber-500" />
                    <span className="w-[1px] h-full bg-zinc-400" />
                    <span className="w-[2px] h-full bg-white" />
                    <span className="w-[3px] h-full bg-amber-400" />
                    <span className="w-[2px] h-full bg-red-500" />
                  </div>
                </div>
              </div>
            </div>

            {!keycardSuccess ? (
              <div>
                <span className="font-mono text-amber-500 font-bold text-[11px] uppercase tracking-widest">Keycard Minting Terminal</span>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white uppercase mt-0.5">{keycardModal.title}</h3>

                <form onSubmit={handleMintKeycard} className="mt-4 space-y-3.5">
                  <div>
                    <label htmlFor="keycard-holder-name" className="block font-mono text-[11px] font-semibold text-zinc-400 uppercase mb-1">Athlete Full Name</label>
                    <input id="keycard-holder-name" aria-label="Athlete full name" type="text" required value={cardHolder} onChange={(e) => setCardHolder(e.target.value)} placeholder="Abhishek Sonawane" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label htmlFor="keycard-phone" className="block font-mono text-[11px] font-semibold text-zinc-400 uppercase mb-1">Mobile Number</label>
                      <input id="keycard-phone" aria-label="Athlete mobile number" type="tel" required value={cardPhone} onChange={(e) => setCardPhone(e.target.value)} placeholder="9423455266" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none" />
                    </div>
                    <div>
                      <label htmlFor="keycard-age" className="block font-mono text-[11px] font-semibold text-zinc-400 uppercase mb-1">Age</label>
                      <input id="keycard-age" aria-label="Athlete age" type="number" required value={cardAge} onChange={(e) => setCardAge(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:border-amber-500 focus:outline-none" />
                    </div>
                  </div>
                  <button type="submit" disabled={submittingKeycard} className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-mono text-xs font-extrabold uppercase tracking-wider shadow-lg shadow-amber-500/25 transition-all">
                    {submittingKeycard ? "MINTING KEYCARD..." : `Activate Biometric Keycard ${keycardModal.price > 0 ? `(₹${keycardModal.price.toLocaleString()})` : "(FREE)"}`}
                  </button>
                </form>
              </div>
            ) : (
              <div className="text-center py-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono text-xs font-bold uppercase mb-3">
                  ✓ BIOMETRIC KEYCARD ACTIVE {keycardSuccess.synced ? "• SYNCED TO MYSQL" : ""}
                </div>
                <h3 className="font-display text-2xl font-bold text-white uppercase">Access Granted</h3>
                <p className="text-zinc-300 text-sm mt-2 leading-relaxed">
                  Welcome to the Kingdom, <strong className="text-white">{keycardSuccess.name}</strong>. Your <strong className="text-amber-400">{keycardSuccess.plan}</strong> keycard (<strong className="font-mono text-amber-400">{keycardSuccess.serial}</strong>) is active at reception.
                </p>
                <button type="button" onClick={() => setKeycardModal(null)} className="mt-5 w-full py-3 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-mono text-xs font-bold uppercase tracking-wider">
                  Enter The Kingdom
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FACILITY SPECS MODAL */}
      {facilityModal && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="bg-beast-card border border-zinc-800 rounded-3xl max-w-md w-full p-6 sm:p-8 relative shadow-2xl">
            <button type="button" onClick={() => setFacilityModal(null)} aria-label="Close equipment modal" title="Close" className="absolute top-5 right-5 p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800">✕</button>
            <span className="font-mono text-amber-500 font-bold text-xs uppercase tracking-widest">Equipment Telemetry</span>
            <h3 className="font-display text-2xl font-bold text-white uppercase mt-1">{facilityModal.title}</h3>
            <p className="text-zinc-300 text-sm mt-4 leading-relaxed">{facilityModal.specs}</p>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => { const t = facilityModal.title; setFacilityModal(null); openKeycard(`Arena Tour: ${t}`, "ARENA TOUR", "Arena Tour", 0, 0); }} className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-mono text-xs font-extrabold uppercase tracking-wider">
                Book Arena Tour
              </button>
              <button type="button" onClick={() => setFacilityModal(null)} className="px-5 py-3 rounded-xl bg-zinc-900 text-zinc-300 border border-zinc-800 font-mono text-xs font-bold uppercase tracking-wider">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE RECEIPT MODAL */}
      {receiptPayment && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div id="printable-receipt" className="bg-white text-zinc-900 rounded-2xl max-w-md w-full p-8 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-200 pb-4">
              <div>
                <h2 className="font-display text-2xl font-bold uppercase tracking-wider">BEAST KINGDOM</h2>
                <p className="font-mono text-[10px] text-zinc-500 uppercase">OFFICIAL MEMBERSHIP INVOICE</p>
              </div>
              <span className="font-mono text-xs font-bold px-2.5 py-1 bg-zinc-900 text-amber-400 rounded">
                #BK-{String(receiptPayment.id).padStart(4, "0")}
              </span>
            </div>
            <div className="py-5 space-y-2.5 text-sm border-b border-zinc-200">
              <div className="flex justify-between"><span className="text-zinc-500">Athlete:</span><strong>{receiptPayment.memberName}</strong></div>
              <div className="flex justify-between"><span className="text-zinc-500">Membership Tier:</span><strong>{receiptPayment.planName}</strong></div>
              <div className="flex justify-between"><span className="text-zinc-500">Payment Mode:</span><span>{receiptPayment.mode}</span></div>
              <div className="flex justify-between"><span className="text-zinc-500">Date Paid:</span><span>{receiptPayment.paidOn}</span></div>
            </div>
            <div className="py-4 flex justify-between items-center text-lg font-bold">
              <span>TOTAL PAID</span>
              <span className="font-mono text-xl">₹{Number(receiptPayment.amount).toLocaleString()}</span>
            </div>
            <div className="mt-4 flex gap-3">
              <button type="button" onClick={() => window.print()} className="flex-1 py-3 rounded-xl bg-zinc-900 text-amber-400 font-mono text-xs font-bold uppercase">
                Print / Save PDF
              </button>
              <button type="button" onClick={() => setReceiptPayment(null)} className="px-4 py-3 rounded-xl bg-zinc-200 text-zinc-800 font-mono text-xs font-bold uppercase">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);