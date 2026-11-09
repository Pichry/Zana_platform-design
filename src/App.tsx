import { useEffect, useMemo, useState } from "react";
import { ImageSearch, type SelectedImage } from "./ImageSearch";

type Role = "customer" | "rider" | "admin";
type CustomerScreen =
  | "splash"
  | "welcome"
  | "auth"
  | "home"
  | "ride"
  | "shop"
  | "package"
  | "tracking"
  | "payment"
  | "profile"
  | "orders"
  | "orderDetail"
  | "activity";
type RiderScreen = "dashboard" | "request" | "shopping" | "earnings" | "profile";
type Order = {
  id: string;
  service: "ride" | "shop" | "package";
  title: string;
  route: string;
  date: string;
  price: string;
  status: "active" | "completed" | "cancelled";
  statusLabel: string;
};
type ShopProduct = {
  id: number;
  name: string;
  category?: string;
  qty: number;
  unit: string;
  image?: string;
  imageSource?: string;
  imageAttribution?: string;
  brand?: string;
  price?: number;
  note?: string;
};

const SHOP_UNITS = ["kg", "g", "litres", "packets", "pieces", "bottles"];

const INITIAL_SHOP_LIST: ShopProduct[] = [
  {
    id: 1,
    name: "Fresh milk",
    category: "Dairy",
    qty: 2,
    unit: "packets",
    brand: "Inyange",
    price: 2400,
    image:
      "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=160&h=160&fit=crop&q=70",
  },
  {
    id: 2,
    name: "Bread",
    category: "Bakery",
    qty: 1,
    unit: "loaf",
    brand: "Istar Bakery",
    price: 1500,
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=160&h=160&fit=crop&q=70",
  },
  {
    id: 3,
    name: "Eggs",
    category: "Dairy & Eggs",
    qty: 1,
    unit: "tray",
    price: 3200,
    image:
      "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=160&h=160&fit=crop&q=70",
  },
  {
    id: 4,
    name: "Cooking oil",
    category: "Pantry",
    qty: 2,
    unit: "litres",
    brand: "Golden Fry",
    price: 5600,
    image:
      "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=160&h=160&fit=crop&q=70",
  },
  {
    id: 5,
    name: "Rice",
    category: "Pantry",
    qty: 5,
    unit: "kg",
    brand: "Super Grain",
    price: 7000,
    image:
      "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=160&h=160&fit=crop&q=70",
  },
  {
    id: 6,
    name: "Tomatoes",
    category: "Vegetables",
    qty: 1,
    unit: "kg",
    price: 1200,
    image:
      "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=160&h=160&fit=crop&q=70",
  },
  {
    id: 7,
    name: "Bananas",
    category: "Fruits",
    qty: 1,
    unit: "bunch",
    price: 1000,
    image:
      "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=160&h=160&fit=crop&q=70",
  },
  {
    id: 8,
    name: "Sugar",
    category: "Pantry",
    qty: 2,
    unit: "kg",
    price: 2000,
    image:
      "https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=160&h=160&fit=crop&q=70",
  },
];

const riderPhoto =
  "https://images.unsplash.com/photo-1641295437743-2ea0b8453392?crop=faces&fit=crop&w=240&h=240&q=85";
const cityPhoto =
  "https://images.unsplash.com/photo-1682773083909-75b493f34ffe?crop=entropy&fit=crop&w=1200&h=700&q=85";

const icons: Record<string, string> = {
  home: "M3 11.5 12 4l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1v-9.5Z",
  orders: "M6 3h12v18H6z M9 8h6M9 12h6M9 16h4",
  activity: "M4 13h4l2-6 4 10 2-4h4",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7 9a7 7 0 0 0-14 0",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4",
  pin: "M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z M12 7v6m-3-3h6",
  arrow: "M5 12h14m-5-5 5 5-5 5",
  back: "m15 18-6-6 6-6",
  bike: "M5 17a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm14 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM5 14h5l3-7h3m-7 3h7l3 4M7 7h4",
  bag: "M6 8h12l1 13H5L6 8Zm3 0a3 3 0 0 1 6 0",
  box: "m4 7 8-4 8 4-8 4-8-4Zm0 0v10l8 4 8-4V7M12 11v10",
  star: "m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z",
  phone:
    "M7 3h3l1.2 5-2 1.2a15 15 0 0 0 5.6 5.6l1.2-2 5 1.2v3a4 4 0 0 1-4 4C9.3 21 3 14.7 3 7a4 4 0 0 1 4-4Z",
  chat: "M21 12a8 8 0 0 1-8 8H6l-4 2 1.5-5A9 9 0 1 1 21 12Z",
  wallet: "M4 6h16v14H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h13v2m0 5h5v5h-5a2.5 2.5 0 0 1 0-5Z",
  chart: "M4 20V10m6 10V4m6 16v-7m5 7H2",
  check: "m5 12 4 4L19 6",
  plus: "M12 5v14M5 12h14",
  menu: "M4 7h16M4 12h16M4 17h16",
  search: "m21 21-4.3-4.3m2.3-5.2a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  settings:
    "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z M19.4 15a2 2 0 0 0 .4 2.2l.1.1-2.6 2.6-.1-.1a2 2 0 0 0-2.2-.4 2 2 0 0 0-1.2 1.8V21h-3.6v-.2A2 2 0 0 0 9 19a2 2 0 0 0-2.2.4l-.1.1-2.6-2.6.1-.1A2 2 0 0 0 4.6 15a2 2 0 0 0-1.8-1.2H2v-3.6h.8A2 2 0 0 0 4.6 9a2 2 0 0 0-.4-2.2l-.1-.1 2.6-2.6.1.1A2 2 0 0 0 9 4.6a2 2 0 0 0 1.2-1.8V2h3.6v.8A2 2 0 0 0 15 4.6a2 2 0 0 0 2.2-.4l.1-.1 2.6 2.6-.1.1A2 2 0 0 0 19.4 9a2 2 0 0 0 1.8 1.2h.8v3.6h-.8a2 2 0 0 0-1.8 1.2Z",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  alert:
    "M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0ZM12 9v4M12 17h.01",
  lock: "M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2ZM7 11V7a5 5 0 0 1 10 0v4",
  mail: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM22 6l-10 7L2 6",
  moon: "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z",
  globe: "M12 2a10 10 0 1 0 .001 0ZM2 12h20M12 2c2.5 2.5 4 6 4 10s-1.5 7.5-4 10c-2.5-2.5-4-6-4-10s1.5-7.5 4-10Z",
  inbox:
    "M4 4h16l3 8v6a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2v-6l3-8ZM1 12h6a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2h6",
  image:
    "M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM8 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm-5 8 6-6 4 4 4-5 5 7",
};

export function Icon({
  name,
  size = 22,
  stroke = 1.8,
}: {
  name: string;
  size?: number;
  stroke?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name] || icons.more} />
    </svg>
  );
}

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="logo-wrap">
      <div className="logo-mark">
        <svg viewBox="0 0 32 32">
          <path d="M6 23c1-7 3-11 8-16l4 6 8-2-7 7 4 7-9-4-8 2Z" fill="currentColor" />
          <circle cx="9" cy="23" r="3" fill="#172D46" />
          <circle cx="23" cy="24" r="3" fill="#172D46" />
        </svg>
      </div>
      {!compact && (
        <div>
          <strong>Motari</strong>
          <span>Wawe</span>
        </div>
      )}
    </div>
  );
}

function RoleSwitch({ role, setRole }: { role: Role; setRole: (r: Role) => void }) {
  return (
    <div className="role-switch" aria-label="Prototype mode">
      {(["customer", "rider", "admin"] as Role[]).map((r) => (
        <button key={r} className={role === r ? "active" : ""} onClick={() => setRole(r)}>
          {r}
        </button>
      ))}
    </div>
  );
}

function MapView({
  tracking = false,
  operational = false,
  hideControls = false,
}: {
  tracking?: boolean;
  operational?: boolean;
  hideControls?: boolean;
}) {
  return (
    <div
      className={`map ${operational ? "operational-map" : ""}`}
      aria-label="Interactive Kigali map"
    >
      <div className="road road-a" />
      <div className="road road-b" />
      <div className="road road-c" />
      <div className="road road-d" />
      <span className="map-label label-a">Kimihurura</span>
      <span className="map-label label-b">Remera</span>
      <span className="map-label label-c">Kacyiru</span>
      <div className="map-water" />
      {(operational ? [1, 2, 3, 4, 5, 6, 7, 8] : [1, 2, 3]).map((n) => (
        <div key={n} className={`map-pin pin-${n}`}>
          <Icon name="bike" size={operational ? 13 : 16} />
          {n === 1 && !operational && <span>3 min</span>}
        </div>
      ))}
      {tracking && (
        <>
          <div className="route-line" />
          <div className="customer-pin">
            <span />
          </div>
        </>
      )}
      {!hideControls && (
        <div className="map-controls">
          <button>
            <Icon name="plus" size={17} />
          </button>
          <button>−</button>
        </div>
      )}
    </div>
  );
}

function Avatar({ small = false }: { small?: boolean }) {
  return (
    <img className={`avatar ${small ? "small" : ""}`} src={riderPhoto} alt="Rider Jean Claude" />
  );
}

function BottomNav({
  active,
  onChange,
}: {
  active: string;
  onChange: (s: CustomerScreen) => void;
}) {
  const items: [string, string, CustomerScreen][] = [
    ["home", "Home", "home"],
    ["orders", "My orders", "orders"],
    ["activity", "Activity", "activity"],
    ["user", "Profile", "profile"],
  ];
  return (
    <nav className="bottom-nav">
      {items.map(([icon, label, target]) => (
        <button
          key={label}
          className={active === icon ? "active" : ""}
          onClick={() => onChange(target)}
        >
          <Icon name={icon} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

function ServiceCard({
  type,
  title,
  subtitle,
  onClick,
}: {
  type: string;
  title: string;
  subtitle: string;
  onClick: () => void;
}) {
  return (
    <button className={`service-card ${type}`} onClick={onClick}>
      <span className="service-icon">
        <Icon name={type === "ride" ? "bike" : type === "shop" ? "bag" : "box"} size={26} />
      </span>
      <strong>{title}</strong>
      <small>{subtitle}</small>
      <span className="round-arrow">
        <Icon name="arrow" size={16} />
      </span>
    </button>
  );
}

function PageHeader({ title, back, action }: { title: string; back: () => void; action?: string }) {
  return (
    <header className="page-header">
      <button className="icon-button" onClick={back}>
        <Icon name="back" />
      </button>
      <strong>{title}</strong>
      <button className="text-action">{action || "Help"}</button>
    </header>
  );
}

function CustomerHome({ navigate }: { navigate: (s: CustomerScreen) => void }) {
  const [dismissed, setDismissed] = useState(false);
  const tasks = [
    { label: "Verify your phone number", done: true, onClick: undefined },
    { label: "Add a payment method", done: false, onClick: () => navigate("profile") },
    { label: "Save your home address", done: false, onClick: () => navigate("profile") },
  ];
  const doneCount = tasks.filter((t) => t.done).length;
  return (
    <div className="mobile-page home-page">
      <div className="home-hero">
        <div className="mobile-top">
          <button
            className="brand-button"
            onClick={() => navigate("splash")}
            aria-label="View welcome experience"
          >
            <Logo />
          </button>
          <button className="notification">
            <Icon name="bell" />
            <i />
          </button>
        </div>
        <div className="greeting">
          <div>
            <span>Muraho, Aline</span>
            <h1>
              Where can we help
              <br />
              you today?
            </h1>
          </div>
          <img
            src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?crop=faces&fit=crop&w=160&h=160&q=85"
            alt="Aline's profile"
          />
        </div>
        <button className="location-search">
          <span className="pin-dot">
            <Icon name="pin" size={19} />
          </span>
          <span>
            <small>Your current location</small>
            <strong>KG 176 St, Kimihurura</strong>
          </span>
          <Icon name="arrow" size={18} />
        </button>
      </div>
      <main className="home-content">
        {!dismissed && (
          <div className="setup-checklist">
            <button
              className="setup-close"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss setup checklist"
            >
              <Icon name="plus" size={14} />
            </button>
            <div className="setup-checklist-head">
              <h3>Finish setting up your account</h3>
              <p>
                {doneCount} of {tasks.length} done
              </p>
            </div>
            <div className="setup-progress">
              <i style={{ width: `${(doneCount / tasks.length) * 100}%` }} />
            </div>
            <div className="setup-tasks">
              {tasks.map((t) => (
                <button
                  key={t.label}
                  className={`setup-task ${t.done ? "done" : ""}`}
                  onClick={t.onClick}
                  disabled={t.done}
                >
                  <span className="setup-check">{t.done && <Icon name="check" size={12} />}</span>
                  <span>{t.label}</span>
                  {!t.done && <Icon name="arrow" size={14} />}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="section-title">
          <div>
            <span>CHOOSE A SERVICE</span>
            <h2>What do you need?</h2>
          </div>
          <small>Quick & reliable</small>
        </div>
        <div className="service-grid">
          <ServiceCard
            type="ride"
            title="Ride with moto"
            subtitle="Get there faster"
            onClick={() => navigate("ride")}
          />
          <ServiceCard
            type="shop"
            title="Shop for me"
            subtitle="We shop, you relax"
            onClick={() => navigate("shop")}
          />
          <ServiceCard
            type="package"
            title="Send a package"
            subtitle="Safe doorstep delivery"
            onClick={() => navigate("package")}
          />
        </div>
        <div className="map-card">
          <div className="card-heading">
            <div>
              <h3>Motari near you</h3>
              <p>12 verified riders available</p>
            </div>
            <button onClick={() => navigate("ride")}>View map</button>
          </div>
          <MapView />
          <div className="rider-mini">
            <Avatar small />
            <div>
              <strong>Jean Claude</strong>
              <span>
                <Icon name="star" size={13} /> 4.9 · TVS Victor
              </span>
            </div>
            <b>3 min</b>
          </div>
        </div>
        <button className="promo" onClick={() => navigate("shop")}>
          <div>
            <span>FIRST ERRAND</span>
            <h3>
              Save 30% on
              <br />
              your first shop
            </h3>
            <p>
              Use code <b>MURAHO</b>
            </p>
          </div>
          <div className="promo-art">
            <Icon name="bag" size={52} />
            <i>30%</i>
          </div>
        </button>
        <div className="recent-row">
          <h3>Recent activity</h3>
          <button>See all</button>
        </div>
        <div className="activity-card">
          <span className="status-icon">
            <Icon name="check" />
          </span>
          <div>
            <strong>Package to Kicukiro</strong>
            <small>Delivered today at 10:42</small>
          </div>
          <b>2,400 RWF</b>
        </div>
      </main>
    </div>
  );
}

function SplashScreen({ navigate }: { navigate: (s: CustomerScreen) => void }) {
  return (
    <button className="splash-page" onClick={() => navigate("welcome")}>
      <div className="splash-visual">
        <div className="splash-ring" />
        <div className="splash-ring splash-ring-2" />
        <div className="splash-badge">
          <Icon name="bike" size={54} stroke={1.3} />
        </div>
      </div>
      <Logo />
      <p className="splash-slogan">Your ride. Your errands. Your convenience.</p>
      <span className="splash-hint">Tap anywhere to continue</span>
    </button>
  );
}

function CustomerWelcome({ navigate }: { navigate: (s: CustomerScreen) => void }) {
  const [slide, setSlide] = useState(0);
  const slides = [
    {
      kicker: "YOUR CITY, WITHIN REACH",
      title: "Find a nearby moto",
      body: "Connect with verified motari around you and move through Kigali with confidence.",
      icon: "bike",
    },
    {
      kicker: "YOUR PERSONAL SHOPPER",
      title: "Shop without stepping out",
      body: "Share your list and a trusted motari will purchase and deliver everything you need.",
      icon: "bag",
    },
    {
      kicker: "DOOR TO DOOR",
      title: "Send anything, simply",
      body: "Documents, parcels and essentials—tracked from pickup to a safe handoff.",
      icon: "box",
    },
  ];
  const item = slides[slide];
  return (
    <div className="mobile-page welcome-page">
      <header>
        <Logo />
        <button onClick={() => navigate("home")}>Skip</button>
      </header>
      <div className="welcome-visual">
        <div className="welcome-sun" />
        <div className="welcome-road">
          <span />
        </div>
        <div className="welcome-bike">
          <Icon name={item.icon} size={68} stroke={1.35} />
        </div>
        <div className="welcome-city">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      </div>
      <section>
        <span>{item.kicker}</span>
        <h1>{item.title}</h1>
        <p>{item.body}</p>
        <div className="slide-dots">
          {slides.map((_, i) => (
            <button key={i} className={slide === i ? "active" : ""} onClick={() => setSlide(i)} />
          ))}
        </div>
      </section>
      <div className="welcome-actions">
        <button
          className="primary-button"
          onClick={() => (slide < 2 ? setSlide(slide + 1) : navigate("auth"))}
        >
          {slide < 2 ? "Continue" : "Get started"} <Icon name="arrow" size={18} />
        </button>
        <small>Your ride. Your errands. Your convenience.</small>
      </div>
    </div>
  );
}

function AuthScreen({ navigate }: { navigate: (s: CustomerScreen) => void }) {
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [step, setStep] = useState<"phone" | "otp" | "profile" | "newPassword">("phone");
  const [recovering, setRecovering] = useState(false);

  const back = () => {
    if (step === "otp") return setStep("phone");
    if (step === "profile" || step === "newPassword") return setStep("otp");
    navigate("welcome");
  };

  const headerCopy =
    step === "phone"
      ? mode === "signup"
        ? {
            title: "Welcome to Motari Wawe",
            kicker: "CREATE YOUR ACCOUNT",
            h1: "Let’s get you moving.",
            p: "Tell us a bit about you, then continue with your phone.",
          }
        : {
            title: "Welcome back",
            kicker: "LOG IN",
            h1: "Good to see you again.",
            p: "Enter your phone number to continue.",
          }
      : step === "otp"
        ? recovering
          ? {
              title: "Reset your password",
              kicker: "ACCOUNT RECOVERY",
              h1: "Enter the code we sent.",
              p: "We texted a reset code to +250 788 019 821.",
            }
          : {
              title: mode === "signup" ? "Verify your number" : "Confirm it’s you",
              kicker: "ONE LAST STEP",
              h1: "Enter the code we sent.",
              p: "A 4-digit code was sent to +250 788 019 821.",
            }
        : step === "profile"
          ? {
              title: "Almost there",
              kicker: "FINISH YOUR PROFILE",
              h1: "Just a few more details.",
              p: "Add an email and create a password to secure your account.",
            }
          : {
              title: "New password",
              kicker: "ACCOUNT RECOVERY",
              h1: "Choose a new password.",
              p: "Use at least 6 characters — you’ll use this to log in next time.",
            };

  return (
    <div className="mobile-page auth-page">
      <PageHeader title={headerCopy.title} back={back} />
      <div className="auth-hero">
        <Logo />
        <span>{headerCopy.kicker}</span>
        <h1>{headerCopy.h1}</h1>
        <p>{headerCopy.p}</p>
      </div>
      <section className="auth-card">
        {step === "phone" ? (
          <>
            <div className="order-tabs auth-tabs">
              <button className={mode === "signup" ? "active" : ""} onClick={() => setMode("signup")}>
                Create account
              </button>
              <button className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>
                Log in
              </button>
            </div>
            {mode === "signup" && (
              <>
                <div className="account-selector">
                  <button className="active">
                    <Icon name="user" />
                    <span>
                      <b>Customer</b>
                      <small>Ride, shop and send</small>
                    </span>
                  </button>
                  <button>
                    <Icon name="bike" />
                    <span>
                      <b>Motari</b>
                      <small>Earn on your moto</small>
                    </span>
                  </button>
                </div>
                <label className="field">
                  <span>Full name</span>
                  <input defaultValue="Aline Uwase" placeholder="Your full name" />
                </label>
              </>
            )}
            <label className="phone-field">
              <span>Phone number</span>
              <div>
                <b>RW +250</b>
                <input defaultValue="788 019 821" />
              </div>
            </label>
            {mode === "login" && (
              <>
                <label className="field">
                  <span>Password</span>
                  <input type="password" placeholder="Enter your password" />
                </label>
                <button
                  className="auth-inline-link"
                  onClick={() => {
                    setRecovering(true);
                    setStep("otp");
                  }}
                >
                  Forgot password?
                </button>
              </>
            )}
            <button
              className="primary-button"
              onClick={() => (mode === "login" ? navigate("home") : setStep("otp"))}
            >
              {mode === "signup" ? "Continue with phone" : "Log in"} <Icon name="arrow" size={18} />
            </button>
            {mode === "login" && (
              <button
                className="resend"
                onClick={() => {
                  setRecovering(false);
                  setStep("otp");
                }}
              >
                Or <b>log in with an SMS code</b> instead
              </button>
            )}
            <div className="auth-divider">
              <i />
              <span>or</span>
              <i />
            </div>
            <button className="google-button">
              <b>G</b> Continue with Google
            </button>
            <p className="terms">
              By continuing, you agree to our Terms of Service and Privacy Policy.
            </p>
          </>
        ) : step === "otp" ? (
          <>
            <div className="otp-row">
              {[6, 2, 4, 8].map((n, i) => (
                <input key={i} defaultValue={n} aria-label={`OTP digit ${i + 1}`} />
              ))}
            </div>
            <button
              className="primary-button"
              onClick={() => {
                if (mode === "signup") setStep("profile");
                else if (recovering) setStep("newPassword");
                else navigate("home");
              }}
            >
              Verify & continue <Icon name="check" size={18} />
            </button>
            <button className="resend">
              Didn’t receive it? <b>Resend in 00:24</b>
            </button>
          </>
        ) : step === "profile" ? (
          <>
            <label className="field">
              <span>Email (optional)</span>
              <input type="email" placeholder="you@email.com" />
            </label>
            <label className="field">
              <span>Create password</span>
              <input type="password" placeholder="At least 6 characters" />
            </label>
            <button className="primary-button" onClick={() => navigate("home")}>
              Finish sign up <Icon name="check" size={18} />
            </button>
          </>
        ) : (
          <>
            <label className="field">
              <span>New password</span>
              <input type="password" placeholder="At least 6 characters" />
            </label>
            <label className="field">
              <span>Confirm password</span>
              <input type="password" placeholder="Re-enter password" />
            </label>
            <button className="primary-button" onClick={() => navigate("home")}>
              Reset password & log in <Icon name="check" size={18} />
            </button>
          </>
        )}
      </section>
    </div>
  );
}

function RideScreen({ navigate }: { navigate: (s: CustomerScreen) => void }) {
  const [matching, setMatching] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setMatching(false), 1100);
    return () => clearTimeout(t);
  }, []);
  return (
    <div className="mobile-page flow-page">
      <PageHeader title="Find a motari" back={() => navigate("home")} />
      <div className="ride-map">
        <MapView tracking />
        <div className="map-search-card">
          <label>
            <i className="dot orange" />
            <span>
              <small>Pickup</small>
              <input defaultValue="KG 176 St, Kimihurura" />
            </span>
          </label>
          <div className="input-divider" />
          <label>
            <i className="dot navy" />
            <span>
              <small>Where to?</small>
              <input defaultValue="Kigali City Centre" />
            </span>
          </label>
        </div>
      </div>
      <div className="ride-sheet">
        <div className="sheet-handle" />
        {matching ? (
          <div className="matching-state">
            <div className="matching-spinner" />
            <h2>Finding your motari…</h2>
            <p>Checking 3 verified riders nearby in Kimihurura.</p>
          </div>
        ) : (
          <>
            <div className="card-heading">
              <div>
                <h2>Choose your motari</h2>
                <p>3 riders nearby</p>
              </div>
              <span className="success-badge">Live</span>
            </div>
            <div className="selected-rider">
              <Avatar />
              <div className="rider-info">
                <strong>Jean Claude N.</strong>
                <span>
                  <Icon name="star" size={14} /> 4.9 <b>·</b> 248 trips
                </span>
                <small>TVS Victor · RE 438 M</small>
              </div>
              <div className="eta">
                <b>3 min</b>
                <small>away</small>
              </div>
            </div>
            <div className="fare-row">
              <span>
                <small>Estimated fare</small>
                <strong>3,200 RWF</strong>
              </span>
              <span>
                <small>Estimated time</small>
                <strong>18 min</strong>
              </span>
            </div>
            <button className="primary-button" onClick={() => navigate("tracking")}>
              Request Jean Claude <Icon name="arrow" size={19} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value?: string;
  placeholder?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {onChange ? (
        <input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input defaultValue={value} placeholder={placeholder} />
      )}
    </label>
  );
}

function ShopScreen({ navigate }: { navigate: (s: CustomerScreen) => void }) {
  const [products, setProducts] = useState<ShopProduct[]>(INITIAL_SHOP_LIST);
  const [shopQuery, setShopQuery] = useState("Simba Supermarket, Kimihurura");
  const [shopChoice, setShopChoice] = useState("Simba Supermarket");
  const [budget, setBudget] = useState("25000");
  const [instructions, setInstructions] = useState(
    "Please choose fresh tomatoes and check the expiry date on milk.",
  );
  const [showAdd, setShowAdd] = useState(false);
  const [draft, setDraft] = useState<{
    name: string;
    qty: string;
    unit: string;
    brand: string;
    note: string;
    image: SelectedImage | null;
  }>({ name: "", qty: "1", unit: "pieces", brand: "", note: "", image: null });
  const [editingImageId, setEditingImageId] = useState<number | null>(null);

  const updateQty = (id: number, delta: number) => {
    setProducts(products.map((p) => (p.id === id ? { ...p, qty: Math.max(1, p.qty + delta) } : p)));
  };
  const removeProduct = (id: number) => setProducts(products.filter((p) => p.id !== id));
  const setProductImage = (id: number, image: SelectedImage | null) => {
    setProducts(
      products.map((p) =>
        p.id === id
          ? {
              ...p,
              image: image?.url,
              imageSource: image?.source,
              imageAttribution: image?.attribution,
            }
          : p,
      ),
    );
  };
  const addProduct = () => {
    if (!draft.name.trim()) return;
    setProducts([
      ...products,
      {
        id: Date.now(),
        name: draft.name.trim(),
        qty: Math.max(1, Number(draft.qty) || 1),
        unit: draft.unit,
        brand: draft.brand.trim() || undefined,
        note: draft.note.trim() || undefined,
        image: draft.image?.url,
        imageSource: draft.image?.source,
        imageAttribution: draft.image?.attribution,
      },
    ]);
    setDraft({ name: "", qty: "1", unit: "pieces", brand: "", note: "", image: null });
    setShowAdd(false);
  };

  const listTotal = products.reduce((s, p) => s + (p.price || 0), 0);
  const budgetNum = Number(budget) || 0;
  const deliveryFee = 2200;
  const serviceFee = 800;
  const grandTotal = budgetNum + deliveryFee + serviceFee;

  return (
    <div className="mobile-page form-page">
      <PageHeader title="Shop for Me" back={() => navigate("home")} action="How it works" />
      <div className="feature-intro">
        <div className="intro-icon">
          <Icon name="bag" size={30} />
        </div>
        <div>
          <span>YOUR PERSONAL SHOPPER</span>
          <h1>What should we get?</h1>
          <p>Your shopping, delivered to your door.</p>
        </div>
      </div>

      <section className="form-section">
        <div className="form-title">
          <div>
            <b>1</b>
            <h3>Where should we shop?</h3>
          </div>
        </div>
        <label className="field">
          <span>Search or enter shop name</span>
          <input
            value={shopQuery}
            onChange={(e) => setShopQuery(e.target.value)}
            placeholder="e.g. Simba Supermarket, Kimironko Market"
          />
        </label>
        <div className="category-row scroll">
          {["Simba Supermarket", "Kimironko Market", "La Galette Bakery", "Any nearby shop"].map(
            (loc) => (
              <button
                key={loc}
                className={shopChoice === loc ? "active" : ""}
                onClick={() => {
                  setShopChoice(loc);
                  setShopQuery(loc === "Any nearby shop" ? "" : loc);
                }}
              >
                {loc}
              </button>
            ),
          )}
        </div>
      </section>

      <section className="form-section">
        <div className="form-title">
          <div>
            <b>2</b>
            <h3>Your shopping list</h3>
          </div>
          <span className="item-count">{products.length} items</span>
        </div>
        <div className="shop-product-list">
          {products.map((p) => (
            <div className="shop-product-card-wrap" key={p.id}>
              <div className="shop-product-card">
                <button
                  className="shop-remove"
                  onClick={() => removeProduct(p.id)}
                  aria-label={`Remove ${p.name}`}
                >
                  <Icon name="plus" size={11} />
                </button>
                {p.image ? (
                  <img className="shop-product-thumb" src={p.image} alt={p.name} />
                ) : (
                  <span className="shop-product-thumb placeholder">
                    <Icon name="bag" size={20} />
                  </span>
                )}
                <div className="shop-product-info">
                  <b>{p.name}</b>
                  <small>
                    {[p.category, p.brand].filter(Boolean).join(" · ") || "Added by you"}
                  </small>
                  {p.note && <small className="shop-product-note">“{p.note}”</small>}
                  {p.price != null && (
                    <span className="shop-product-price">~{p.price.toLocaleString()} RWF</span>
                  )}
                  <button
                    type="button"
                    className="shop-edit-image"
                    onClick={() => setEditingImageId(editingImageId === p.id ? null : p.id)}
                  >
                    {p.image ? "Change photo" : "Add photo"}
                  </button>
                </div>
                <div className="shop-qty-stepper">
                  <button onClick={() => updateQty(p.id, -1)} aria-label={`Decrease ${p.name}`}>
                    −
                  </button>
                  <span>
                    {p.qty} <em>{p.unit}</em>
                  </span>
                  <button onClick={() => updateQty(p.id, 1)} aria-label={`Increase ${p.name}`}>
                    <Icon name="plus" size={11} />
                  </button>
                </div>
              </div>
              {editingImageId === p.id && (
                <div className="shop-edit-image-panel">
                  <ImageSearch
                    query={p.name}
                    selected={
                      p.image
                        ? {
                            url: p.image,
                            source: (p.imageSource as SelectedImage["source"]) ?? "Current photo",
                            attribution: p.imageAttribution,
                          }
                        : null
                    }
                    onChange={(img) => {
                      setProductImage(p.id, img);
                      if (img) setEditingImageId(null);
                    }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {showAdd ? (
          <div className="add-product-form">
            <Field
              label="Product name"
              value={draft.name}
              placeholder="e.g. Peanut butter"
              onChange={(v) => setDraft({ ...draft, name: v })}
            />
            <div className="two-cols">
              <label className="field">
                <span>Quantity</span>
                <input
                  type="number"
                  min={1}
                  value={draft.qty}
                  onChange={(e) => setDraft({ ...draft, qty: e.target.value })}
                />
              </label>
              <Field
                label="Preferred brand (optional)"
                value={draft.brand}
                placeholder="Any brand"
                onChange={(v) => setDraft({ ...draft, brand: v })}
              />
            </div>
            <div className="category-row scroll">
              {SHOP_UNITS.map((u) => (
                <button
                  key={u}
                  className={draft.unit === u ? "active" : ""}
                  onClick={() => setDraft({ ...draft, unit: u })}
                >
                  {u}
                </button>
              ))}
            </div>
            <ImageSearch
              query={draft.name}
              selected={draft.image}
              onChange={(img) => setDraft({ ...draft, image: img })}
            />
            <label className="field">
              <span>Instructions for this item (optional)</span>
              <textarea
                value={draft.note}
                onChange={(e) => setDraft({ ...draft, note: e.target.value })}
                placeholder="e.g. Get the smallest size available"
              />
            </label>
            <div className="detail-actions">
              <button className="secondary-button" onClick={() => setShowAdd(false)}>
                Cancel
              </button>
              <button className="primary-button" onClick={addProduct}>
                Add to list <Icon name="plus" size={16} />
              </button>
            </div>
          </div>
        ) : (
          <button className="upload add-another" onClick={() => setShowAdd(true)}>
            <Icon name="plus" />
            <span>
              <b>Add another item</b>
              <small>Add any product manually, no catalogue needed</small>
            </span>
          </button>
        )}
      </section>

      <div className="budget-card">
        <span>SHOPPING BUDGET</span>
        <h3>Your shopping budget</h3>
        <label className="budget-input-row">
          <b>RWF</b>
          <input
            inputMode="numeric"
            value={budget}
            onChange={(e) => setBudget(e.target.value.replace(/[^0-9]/g, ""))}
          />
        </label>
        <p className="budget-hint">Set the maximum amount you want the rider to spend.</p>
        <div className="budget-estimate">
          <span>Estimated cost of your list</span>
          <b>{listTotal.toLocaleString()} RWF</b>
        </div>
      </div>
      <p className="notice-amber">
        <Icon name="alert" size={14} /> If the final cost goes over your budget, your rider will
        confirm with you before paying.
      </p>

      <section className="form-section">
        <div className="form-title">
          <div>
            <b>3</b>
            <h3>Anything else the rider should know?</h3>
          </div>
        </div>
        <label className="field">
          <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} />
        </label>
      </section>

      <section className="form-section">
        <div className="form-title">
          <div>
            <b>4</b>
            <h3>Delivery details</h3>
          </div>
        </div>
        <Field label="Delivery address" value="KG 176 St, Kimihurura" />
        <div className="two-cols">
          <Field label="Recipient name" value="Aline Uwase" />
          <Field label="Phone number" value="+250 788 019 821" />
        </div>
        <div className="map-card no-shadow">
          <div className="card-heading">
            <div>
              <h3>Delivery location</h3>
              <p>Pin it exactly on the map</p>
            </div>
            <button>Change</button>
          </div>
          <MapView />
        </div>
      </section>

      <section className="receipt">
        <h3>Order summary</h3>
        <div>
          <span>Products</span>
          <b>{products.length} items</b>
        </div>
        <div>
          <span>Shopping budget</span>
          <b>{budgetNum.toLocaleString()} RWF</b>
        </div>
        <div>
          <span>Estimated delivery fee</span>
          <b>{deliveryFee.toLocaleString()} RWF</b>
        </div>
        <div>
          <span>Platform service fee</span>
          <b>{serviceFee.toLocaleString()} RWF</b>
        </div>
        <div className="receipt-total">
          <span>Estimated total</span>
          <strong>{grandTotal.toLocaleString()} RWF</strong>
        </div>
        <small className="receipt-footnote">
          Estimated prices aren’t guaranteed — your rider will confirm exact costs at checkout.
        </small>
      </section>

      <div className="checkout-bar">
        <button className="primary-button" onClick={() => navigate("tracking")}>
          Continue to find a rider <Icon name="arrow" size={18} />
        </button>
        <button className="resend">
          <b>Save shopping list</b> for later
        </button>
      </div>
    </div>
  );
}

function PackageScreen({ navigate }: { navigate: (s: CustomerScreen) => void }) {
  return (
    <div className="mobile-page form-page">
      <PageHeader title="Send a package" back={() => navigate("home")} />
      <div className="feature-intro package-intro">
        <div className="intro-icon">
          <Icon name="box" size={30} />
        </div>
        <div>
          <span>DOOR TO DOOR</span>
          <h1>Send it across Kigali</h1>
          <p>Tracked, secure and delivered with care.</p>
        </div>
      </div>
      <section className="form-section">
        <div className="form-title">
          <div>
            <b>1</b>
            <h3>Route details</h3>
          </div>
        </div>
        <Field label="Pickup location" value="Kimihurura, KG 176 St" />
        <Field label="Destination" value="Kicukiro Centre" />
      </section>
      <section className="form-section">
        <div className="form-title">
          <div>
            <b>2</b>
            <h3>Recipient & package</h3>
          </div>
        </div>
        <div className="two-cols">
          <Field label="Recipient name" value="Eric Mugabo" />
          <Field label="Phone number" value="+250 788 234 901" />
        </div>
        <Field label="Package description" value="Business documents in envelope" />
        <div className="category-row">
          {["Documents", "Small parcel", "Food"].map((x, i) => (
            <button className={i === 0 ? "active" : ""} key={x}>
              {x}
            </button>
          ))}
        </div>
        <button className="upload">
          <Icon name="plus" />
          <span>
            <b>Add package photo</b>
            <small>Helps your rider identify it</small>
          </span>
        </button>
        <label className="field">
          <span>Delivery instructions (optional)</span>
          <textarea defaultValue="Leave with the receptionist if I'm not available." />
        </label>
      </section>
      <section className="price-card">
        <div>
          <span>Estimated delivery</span>
          <strong>2,800 RWF</strong>
          <small>Kimihurura → Kicukiro · 9.2 km</small>
        </div>
        <Icon name="box" size={42} />
      </section>
      <div className="checkout-bar">
        <button className="primary-button" onClick={() => navigate("tracking")}>
          Confirm delivery request <Icon name="arrow" size={18} />
        </button>
      </div>
    </div>
  );
}

function TrackingScreen({ navigate }: { navigate: (s: CustomerScreen) => void }) {
  const stages = ["Request accepted", "Shopping started", "On the way to you", "Delivered"];
  return (
    <div className="mobile-page flow-page tracking-page">
      <PageHeader title="Track your order" back={() => navigate("home")} action="MW-48291" />
      <div className="tracking-map">
        <MapView tracking />
        <div className="eta-pill">
          <span>Arriving in</span>
          <strong>12–15 min</strong>
        </div>
      </div>
      <div className="tracking-sheet">
        <div className="sheet-handle" />
        <div className="status-heading">
          <div>
            <span className="pulse" />
            <div>
              <small>SHOP FOR ME</small>
              <h2>Your order is on the way</h2>
            </div>
          </div>
          <b>12:48</b>
        </div>
        <div className="rider-contact">
          <Avatar />
          <div>
            <strong>Jean Claude N.</strong>
            <span>
              <Icon name="star" size={13} /> 4.9 · RE 438 M
            </span>
          </div>
          <button>
            <Icon name="chat" />
          </button>
          <button>
            <Icon name="phone" />
          </button>
        </div>
        <div className="timeline">
          {stages.map((s, i) => (
            <div className={i < 3 ? "done" : ""} key={s}>
              <i>{i < 3 ? <Icon name="check" size={12} /> : i + 1}</i>
              <span>
                <strong>{s}</strong>
                <small>
                  {i === 0 ? "11:42" : i === 1 ? "11:58" : i === 2 ? "ETA 12:48" : "After handoff"}
                </small>
              </span>
            </div>
          ))}
        </div>
        <div className="tracking-actions">
          <button className="secondary-button">Order details</button>
          <button className="primary-button" onClick={() => navigate("payment")}>
            Mark received
          </button>
        </div>
      </div>
    </div>
  );
}

function PaymentScreen({ navigate }: { navigate: (s: CustomerScreen) => void }) {
  const [method, setMethod] = useState(0);
  const [status, setStatus] = useState<"idle" | "processing" | "paid" | "failed">("idle");
  const methods = [
    ["phone", "MTN Mobile Money", "••• ••• 019"],
    ["phone", "Airtel Money", "Pay with another number"],
    ["wallet", "Cash on delivery", "Pay your rider directly"],
  ];

  const pay = () => {
    setStatus("processing");
    setTimeout(() => setStatus(method === 1 ? "failed" : "paid"), 900);
  };

  if (status === "paid")
    return (
      <div className="mobile-page success-page">
        <div className="success-check">
          <Icon name="check" size={42} />
        </div>
        <span>PAYMENT CONFIRMED</span>
        <h1>All done, Aline!</h1>
        <p>Your order was delivered and Jean Claude has been paid.</p>
        <div className="rating-card">
          <Avatar />
          <strong>How was your experience?</strong>
          <div className="stars">
            {[1, 2, 3, 4, 5].map((x) => (
              <Icon key={x} name="star" size={27} />
            ))}
          </div>
          <textarea placeholder="Add a note for Jean Claude (optional)" />
        </div>
        <button className="primary-button" onClick={() => navigate("home")}>
          Submit rating & return home
        </button>
      </div>
    );

  if (status === "failed")
    return (
      <div className="mobile-page success-page failed">
        <div className="success-check failed">
          <Icon name="alert" size={40} />
        </div>
        <span>PAYMENT FAILED</span>
        <h1>Something went wrong</h1>
        <p>
          Your Airtel Money payment of <b>29,300 RWF</b> couldn’t go through. Check your balance
          or try a different payment method.
        </p>
        <div className="detail-actions error-actions">
          <button
            className="secondary-button"
            onClick={() => {
              setMethod(0);
              setStatus("idle");
            }}
          >
            Switch method
          </button>
          <button className="primary-button" onClick={() => setStatus("idle")}>
            Try again <Icon name="arrow" size={18} />
          </button>
        </div>
      </div>
    );

  return (
    <div className="mobile-page form-page">
      <PageHeader title="Payment" back={() => navigate("tracking")} />
      <div className="payment-total">
        <span>TOTAL DUE</span>
        <h1>
          29,300 <small>RWF</small>
        </h1>
        <p>Shop for me · MW-48291</p>
      </div>
      <section className="form-section">
        <div className="form-title">
          <div>
            <h3>Payment method</h3>
          </div>
        </div>
        {methods.map((x, i) => (
          <label className={`payment-choice ${method === i ? "active" : ""}`} key={x[1]}>
            <input
              type="radio"
              name="method"
              checked={method === i}
              onChange={() => setMethod(i)}
            />
            <span className={`pay-logo p${i}`}>
              {i === 0 ? "MTN" : i === 1 ? "airtel" : <Icon name="wallet" />}
            </span>
            <span>
              <b>{x[1]}</b>
              <small>{x[2]}</small>
            </span>
            <i>{method === i && <Icon name="check" size={14} />}</i>
          </label>
        ))}
      </section>
      <section className="receipt">
        <h3>Payment summary</h3>
        {[
          ["Shopping cost", "25,000 RWF"],
          ["Delivery fee", "3,500 RWF"],
          ["Platform service fee", "800 RWF"],
        ].map((x) => (
          <div key={x[0]}>
            <span>{x[0]}</span>
            <b>{x[1]}</b>
          </div>
        ))}
        <div className="receipt-total">
          <span>Total</span>
          <strong>29,300 RWF</strong>
        </div>
      </section>
      <div className="checkout-bar">
        <button className="primary-button" disabled={status === "processing"} onClick={pay}>
          {status === "processing" ? (
            <>
              <span className="button-spinner" /> Processing payment…
            </>
          ) : (
            <>
              Pay 29,300 RWF <Icon name="arrow" size={18} />
            </>
          )}
        </button>
        <small>Secured payment · You’ll receive an SMS confirmation</small>
      </div>
    </div>
  );
}

const ORDERS: Order[] = [
  {
    id: "MW-48291",
    service: "shop",
    title: "Shop for me",
    route: "Simba Supermarket → Kimihurura",
    date: "Today · 12:48",
    price: "29,300 RWF",
    status: "active",
    statusLabel: "On the way to you",
  },
  {
    id: "MW-48295",
    service: "ride",
    title: "Ride with moto",
    route: "Kimihurura → Remera",
    date: "Today · 09:10",
    price: "2,800 RWF",
    status: "active",
    statusLabel: "Searching for a motari",
  },
  {
    id: "MW-48109",
    service: "package",
    title: "Send a package",
    route: "Kimihurura → Kicukiro",
    date: "Today · 10:42",
    price: "2,400 RWF",
    status: "completed",
    statusLabel: "Delivered",
  },
  {
    id: "MW-48176",
    service: "ride",
    title: "Ride with moto",
    route: "Kimihurura → Remera",
    date: "Mon, 9 Jun",
    price: "3,200 RWF",
    status: "completed",
    statusLabel: "Completed",
  },
  {
    id: "MW-47998",
    service: "shop",
    title: "Shop for me",
    route: "Simba Supermarket → Kimihurura",
    date: "Thu, 5 Jun",
    price: "18,600 RWF",
    status: "completed",
    statusLabel: "Completed",
  },
];

function OrderRow({ order, onClick }: { order: Order; onClick: () => void }) {
  return (
    <button className="order-row" onClick={onClick}>
      <span className={`service-dot ${order.service === "ride" ? "navy" : order.service === "package" ? "cream" : "orange"}`}>
        <Icon name={order.service === "ride" ? "bike" : order.service === "package" ? "box" : "bag"} />
      </span>
      <div>
        <b>{order.title}</b>
        <small>{order.route}</small>
        <small className="order-date">{order.date}</small>
      </div>
      <div className="order-row-end">
        <strong>{order.price}</strong>
        <span className={`status-pill ${order.status}`}>{order.statusLabel}</span>
      </div>
    </button>
  );
}

function EmptyState({
  icon,
  title,
  body,
}: {
  icon: string;
  title: string;
  body: string;
}) {
  return (
    <div className="empty-state">
      <span>
        <Icon name={icon} size={30} />
      </span>
      <h3>{title}</h3>
      <p>{body}</p>
    </div>
  );
}

function OrdersScreen({
  navigate,
  openOrder,
}: {
  navigate: (s: CustomerScreen) => void;
  openOrder: (o: Order) => void;
}) {
  const [tab, setTab] = useState<"active" | "completed" | "cancelled">("active");
  const filtered = ORDERS.filter((o) => o.status === tab);
  return (
    <div className="mobile-page orders-page">
      <PageHeader title="Your orders" back={() => navigate("home")} />
      <div className="order-tabs">
        {(["active", "completed", "cancelled"] as const).map((t) => (
          <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
            {t === "active" ? "Active" : t === "completed" ? "Completed" : "Cancelled"}
          </button>
        ))}
      </div>
      <div className="orders-list">
        {filtered.length === 0 ? (
          <EmptyState
            icon="box"
            title={tab === "cancelled" ? "No cancelled orders" : "Nothing here yet"}
            body={
              tab === "cancelled"
                ? "Great news — you have no cancelled orders. Keep it up!"
                : "Your orders will show up here once you request a ride, shop or delivery."
            }
          />
        ) : (
          filtered.map((o) => (
            <OrderRow
              key={o.id}
              order={o}
              onClick={() => {
                if (o.status === "active") {
                  navigate("tracking");
                } else {
                  openOrder(o);
                  navigate("orderDetail");
                }
              }}
            />
          ))
        )}
      </div>
    </div>
  );
}

function OrderDetailScreen({
  navigate,
  order,
}: {
  navigate: (s: CustomerScreen) => void;
  order: Order | null;
}) {
  if (!order)
    return (
      <div className="mobile-page">
        <PageHeader title="Order" back={() => navigate("orders")} />
        <EmptyState icon="alert" title="Order not found" body="This order could not be loaded." />
      </div>
    );
  return (
    <div className="mobile-page form-page">
      <PageHeader title={order.id} back={() => navigate("orders")} action="Help" />
      <div className="order-detail-hero">
        <span className={`service-dot large ${order.service === "ride" ? "navy" : order.service === "package" ? "cream" : "orange"}`}>
          <Icon name={order.service === "ride" ? "bike" : order.service === "package" ? "box" : "bag"} size={26} />
        </span>
        <h1>{order.title}</h1>
        <p>{order.route}</p>
        <span className={`status-pill ${order.status}`}>{order.statusLabel}</span>
      </div>
      <section className="receipt">
        <h3>Order summary</h3>
        <div>
          <span>Order ID</span>
          <b>{order.id}</b>
        </div>
        <div>
          <span>Date</span>
          <b>{order.date}</b>
        </div>
        <div>
          <span>Route</span>
          <b>{order.route}</b>
        </div>
        <div className="receipt-total">
          <span>Total paid</span>
          <strong>{order.price}</strong>
        </div>
      </section>
      {order.status === "completed" ? (
        <div className="checkout-bar">
          <div className="detail-actions">
            <button className="secondary-button">Download receipt</button>
            <button className="primary-button" onClick={() => navigate("home")}>
              Book again <Icon name="arrow" size={18} />
            </button>
          </div>
        </div>
      ) : (
        <div className="checkout-bar">
          <p className="cancel-reason">
            <Icon name="alert" size={16} /> Cancelled: no motari was available nearby.
          </p>
          <button className="primary-button" onClick={() => navigate("home")}>
            Try again <Icon name="arrow" size={18} />
          </button>
        </div>
      )}
    </div>
  );
}

const ACTIVITY = [
  {
    group: "Today",
    items: [
      { icon: "check", title: "Package delivered to Kicukiro", time: "10:42", amount: "2,400 RWF" },
      { icon: "bike", title: "Ride requested to Remera", time: "09:10", amount: "2,800 RWF" },
    ],
  },
  {
    group: "This week",
    items: [
      { icon: "star", title: "You rated Jean Claude 5 stars", time: "Mon, 9 Jun", amount: "" },
      { icon: "bag", title: "Shopping delivered from Simba", time: "Thu, 5 Jun", amount: "18,600 RWF" },
      { icon: "wallet", title: "Paid with MTN Mobile Money", time: "Thu, 5 Jun", amount: "18,600 RWF" },
    ],
  },
  {
    group: "Earlier",
    items: [
      { icon: "plus", title: "Promo code MURAHO applied", time: "2 Jun", amount: "-30%" },
    ],
  },
];

function ActivityScreen({ navigate }: { navigate: (s: CustomerScreen) => void }) {
  return (
    <div className="mobile-page activity-page">
      <PageHeader title="Activity" back={() => navigate("home")} />
      <div className="activity-feed">
        {ACTIVITY.map((group) => (
          <div key={group.group} className="activity-group">
            <h3>{group.group}</h3>
            {group.items.map((item, i) => (
              <div className="activity-card" key={i}>
                <span className="status-icon">
                  <Icon name={item.icon} size={18} />
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <small>{item.time}</small>
                </div>
                {item.amount && <b>{item.amount}</b>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function ProfileScreen({ navigate }: { navigate: (s: CustomerScreen) => void }) {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  return (
    <div className="mobile-page profile-page">
      <PageHeader title="My profile" back={() => navigate("home")} />
      <div className="profile-hero">
        <img
          src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?crop=faces&fit=crop&w=200&h=200&q=85"
          alt="Aline"
        />
        <h2>Aline Uwase</h2>
        <p>+250 788 019 821 · Customer since 2024</p>
        <button>Edit profile</button>
      </div>
      <div className="profile-stats">
        <span>
          <b>24</b>
          <small>Orders</small>
        </span>
        <span>
          <b>4.9</b>
          <small>Rating</small>
        </span>
        <span>
          <b>3</b>
          <small>Favourite riders</small>
        </span>
      </div>
      <section className="settings-list">
        {[
          ["pin", "Saved addresses", "Home, Work", null],
          ["wallet", "Payment methods", "MTN Mobile Money", null],
          ["orders", "Order history", "24 completed", "orders"],
          ["star", "Favourite riders", "3 riders", null],
          ["chat", "Help & support", "We’re here for you", null],
        ].map((x) => (
          <button key={x[1]} onClick={() => x[3] && navigate(x[3] as CustomerScreen)}>
            <span>
              <Icon name={x[0] as string} />
            </span>
            <div>
              <b>{x[1]}</b>
              <small>{x[2]}</small>
            </div>
            <Icon name="arrow" size={17} />
          </button>
        ))}
      </section>
      <section className="settings-list">
        <button>
          <span>
            <Icon name="globe" />
          </span>
          <div>
            <b>Language</b>
            <small>English</small>
          </div>
          <Icon name="arrow" size={17} />
        </button>
        <div className="settings-toggle-row">
          <span>
            <Icon name="bell" />
          </span>
          <div>
            <b>Notifications</b>
            <small>Push & SMS alerts</small>
          </div>
          <button
            className={`mini-switch ${notifications ? "on" : ""}`}
            onClick={() => setNotifications(!notifications)}
            aria-label="Toggle notifications"
          />
        </div>
        <div className="settings-toggle-row">
          <span>
            <Icon name="moon" />
          </span>
          <div>
            <b>Dark mode</b>
            <small>{darkMode ? "On" : "Off"}</small>
          </div>
          <button
            className={`mini-switch ${darkMode ? "on" : ""}`}
            onClick={() => setDarkMode(!darkMode)}
            aria-label="Toggle dark mode"
          />
        </div>
      </section>
      <button className="logout-button" onClick={() => navigate("splash")}>
        <Icon name="logout" size={18} /> Log out
      </button>
    </div>
  );
}

function CustomerApp() {
  const [screen, setScreen] = useState<CustomerScreen>("home");
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  const content =
    screen === "splash" ? (
      <SplashScreen navigate={setScreen} />
    ) : screen === "welcome" ? (
      <CustomerWelcome navigate={setScreen} />
    ) : screen === "auth" ? (
      <AuthScreen navigate={setScreen} />
    ) : screen === "home" ? (
      <CustomerHome navigate={setScreen} />
    ) : screen === "ride" ? (
      <RideScreen navigate={setScreen} />
    ) : screen === "shop" ? (
      <ShopScreen navigate={setScreen} />
    ) : screen === "package" ? (
      <PackageScreen navigate={setScreen} />
    ) : screen === "tracking" ? (
      <TrackingScreen navigate={setScreen} />
    ) : screen === "payment" ? (
      <PaymentScreen navigate={setScreen} />
    ) : screen === "orders" ? (
      <OrdersScreen navigate={setScreen} openOrder={setLastOrder} />
    ) : screen === "orderDetail" ? (
      <OrderDetailScreen navigate={setScreen} order={lastOrder} />
    ) : screen === "activity" ? (
      <ActivityScreen navigate={setScreen} />
    ) : (
      <ProfileScreen navigate={setScreen} />
    );
  const navActive =
    screen === "profile"
      ? "user"
      : screen === "orders" || screen === "orderDetail"
        ? "orders"
        : screen === "activity"
          ? "activity"
          : "home";
  return (
    <div className="phone-shell">
      {content}
      {["home", "profile", "orders", "activity"].includes(screen) && (
        <BottomNav active={navActive} onChange={setScreen} />
      )}
    </div>
  );
}

function RiderSidebar({
  screen,
  setScreen,
}: {
  screen: RiderScreen;
  setScreen: (s: RiderScreen) => void;
}) {
  return (
    <aside className="rider-sidebar">
      <Logo compact />
      <nav>
        {[
          ["dashboard", "home"],
          ["request", "orders"],
          ["shopping", "bag"],
          ["earnings", "chart"],
          ["profile", "user"],
        ].map((x) => (
          <button
            title={x[0]}
            className={screen === x[0] ? "active" : ""}
            onClick={() => setScreen(x[0] as RiderScreen)}
            key={x[0]}
          >
            <Icon name={x[1]} />
          </button>
        ))}
      </nav>
      <Avatar small />
    </aside>
  );
}

function RiderDashboard({ navigate }: { navigate: (s: RiderScreen) => void }) {
  const [online, setOnline] = useState(true);
  return (
    <div className="rider-page">
      <header className="rider-header">
        <div>
          <span>MONDAY, 16 JUNE</span>
          <h1>Ready to move, Jean Claude?</h1>
        </div>
        <button
          className={`online-toggle ${online ? "on" : ""}`}
          onClick={() => setOnline(!online)}
        >
          <i />
          <span>{online ? "You’re online" : "You’re offline"}</span>
        </button>
      </header>
      <div className="earnings-hero">
        <div>
          <span>TODAY’S EARNINGS</span>
          <h2>
            28,400 <small>RWF</small>
          </h2>
          <p>
            <b>+18%</b> compared to last Monday
          </p>
        </div>
        <div className="mini-chart">
          {[30, 50, 42, 75, 55, 90, 68, 100, 82, 120, 98, 130].map((h, i) => (
            <i key={i} style={{ height: h / 1.5 }} className={i === 11 ? "active" : ""} />
          ))}
        </div>
      </div>
      <div className="rider-stats">
        <div>
          <span>
            <Icon name="check" />
          </span>
          <b>8</b>
          <small>Completed</small>
        </div>
        <div>
          <span>
            <Icon name="bike" />
          </span>
          <b>
            42.6 <em>km</em>
          </b>
          <small>Distance</small>
        </div>
        <div>
          <span>
            <Icon name="star" />
          </span>
          <b>4.9</b>
          <small>Rating</small>
        </div>
      </div>
      <div className="request-map-card">
        <div className="card-heading">
          <div>
            <span>LIVE DEMAND</span>
            <h2>Requests around you</h2>
          </div>
          <button>Open map</button>
        </div>
        <MapView hideControls />
        <div className="floating-request">
          <span className="shop-badge">
            <Icon name="bag" />
          </span>
          <div>
            <small>SHOP FOR ME · 1.2 KM AWAY</small>
            <strong>Kimihurura → Kacyiru</strong>
            <span>
              Est. earning <b>3,800 RWF</b>
            </span>
          </div>
          <button onClick={() => navigate("request")}>
            <Icon name="arrow" />
          </button>
        </div>
      </div>
      <section className="next-section">
        <div className="card-heading">
          <div>
            <h2>Available now</h2>
            <p>Requests matched to your location</p>
          </div>
          <button>See all</button>
        </div>
        <button className="request-list-item" onClick={() => navigate("request")}>
          <span className="service-dot orange">
            <Icon name="bag" />
          </span>
          <div>
            <b>Shop for me</b>
            <small>Simba → Kacyiru · 6.4 km</small>
          </div>
          <strong>3,800 RWF</strong>
          <Icon name="arrow" size={17} />
        </button>
        <button className="request-list-item">
          <span className="service-dot navy">
            <Icon name="bike" />
          </span>
          <div>
            <b>Moto ride</b>
            <small>Remera → City Centre · 8.1 km</small>
          </div>
          <strong>4,200 RWF</strong>
          <Icon name="arrow" size={17} />
        </button>
      </section>
    </div>
  );
}

function IncomingRequest({ navigate }: { navigate: (s: RiderScreen) => void }) {
  return (
    <div className="rider-page request-detail">
      <PageHeader title="New request" back={() => navigate("dashboard")} action="00:38" />
      <div className="request-map">
        <MapView tracking />
        <div className="request-type-pill">
          <Icon name="bag" /> Shop for me
        </div>
      </div>
      <div className="request-customer">
        <img
          src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?crop=faces&fit=crop&w=120&h=120&q=85"
          alt="Aline"
        />
        <div>
          <small>CUSTOMER · 4.9 ★</small>
          <h2>Aline Uwase</h2>
          <p>Kimihurura · 1.2 km away</p>
        </div>
      </div>
      <div className="route-summary">
        <div>
          <i className="orange" />
          <span>
            <small>SHOP AT</small>
            <b>Simba Supermarket, Kimihurura</b>
          </span>
        </div>
        <div>
          <i className="navy" />
          <span>
            <small>DELIVER TO</small>
            <b>KG 9 Ave, Kacyiru</b>
          </span>
        </div>
      </div>
      <div className="request-facts">
        <span>
          <small>Distance</small>
          <b>6.4 km</b>
        </span>
        <span>
          <small>Est. time</small>
          <b>32 min</b>
        </span>
        <span>
          <small>Your earning</small>
          <b>3,800 RWF</b>
        </span>
      </div>
      <div className="budget-banner">
        <Icon name="wallet" />
        <span>
          <small>SHOPPING BUDGET</small>
          <b>Up to 25,000 RWF</b>
        </span>
        <em>Rider pays first</em>
      </div>
      <div className="accept-actions">
        <button className="decline" onClick={() => navigate("dashboard")}>
          Decline
        </button>
        <button className="primary-button" onClick={() => navigate("shopping")}>
          Accept request <Icon name="arrow" />
        </button>
      </div>
    </div>
  );
}

function ShoppingManagement({ navigate }: { navigate: (s: RiderScreen) => void }) {
  const [done, setDone] = useState([true, false]);
  return (
    <div className="rider-page shopping-manage">
      <PageHeader title="Shopping order" back={() => navigate("dashboard")} action="MW-48291" />
      <div className="active-order-head">
        <span className="pulse" />
        <div>
          <small>ACTIVE ORDER</small>
          <h2>Shopping at Simba</h2>
        </div>
        <b>
          25,000 RWF
          <br />
          <small>max budget</small>
        </b>
      </div>
      <section className="shopping-list">
        <div className="card-heading">
          <div>
            <h2>Shopping list</h2>
            <p>{done.filter(Boolean).length} of 2 items found</p>
          </div>
          <span className="status-badge">In progress</span>
        </div>
        {[
          ["Fresh milk", "2 cartons · Any full cream brand"],
          ["Brown bread", "1 loaf · Prefer whole wheat"],
        ].map((x, i) => (
          <button
            className={done[i] ? "checked" : ""}
            key={x[0]}
            onClick={() => setDone(done.map((v, n) => (n === i ? !v : v)))}
          >
            <i>{done[i] && <Icon name="check" size={14} />}</i>
            <span>
              <b>{x[0]}</b>
              <small>{x[1]}</small>
            </span>
            <Icon name="more" />
          </button>
        ))}
        <button className="report-button">Report an unavailable product</button>
      </section>
      <section className="receipt-upload">
        <div className="intro-icon">
          <Icon name="orders" />
        </div>
        <div>
          <h3>Upload shopping receipt</h3>
          <p>Required before starting delivery</p>
        </div>
        <button>
          <Icon name="plus" /> Add
        </button>
      </section>
      <section className="spend-field">
        <label>
          <span>Actual shopping expenditure</span>
          <div>
            <input defaultValue="18,500" />
            <b>RWF</b>
          </div>
        </label>
        <small>6,500 RWF remaining from customer budget</small>
      </section>
      <div className="accept-actions">
        <button className="primary-button" onClick={() => navigate("earnings")}>
          Confirm purchase & start delivery <Icon name="arrow" />
        </button>
      </div>
    </div>
  );
}

function RiderEarnings({ navigate }: { navigate: (s: RiderScreen) => void }) {
  return (
    <div className="rider-page earnings-page">
      <PageHeader title="My earnings" back={() => navigate("dashboard")} />
      <div className="earnings-balance">
        <span>AVAILABLE BALANCE</span>
        <h1>
          84,600 <small>RWF</small>
        </h1>
        <button>
          Withdraw earnings <Icon name="arrow" />
        </button>
      </div>
      <div className="period-tabs">
        <button>Day</button>
        <button className="active">Week</button>
        <button>Month</button>
      </div>
      <section className="earning-chart">
        <div className="card-heading">
          <div>
            <h2>64,200 RWF</h2>
            <p>
              16–22 June · <b>+12.4%</b>
            </p>
          </div>
        </div>
        <div className="bar-chart">
          {[32, 54, 44, 72, 83, 60, 96].map((h, i) => (
            <span key={i}>
              <i style={{ height: `${h}%` }} />
              <small>{["M", "T", "W", "T", "F", "S", "S"][i]}</small>
            </span>
          ))}
        </div>
      </section>
      <div className="earning-breakdown">
        {[
          ["bike", "Rides & deliveries", "48,300 RWF"],
          ["bag", "Shopping reimbursements", "36,500 RWF"],
          ["wallet", "Pending payments", "8,200 RWF"],
        ].map((x) => (
          <div key={x[1]}>
            <span>
              <Icon name={x[0]} />
            </span>
            <p>
              <b>{x[1]}</b>
              <small>This week</small>
            </p>
            <strong>{x[2]}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

function RiderApp() {
  const [screen, setScreen] = useState<RiderScreen>("dashboard");
  const content =
    screen === "dashboard" ? (
      <RiderDashboard navigate={setScreen} />
    ) : screen === "request" ? (
      <IncomingRequest navigate={setScreen} />
    ) : screen === "shopping" ? (
      <ShoppingManagement navigate={setScreen} />
    ) : screen === "earnings" ? (
      <RiderEarnings navigate={setScreen} />
    ) : (
      <RiderEarnings navigate={setScreen} />
    );
  return (
    <div className="rider-shell">
      <RiderSidebar screen={screen} setScreen={setScreen} />
      {content}
    </div>
  );
}

const navItems = [
  "Overview",
  "Customers",
  "Riders",
  "Orders",
  "Shopping requests",
  "Deliveries",
  "Payments",
  "Promotions",
  "Complaints",
  "Reports",
  "Settings",
];
function AdminApp() {
  const [section, setSection] = useState("Overview");
  const metrics = [
    ["Customers", "12,842", "+8.2%", "user"],
    ["Registered riders", "2,416", "+5.1%", "bike"],
    ["Online riders", "684", "Live now", "activity"],
    ["Active orders", "328", "42 priority", "orders"],
    ["Platform revenue", "48.2M RWF", "+12.4%", "chart"],
    ["Pending payments", "2.8M RWF", "84 payouts", "wallet"],
  ];
  const orders = [
    ["MW-48291", "Aline Uwase", "Shop for me", "Jean Claude", "29,300 RWF", "In transit"],
    ["MW-48287", "Patrick N.", "Moto ride", "Eric M.", "4,200 RWF", "Completed"],
    ["MW-48282", "Kivu Retail", "Package", "Samuel K.", "6,800 RWF", "Rider assigned"],
    ["MW-48279", "Diane I.", "Shop for me", "Claudine U.", "42,500 RWF", "Shopping"],
  ];
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Logo />
        <div className="workspace-label">OPERATIONS</div>
        <nav>
          {navItems.map((x, i) => (
            <button key={x} className={section === x ? "active" : ""} onClick={() => setSection(x)}>
              <Icon
                name={
                  [
                    "home",
                    "user",
                    "bike",
                    "orders",
                    "bag",
                    "box",
                    "wallet",
                    "star",
                    "chat",
                    "chart",
                    "settings",
                  ][i]
                }
                size={19}
              />
              <span>{x}</span>
              {x === "Complaints" && <b>6</b>}
            </button>
          ))}
        </nav>
        <div className="admin-support">
          <Icon name="chat" />
          <strong>Need help?</strong>
          <small>Contact platform support</small>
          <button>Open support</button>
        </div>
      </aside>
      <main className="admin-main">
        <header className="admin-top">
          <div>
            <button className="menu-mobile">
              <Icon name="menu" />
            </button>
            <span>Pages / {section}</span>
            <h1>{section}</h1>
          </div>
          <div className="admin-actions">
            <label>
              <Icon name="search" size={18} />
              <input placeholder="Search anything..." />
            </label>
            <button className="notification">
              <Icon name="bell" />
              <i />
            </button>
            <Avatar small />
            <div>
              <strong>Yves Mugenzi</strong>
              <small>Super admin</small>
            </div>
          </div>
        </header>
        <div className="date-toolbar">
          <div>
            <i />
            <span>Live operations</span>
          </div>
          <button>16 Jun – 22 Jun 2025</button>
          <button>
            Export report <Icon name="arrow" size={16} />
          </button>
        </div>
        <section className="metrics-grid">
          {metrics.map((x, i) => (
            <div className="metric-card" key={x[0]}>
              <div>
                <span>{x[0]}</span>
                <h2>{x[1]}</h2>
                <small className={i === 3 || i === 5 ? "warn" : ""}>{x[2]}</small>
              </div>
              <i>
                <Icon name={x[3]} />
              </i>
            </div>
          ))}
        </section>
        <section className="admin-grid">
          <div className="admin-card revenue-card">
            <div className="admin-card-head">
              <div>
                <span>REVENUE</span>
                <h2>Revenue performance</h2>
              </div>
              <div>
                <button className="active">Monthly</button>
                <button>Weekly</button>
              </div>
            </div>
            <div className="revenue-total">
              <strong>48,240,800 RWF</strong>
              <span>+12.4% vs last month</span>
            </div>
            <div className="line-chart">
              <div className="grid-lines" />
              <svg viewBox="0 0 600 180" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#E97835" stopOpacity=".24" />
                    <stop offset="1" stopColor="#E97835" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 150 C60 145 60 115 120 125 S190 90 240 105 310 40 360 70 430 80 480 35 550 55 600 15 V180 H0Z"
                  fill="url(#fade)"
                />
                <path
                  d="M0 150 C60 145 60 115 120 125 S190 90 240 105 310 40 360 70 430 80 480 35 550 55 600 15"
                  fill="none"
                  stroke="#E97835"
                  strokeWidth="4"
                />
              </svg>
              <div className="xlabels">
                <span>Jan</span>
                <span>Feb</span>
                <span>Mar</span>
                <span>Apr</span>
                <span>May</span>
                <span>Jun</span>
              </div>
            </div>
          </div>
          <div className="admin-card ops-map">
            <div className="admin-card-head">
              <div>
                <span>LIVE MAP</span>
                <h2>Operational activity</h2>
              </div>
              <button>
                <Icon name="more" />
              </button>
            </div>
            <MapView operational />
            <div className="map-legend">
              <span>
                <i className="green" />
                684 Online riders
              </span>
              <span>
                <i className="orange" />
                328 Active orders
              </span>
            </div>
          </div>
          <div className="admin-card services-card">
            <div className="admin-card-head">
              <div>
                <span>SERVICE MIX</span>
                <h2>Popularity</h2>
              </div>
            </div>
            <div className="donut-wrap">
              <div className="donut">
                <span>
                  <b>8,492</b>
                  <small>Total orders</small>
                </span>
              </div>
              <div className="legend-list">
                <span>
                  <i className="orange" />
                  <b>Moto rides</b>
                  <em>48%</em>
                </span>
                <span>
                  <i className="navy" />
                  <b>Shop for me</b>
                  <em>31%</em>
                </span>
                <span>
                  <i className="green" />
                  <b>Packages</b>
                  <em>21%</em>
                </span>
              </div>
            </div>
          </div>
        </section>
        <section className="admin-card orders-table">
          <div className="admin-card-head">
            <div>
              <span>REAL-TIME FEED</span>
              <h2>Active orders</h2>
            </div>
            <button>
              View all orders <Icon name="arrow" size={16} />
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {["Order ID", "Customer", "Service", "Rider", "Value", "Status", ""].map((x) => (
                    <th key={x}>{x}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((row) => (
                  <tr key={row[0]}>
                    {row.map((cell, i) => (
                      <td key={cell}>
                        {i === 0 ? (
                          <b>{cell}</b>
                        ) : i === 2 ? (
                          <span className="table-service">
                            <Icon
                              name={
                                cell === "Moto ride" ? "bike" : cell === "Package" ? "box" : "bag"
                              }
                              size={15}
                            />
                            {cell}
                          </span>
                        ) : i === 5 ? (
                          <span className={`table-status s${row.indexOf(cell)}`}>{cell}</span>
                        ) : (
                          cell
                        )}
                      </td>
                    ))}
                    <td>
                      <button>
                        <Icon name="more" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

function App() {
  const [role, setRole] = useState<Role>("customer");
  const app = useMemo(
    () => (role === "customer" ? <CustomerApp /> : role === "rider" ? <RiderApp /> : <AdminApp />),
    [role],
  );
  return (
    <div className={`app role-${role}`}>
      <div className="prototype-bar">
        <span>Interactive product preview</span>
        <RoleSwitch role={role} setRole={setRole} />
        <small>Switch experience</small>
      </div>
      {app}
    </div>
  );
}

export default App;
