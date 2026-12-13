
import { useState, useEffect, useRef, useMemo } from "react";
import "./index.css";
import ZoneMap from "./ZoneMap";
import SosPattern from "./SosPattern";
import { ZONE_TYPES, findZone } from "./zones";

// HOME PAGE FEATURES
const features = [
  {
    icon: "🚨",
    title: "Emergency SOS",
    text: "Quickly activate an emergency alert when you need help.",
    color: "pink",
  },
  {
    icon: "📍",
    title: "Live Location",
    text: "Share your location with trusted people for added safety.",
    color: "purple",
  },
  {
    icon: "👥",
    title: "Trusted Contacts",
    text: "Keep your family and friends close when it matters.",
    color: "pink",
  },
  {
    icon: "🛡️",
    title: "Safety Dashboard",
    text: "Manage your profile, contacts and emergency history.",
    color: "blue",
  },
];

// SAFETY TIPS
const tips = [
  {
    icon: "👥",
    title: "Stay Connected",
    text: "Keep in touch with family and friends.",
  },
  {
    icon: "👁️",
    title: "Stay Aware",
    text: "Pay attention to your surroundings.",
  },
  {
    icon: "📞",
    title: "Save Important Numbers",
    text: "Keep emergency numbers easily accessible.",
  },
  {
    icon: "💚",
    title: "Trust Your Instincts",
    text: "Move to a safe place if you feel uncomfortable.",
  },
];

// DASHBOARD MENU
const dashboardTabs = [
  { title: "Dashboard", icon: "📊" },
  { title: "My Profile", icon: "👤" },
  { title: "Trusted Contacts", icon: "👥" },
  { title: "Live Location", icon: "📍" },
  { title: "Emergency SOS", icon: "🚨" },
  { title: "Emergency History", icon: "📋" },
];

function App() {
  // GENERAL STATES
  const [menuOpen, setMenuOpen] = useState(false);
  const [showSOS, setShowSOS] = useState(false);

  const [showRegister, setShowRegister] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);

  const [activeTab, setActiveTab] = useState("Dashboard");
  const [loggedInUser, setLoggedInUser] = useState(null);

  // SOS STATES
  const [sosLoading, setSosLoading] = useState(false);
  const [sosMessage, setSosMessage] = useState("");

  // EMERGENCY HISTORY STATES
  const [emergencyHistory, setEmergencyHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyMessage, setHistoryMessage] = useState("");

  // REGISTRATION STATES
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });

// Prevent duplicate SOS requests
const sosInProgress = useRef(false);

// Trusted Contacts
const [contacts, setContacts] = useState([]);
const [contactLoading, setContactLoading] = useState(false);
const [contactMessage, setContactMessage] = useState("");
const [editingContactId, setEditingContactId] = useState(null);

const [contactForm, setContactForm] = useState({
  name: "",
  phone: "",
  relationship: "Family",
  email: "",
});

// Live Location
const [liveLocation, setLiveLocation] = useState(null);
const [locationLoading, setLocationLoading] = useState(false);
const [locationWatching, setLocationWatching] = useState(false);
const [locationMessage, setLocationMessage] = useState("");

const watchIdRef = useRef(null);

// Dashboard SOS alert
const [dashboardAlert, setDashboardAlert] = useState("");

// Zone alerts
const [zoneToast, setZoneToast] = useState(null);
const [simulateMode, setSimulateMode] = useState(false);
const lastZoneIdRef = useRef(null);

// Pattern SOS
const [patternVersion, setPatternVersion] = useState(0);
const [settingPattern, setSettingPattern] = useState(false);
const patternKey = `safeher_sos_pattern_${loggedInUser?.email || "guest"}`;

// Current zone liveLocation theke derive kora hoy
const currentZone = useMemo(
  () => (liveLocation ? findZone(liveLocation.latitude, liveLocation.longitude) : null),
  [liveLocation]
);

// Saved pattern localStorage theke porha hoy
const sosPattern = useMemo(() => {
  try {
    return localStorage.getItem(patternKey) || "";
  } catch {
    return "";
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [patternKey, patternVersion]);

  const [registerMessage, setRegisterMessage] = useState("");
  const [registerLoading, setRegisterLoading] = useState(false);

  // LOGIN STATES
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [loginMessage, setLoginMessage] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // --------------------------------
  // EMERGENCY SOS - GPS LOCATION
  // --------------------------------

  
const handleSOS = (skipConfirm = false) => {
  const token = sessionStorage.getItem("safeherToken");

  if (!token) {
    setShowSOS(false);
    setLoginMessage("Please login first to use Emergency SOS.");
    setShowLogin(true);
    return;
  }

  // Prevent duplicate requests
  if (sosInProgress.current) return;

  // Pattern diye trigger hole confirm dialog chara directly SOS jabe
  if (skipConfirm !== true) {
    const confirmed = window.confirm(
      "Are you sure you want to activate Emergency SOS?"
    );

    if (!confirmed) return;
  }

  if (!navigator.geolocation) {
    setSosMessage("Your browser does not support GPS.");
    return;
  }

  sosInProgress.current = true;
  setSosLoading(true);
  setSosMessage("Getting your current location...");

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      try {
        const { latitude, longitude, accuracy } = position.coords;

        setSosMessage("Sending emergency alert...");

        const response = await fetch(
          "http://localhost:5000/api/emergency/sos",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              latitude,
              longitude,
              accuracy,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "SOS request failed.");
        }

        const successMessage =
          "🚨 Emergency SOS activated successfully! Your GPS location has been saved.";

        setSosMessage(successMessage);
        setDashboardAlert(successMessage);

        if (activeTab === "Emergency History") {
          await loadEmergencyHistory();
        }
      } catch (error) {
        setSosMessage(error.message || "Something went wrong.");
      } finally {
        sosInProgress.current = false;
        setSosLoading(false);
      }
    },
    (error) => {
      setSosMessage(
        error.code === 1
          ? "Location permission denied. Please allow GPS access."
          : error.code === 3
          ? "Location request timed out."
          : "Unable to get your location."
      );

      sosInProgress.current = false;
      setSosLoading(false);
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    }
  );
};


  // --------------------------------
  // LOAD EMERGENCY HISTORY
  // --------------------------------

  const loadEmergencyHistory = async () => {
    const token = sessionStorage.getItem("safeherToken");

    if (!token) {
      setHistoryMessage("Please login first.");
      return;
    }

    setHistoryLoading(true);
    setHistoryMessage("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/emergency/history",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load emergency history."
        );
      }

      // Accept common API response formats
      const records = Array.isArray(data)
        ? data
        : Array.isArray(data.emergencies)
        ? data.emergencies
        : Array.isArray(data.history)
        ? data.history
        : Array.isArray(data.data)
        ? data.data
        : [];

      setEmergencyHistory(records);

      if (records.length === 0) {
        setHistoryMessage("No emergency records found.");
      }
    } catch (error) {
      setHistoryMessage(
        error.message || "Failed to load emergency history."
      );
    } finally {
      setHistoryLoading(false);
    }
  };

  // --------------------------------
  // MARK EMERGENCY AS RESOLVED
  // --------------------------------

  const resolveEmergency = async (id) => {
    const token = sessionStorage.getItem("safeherToken");

    if (!token) {
      setHistoryMessage("Please login first.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to mark this emergency as resolved?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/emergency/${id}/resolve`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not resolve emergency."
        );
      }

      setHistoryMessage("Emergency marked as resolved.");

      await loadEmergencyHistory();
    } catch (error) {
      setHistoryMessage(
        error.message || "Something went wrong."
      );
    }
  };

  // --------------------------------
  // REGISTRATION
  // --------------------------------

  const handleRegister = async (e) => {
    e.preventDefault();

    setRegisterMessage("");
    setRegisterLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setRegisterMessage(
          "Registration successful! You can now login."
        );

        setFormData({
          name: "",
          email: "",
          phone: "",
          password: "",
        });
      } else {
        setRegisterMessage(
          data.message || "Registration failed."
        );
      }
    } catch (error) {
      setRegisterMessage(
        "Cannot connect to server. Please try again."
      );
    } finally {
      setRegisterLoading(false);
    }
  };

  // --------------------------------
  // LOGIN
  // --------------------------------

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoginMessage("");
    setLoginLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(loginData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setLoginMessage(data.message || "Login failed.");
        return;
      }

      if (!data.token || !data.user) {
        setLoginMessage(
          "Login information was not returned by server."
        );
        return;
      }

      sessionStorage.setItem("safeherToken", data.token);

      sessionStorage.setItem(
        "safeherUser",
        JSON.stringify(data.user)
      );

      setLoggedInUser(data.user);
      setActiveTab("Dashboard");
      setShowDashboard(true);
      setShowLogin(false);

      setLoginData({
        email: "",
        password: "",
      });
    } catch (error) {
      setLoginMessage(
        "Cannot connect to server. Please try again."
      );
    } finally {
      setLoginLoading(false);
    }
  };




// LOAD TRUSTED CONTACTS
const loadContacts = async () => {
  const token = sessionStorage.getItem("safeherToken");

  if (!token) {
    setContactMessage("Please login first.");
    return;
  }

  setContactLoading(true);
  setContactMessage("");

  try {
    const response = await fetch("http://localhost:5000/api/contacts", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not load contacts.");
    }

    setContacts(data.contacts || []);
  } catch (error) {
    setContactMessage(error.message);
  } finally {
    setContactLoading(false);
  }
};

// ADD OR UPDATE CONTACT
const saveContact = async (e) => {
  e.preventDefault();

  const token = sessionStorage.getItem("safeherToken");

  if (!token) {
    setContactMessage("Please login first.");
    return;
  }

  setContactLoading(true);
  setContactMessage("");

  try {
    const url = editingContactId
      ? `http://localhost:5000/api/contacts/${editingContactId}`
      : "http://localhost:5000/api/contacts";

    const response = await fetch(url, {
      method: editingContactId ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(contactForm),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not save contact.");
    }

    setContactMessage(data.message);

    setContactForm({
      name: "",
      phone: "",
      relationship: "Family",
      email: "",
    });

    setEditingContactId(null);

    await loadContacts();
  } catch (error) {
    setContactMessage(error.message);
  } finally {
    setContactLoading(false);
  }
};

// EDIT CONTACT
const editContact = (contact) => {
  setEditingContactId(contact._id);

  setContactForm({
    name: contact.name || "",
    phone: contact.phone || "",
    relationship: contact.relationship || "Other",
    email: contact.email || "",
  });

  setContactMessage("Editing contact: " + contact.name);
};

// DELETE CONTACT
const deleteContact = async (id) => {
  const confirmed = window.confirm(
    "Are you sure you want to delete this contact?"
  );

  if (!confirmed) return;

  const token = sessionStorage.getItem("safeherToken");

  try {
    const response = await fetch(
      `http://localhost:5000/api/contacts/${id}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not delete contact.");
    }

    setContactMessage(data.message);
    await loadContacts();
  } catch (error) {
    setContactMessage(error.message);
  }
};

  // --------------------------------
  // LOGOUT
  // --------------------------------

  const handleLogout = () => {
    sessionStorage.removeItem("safeherToken");
    sessionStorage.removeItem("safeherUser");

    setLoggedInUser(null);
    setShowDashboard(false);
    setActiveTab("Dashboard");
    setShowLogin(false);
    setShowSOS(false);

    setEmergencyHistory([]);
    setHistoryMessage("");
    setLoginMessage("");
  };



// GET CURRENT LOCATION ONCE
const getCurrentLocation = () => {
  if (!navigator.geolocation) {
    setLocationMessage("Your browser does not support GPS.");
    return;
  }

  setLocationLoading(true);
  setLocationMessage("Getting your current location...");

  navigator.geolocation.getCurrentPosition(
    (position) => {
      setLiveLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        updatedAt: new Date().toLocaleString(),
      });

      setLocationMessage("Your current location is available.");
      setLocationLoading(false);
    },
    (error) => {
      setLocationMessage(
        error.code === 1
          ? "Location permission denied. Please allow GPS access."
          : error.code === 3
          ? "Location request timed out. Please try again."
          : "Unable to get your location."
      );

      setLocationLoading(false);
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    }
  );
};

// START LIVE LOCATION TRACKING
const startLiveLocation = () => {
  if (!navigator.geolocation) {
    setLocationMessage("GPS is not supported by this browser.");
    return;
  }

  if (watchIdRef.current !== null) return;

  ensureNotifyPermission();
  setLocationMessage("Starting live location...");
  setLocationLoading(true);

  watchIdRef.current = navigator.geolocation.watchPosition(
    (position) => {
      setLiveLocation({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        updatedAt: new Date().toLocaleString(),
      });

      setLocationMessage("Live location tracking is active.");
      setLocationLoading(false);
      setLocationWatching(true);
    },
    (error) => {
      setLocationMessage(
        error.code === 1
          ? "Location permission denied."
          : "Unable to update your location."
      );

      setLocationLoading(false);

      if (error.code === 1) {
        stopLiveLocation();
      }
    },
    {
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: 15000,
    }
  );
};

// STOP LIVE LOCATION TRACKING
const stopLiveLocation = () => {
  if (watchIdRef.current !== null) {
    navigator.geolocation.clearWatch(watchIdRef.current);
    watchIdRef.current = null;
  }

  setLocationWatching(false);
  setLocationLoading(false);
  setLocationMessage("Live location tracking stopped.");
};

  // --------------------------------
  // ZONE DETECTION + NOTIFICATION
  // --------------------------------

  const ensureNotifyPermission = () => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  };

  useEffect(() => {
    if (!liveLocation) return;

    const zone = findZone(liveLocation.latitude, liveLocation.longitude);
    const zoneId = zone ? zone.id : null;

    if (zoneId === lastZoneIdRef.current) return;
    lastZoneIdRef.current = zoneId;

    if (!zone) return;

    const t = ZONE_TYPES[zone.type];
    const text = `${t.icon} ${zone.name}: ${t.message}`;

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setZoneToast({ type: zone.type, text });

    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(`SafeHer - ${t.label}`, { body: `${zone.name}. ${t.message}` });
    }

    if (zone.type === "risky" && navigator.vibrate) {
      navigator.vibrate([300, 150, 300]);
    }
  }, [liveLocation]);

  useEffect(() => {
    if (!zoneToast) return;
    const id = setTimeout(() => setZoneToast(null), 8000);
    return () => clearTimeout(id);
  }, [zoneToast]);

  // --------------------------------
  // PATTERN SOS - load saved pattern
  // --------------------------------


  const savePattern = (pattern) => {
    try {
      localStorage.setItem(patternKey, pattern);
    } catch {
      /* ignore */
    }
    setPatternVersion((v) => v + 1);
    setSettingPattern(false);
    setSosMessage("Secret SOS pattern saved.");
  };

  const clearPattern = () => {
    try {
      localStorage.removeItem(patternKey);
    } catch {
      /* ignore */
    }
    setPatternVersion((v) => v + 1);
  };

  // OPEN DASHBOARD
  const openDashboard = () => {
    setActiveTab("Dashboard");
    setShowDashboard(true);
  };

  // --------------------------------
  // AUTO LOAD EMERGENCY HISTORY
  // --------------------------------

  useEffect(() => {
    if (showDashboard && activeTab === "Emergency History") {
      loadEmergencyHistory();
    }
  }, [showDashboard, activeTab]);


  // AUTO LOAD TRUSTED CONTACTS
useEffect(() => {
  if (showDashboard && activeTab === "Trusted Contacts") {
    loadContacts();
  }
}, [showDashboard, activeTab]);

// STOP LIVE LOCATION WHEN LEAVING THE TAB
useEffect(() => {
  if (!showDashboard || activeTab !== "Live Location") {
    stopLiveLocation();
  }

  return () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation?.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  };
}, [showDashboard, activeTab]);
  // --------------------------------
  // MAIN JSX
  // --------------------------------

  return (
    <div className="site-wrapper" id="home">

      {zoneToast && (
        <div
          className={`zone-toast zone-toast-${zoneToast.type}`}
          role="alert"
          onClick={() => setZoneToast(null)}
        >
          {zoneToast.text}
        </div>
      )}

      {/* HOME NAVBAR */}

      {!showDashboard && (
        <header className="navbar">

          <a href="#home" className="brand">
            <span className="brand-icon">🛡️</span>

            <span>
              <strong>SafeHer</strong>
              <small>Safety · Support · Always</small>
            </span>
          </a>

          <button
            type="button"
            className="menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            ☰
          </button>

          <nav
            className={menuOpen ? "nav-links open" : "nav-links"}
          >
            <a href="#home" onClick={() => setMenuOpen(false)}>
              Home
            </a>

            <a href="#about" onClick={() => setMenuOpen(false)}>
              About
            </a>

            <a href="#features" onClick={() => setMenuOpen(false)}>
              Features
            </a>

            <a href="#tips" onClick={() => setMenuOpen(false)}>
              Safety Tips
            </a>

            <a href="#contact" onClick={() => setMenuOpen(false)}>
              Contact
            </a>
          </nav>

          <div className="nav-actions">

            {loggedInUser ? (
              <>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={openDashboard}
                >
                  Dashboard
                </button>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setLoginMessage("");
                    setShowLogin(true);
                  }}
                >
                  Login
                </button>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setRegisterMessage("");
                    setShowRegister(true);
                  }}
                >
                  Register
                </button>
              </>
            )}

          </div>
        </header>
      )}
{/* DASHBOARD SOS ALERT */}
{dashboardAlert && (
  <div className="safeher-alert" role="alert">
    <span>{dashboardAlert}</span>

    <button
      type="button"
      onClick={() => setDashboardAlert("")}
      aria-label="Dismiss alert"
    >
      ×
    </button>
  </div>
)}
      {/* DASHBOARD PAGE */}

      {showDashboard && loggedInUser && (
        <section className="dashboard-layout">

          {/* LEFT SIDEBAR */}

          <aside className="dashboard-sidebar">

            <a href="#home" className="sidebar-brand">
              🛡️ <strong>SafeHer</strong>
            </a>

            <p className="sidebar-label">MAIN MENU</p>

            <nav className="sidebar-menu">

              {dashboardTabs.map((tab) => (
                <button
                  type="button"
                  key={tab.title}
                  className={`sidebar-link ${
                    activeTab === tab.title ? "active" : ""
                  }`}
                  onClick={() => setActiveTab(tab.title)}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.title}</span>
                </button>
              ))}

            </nav>

            <div className="sidebar-bottom">

              <button
                type="button"
                className="sidebar-link"
                onClick={() => setShowDashboard(false)}
              >
                <span>🏠</span>
                <span>Back to Home</span>
              </button>

              <button
                type="button"
                className="sidebar-link logout-link"
                onClick={handleLogout}
              >
                <span>🚪</span>
                <span>Logout</span>
              </button>

            </div>
          </aside>

          {/* DASHBOARD CONTENT */}

          <div className="dashboard-main">

            {/* DASHBOARD TOPBAR */}

            <header className="dashboard-topbar">

              <div>
                <span className="section-label">
                  SAFEHER ACCOUNT
                </span>

                <h2>{activeTab}</h2>

                <p>
                  Welcome back, {loggedInUser.name}!
                </p>
              </div>

              <div className="dashboard-avatar">
                {loggedInUser.name?.charAt(0).toUpperCase()}
              </div>

            </header>

            {/* DASHBOARD HOME */}

            {activeTab === "Dashboard" && (
              <>
                <div className="dashboard-welcome">
                  <h2>Your Safety, Our Priority 💗</h2>

                  <p>
                    Manage your personal safety information
                    from one place.
                  </p>
                </div>

                <div className="dashboard-grid">

                  {dashboardTabs
                    .filter((tab) => tab.title !== "Dashboard")
                    .map((tab) => (
                      <button
                        type="button"
                        key={tab.title}
                        className="dashboard-card"
                        onClick={() => setActiveTab(tab.title)}
                      >
                        <span>{tab.icon}</span>

                        <h3>{tab.title}</h3>

                        <p>
                          {tab.title === "My Profile" &&
                            "View your account information."}

                          {tab.title === "Trusted Contacts" &&
                            "Manage your trusted people."}

                          {tab.title === "Live Location" &&
                            "Access location features."}

                          {tab.title === "Emergency SOS" &&
                            "Activate emergency SOS."}

                          {tab.title === "Emergency History" &&
                            "View your previous emergency records."}
                        </p>
                      </button>
                    ))}

                </div>
              </>
            )}

            {/* MY PROFILE */}

            {activeTab === "My Profile" && (
              <div className="dashboard-panel">

                <h3>👤 My Profile</h3>

                <div className="profile-row">
                  <strong>Full Name</strong>
                  <span>{loggedInUser.name}</span>
                </div>

                <div className="profile-row">
                  <strong>Email Address</strong>
                  <span>{loggedInUser.email}</span>
                </div>

                <div className="profile-row">
                  <strong>Phone Number</strong>
                  <span>{loggedInUser.phone}</span>
                </div>

                <div className="profile-row">
                  <strong>Account Status</strong>
                  <span className="status-active">Logged In</span>
                </div>

              </div>
            )}

            
{/* TRUSTED CONTACTS */}
{activeTab === "Trusted Contacts" && (
  <div className="dashboard-panel">
    <h3>👥 Trusted Contacts</h3>

    <p>
      Add your family members and trusted people for emergency support.
    </p>

    <form className="contact-form" onSubmit={saveContact}>
      <label>Full Name</label>
      <input
        type="text"
        placeholder="Enter contact name"
        value={contactForm.name}
        onChange={(e) =>
          setContactForm({ ...contactForm, name: e.target.value })
        }
        required
      />

      <label>Phone Number</label>
      <input
        type="tel"
        placeholder="Enter phone number"
        value={contactForm.phone}
        onChange={(e) =>
          setContactForm({ ...contactForm, phone: e.target.value })
        }
        required
      />

      <label>Relationship</label>
      <select
        value={contactForm.relationship}
        onChange={(e) =>
          setContactForm({
            ...contactForm,
            relationship: e.target.value,
          })
        }
      >
        <option>Family</option>
        <option>Friend</option>
        <option>Parent</option>
        <option>Sibling</option>
        <option>Spouse</option>
        <option>Other</option>
      </select>

      <label>Email (Optional)</label>
      <input
        type="email"
        placeholder="Enter email address"
        value={contactForm.email}
        onChange={(e) =>
          setContactForm({ ...contactForm, email: e.target.value })
        }
      />

      <div className="contact-form-actions">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={contactLoading}
        >
          {contactLoading
            ? "Saving..."
            : editingContactId
            ? "Update Contact"
            : "＋ Add Contact"}
        </button>

        {editingContactId && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setEditingContactId(null);
              setContactForm({
                name: "",
                phone: "",
                relationship: "Family",
                email: "",
              });
              setContactMessage("");
            }}
          >
            Cancel Edit
          </button>
        )}
      </div>
    </form>

    {contactMessage && (
      <p className="register-message" role="status">
        {contactMessage}
      </p>
    )}

    <div className="contact-heading">
      <h3>Saved Contacts ({contacts.length})</h3>

      <button
        type="button"
        className="btn btn-outline"
        onClick={loadContacts}
        disabled={contactLoading}
      >
        🔄 Refresh
      </button>
    </div>

    {contactLoading ? (
      <p>Loading contacts...</p>
    ) : contacts.length === 0 ? (
      <p>No trusted contacts added yet.</p>
    ) : (
      <div className="trusted-contact-list">
        {contacts.map((contact) => (
          <div className="trusted-contact-item" key={contact._id}>
            <div>
              <h4>👤 {contact.name}</h4>
              <p>📞 {contact.phone}</p>
              <p>Relationship: {contact.relationship}</p>
              {contact.email && <p>✉️ {contact.email}</p>}
            </div>

            <div className="contact-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => editContact(contact)}
              >
                ✏️ Edit
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => deleteContact(contact._id)}
              >
                🗑️ Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)}

           
{/* LIVE LOCATION */}
{activeTab === "Live Location" && (
  <div className="dashboard-panel">
    <h3>📍 Live Location</h3>

    <p>
      Allow GPS access to view your current location and track location
      updates while this page remains open.
    </p>

    <div className="location-actions">
      <button
        type="button"
        className="btn btn-primary"
        onClick={getCurrentLocation}
        disabled={locationLoading}
      >
        {locationLoading ? "Getting Location..." : "📍 Get Current Location"}
      </button>

      {!locationWatching ? (
        <button
          type="button"
          className="btn btn-outline"
          onClick={startLiveLocation}
        >
          ▶ Start Live Tracking
        </button>
      ) : (
        <button
          type="button"
          className="btn btn-outline"
          onClick={stopLiveLocation}
        >
          ⏹ Stop Live Tracking
        </button>
      )}
    </div>

    {locationMessage && (
      <p className="register-message" role="status">
        {locationMessage}
      </p>
    )}

    {locationWatching && (
      <p className="location-active">
        <span className="location-dot"></span>
        Live location tracking is active
      </p>
    )}

    {liveLocation && (
      <div className="location-details">
        <h4>📍 Your Current Location</h4>

        <div className="profile-row">
          <strong>Latitude</strong>
          <span>{liveLocation.latitude}</span>
        </div>

        <div className="profile-row">
          <strong>Longitude</strong>
          <span>{liveLocation.longitude}</span>
        </div>

        <div className="profile-row">
          <strong>GPS Accuracy</strong>
          <span>{Math.round(liveLocation.accuracy)} meters</span>
        </div>

        <div className="profile-row">
          <strong>Last Updated</strong>
          <span>{liveLocation.updatedAt}</span>
        </div>

        <a
          className="btn btn-outline"
          href={`https://www.google.com/maps?q=${liveLocation.latitude},${liveLocation.longitude}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          🗺️ Open Location in Google Maps
        </a>
      </div>
    )}

    {!liveLocation && (
      <p>Your GPS location has not been loaded yet.</p>
    )}

    {/* ZONE MAP */}
    <div className="zone-section">
      <h4>🗺️ Safety Zone Map</h4>

      <div className="zone-legend">
        {Object.entries(ZONE_TYPES).map(([key, t]) => (
          <span key={key} className="zone-chip" style={{ borderColor: t.color, color: t.color }}>
            {t.icon} {t.label}
          </span>
        ))}
      </div>

      {currentZone ? (
        <p
          className="zone-current"
          style={{ background: ZONE_TYPES[currentZone.type].color }}
        >
          {ZONE_TYPES[currentZone.type].icon} You are in: {currentZone.name} ({ZONE_TYPES[currentZone.type].label})
        </p>
      ) : (
        liveLocation && (
          <p className="zone-current zone-none">You are outside all marked zones.</p>
        )
      )}

      <label className="zone-sim">
        <input
          type="checkbox"
          checked={simulateMode}
          onChange={(e) => {
            ensureNotifyPermission();
            setSimulateMode(e.target.checked);
          }}
        />
        Test mode: click on the map to simulate your location
      </label>

      <ZoneMap
        location={liveLocation}
        simulate={simulateMode}
        onSimulate={setLiveLocation}
      />
    </div>
  </div>
)}

            {/* EMERGENCY SOS */}

            {activeTab === "Emergency SOS" && (
              <div className="dashboard-panel">

                <span className="panel-icon">🚨</span>

                <h3>Emergency SOS</h3>

                <p>
                  Activate SOS to capture your current GPS
                  location and save it to the SafeHer database.
                </p>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setSosMessage("");
                    setShowSOS(true);
                  }}
                >
                  🚨 Open Emergency SOS
                </button>

                {/* PATTERN SOS */}
                <div className="pattern-section">
                  <h4>🔐 Secret Pattern SOS</h4>

                  {sosMessage && (
                    <p className="register-message" role="status">{sosMessage}</p>
                  )}

                  {!sosPattern || settingPattern ? (
                    <>
                      <p>Set a secret pattern. Drawing it later will send SOS instantly.</p>
                      <SosPattern mode="set" onSet={savePattern} />
                      {settingPattern && (
                        <button type="button" className="btn btn-outline" onClick={() => setSettingPattern(false)}>
                          Cancel
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <SosPattern
                        mode="verify"
                        savedPattern={sosPattern}
                        disabled={sosLoading}
                        onMatch={() => handleSOS(true)}
                      />
                      <div className="location-actions">
                        <button type="button" className="btn btn-outline" onClick={() => setSettingPattern(true)}>
                          Change Pattern
                        </button>
                        <button type="button" className="btn btn-outline" onClick={clearPattern}>
                          Remove Pattern
                        </button>
                      </div>
                    </>
                  )}
                </div>

              </div>
            )}

            {/* EMERGENCY HISTORY */}

            {activeTab === "Emergency History" && (
              <div className="dashboard-panel">

                <h3>📋 Emergency History</h3>

                <p>
                  View your previous emergency alerts and
                  saved GPS locations.
                </p>

                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={loadEmergencyHistory}
                  disabled={historyLoading}
                >
                  {historyLoading
                    ? "Loading..."
                    : "🔄 Refresh History"}
                </button>

                {historyMessage && (
                  <p className="register-message" role="status">
                    {historyMessage}
                  </p>
                )}

                {historyLoading ? (
                  <p>Loading emergency records...</p>
                ) : emergencyHistory.length === 0 ? (
                  <p>No emergency history found.</p>
                ) : (
                  <div className="emergency-history-list">

                   {[...new Map(
  emergencyHistory.map((item) => [item._id, item])
).values()].map((item) => (
  <div className="emergency-history-item" key={item._id}>

                        <h4>🚨 Emergency Alert</h4>

                        <div className="profile-row">
                          <strong>Date & Time</strong>

                          <span>
                            {item.createdAt
                              ? new Date(item.createdAt).toLocaleString()
                              : "Date unavailable"}
                          </span>
                        </div>

                        <div className="profile-row">
                          <strong>Latitude</strong>
                          <span>{item.latitude}</span>
                        </div>

                        <div className="profile-row">
                          <strong>Longitude</strong>
                          <span>{item.longitude}</span>
                        </div>

                        <div className="profile-row">
                          <strong>GPS Accuracy</strong>

                          <span>
                            {item.accuracy != null
                              ? `${Math.round(item.accuracy)} meters`
                              : "Not available"}
                          </span>
                        </div>

                        <div className="profile-row">
                          <strong>Status</strong>

                          <span>
                            {item.status === "resolved"
                              ? "✅ Resolved"
                              : "🔴 Active"}
                          </span>
                        </div>

                        <div className="history-actions">

                          <a
                            href={`https://www.google.com/maps?q=${item.latitude},${item.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-outline"
                          >
                            📍 View on Google Maps
                          </a>

                          {item.status === "active" && (
                            <button
                              type="button"
                              className="btn btn-primary"
                              onClick={() =>
                                resolveEmergency(item._id)
                              }
                            >
                              ✓ Mark Resolved
                            </button>
                          )}

                        </div>

                      </div>
                    ))}

                  </div>
                )}

              </div>
            )}

          </div>
        </section>
      )}

      {/* HOME PAGE */}

      {!showDashboard && (
        <>
          <main>

            {/* HERO SECTION */}

            <section className="hero" id="about">

              <div className="hero-content">

                <span className="eyebrow">
                  ✦ YOUR SAFETY, OUR PRIORITY
                </span>

                <h1>
                  Women Safety &amp;
                  <span>
                    {" "}Emergency Assistance System
                  </span>
                </h1>

                <p>
                  Stay safe, stay connected. Get access to
                  safety resources, trusted contacts and
                  emergency assistance designed to support
                  women whenever they need it.
                </p>

                <div className="hero-actions">

                  <button
                    type="button"
                    className="btn btn-primary sos-trigger"
                    onClick={() => {
                      setSosMessage("");
                      setShowSOS(true);
                    }}
                  >
                    🚨 Emergency SOS <span>→</span>
                  </button>

                  <a className="btn btn-outline" href="#features">
                    ◉ Learn More
                  </a>

                </div>

                <div className="trust-note">
                  <span>✓</span>
                  Your safety matters. You are not alone.
                </div>

              </div>

              <div className="hero-visual">

                <div className="decor decor-one"></div>
                <div className="decor decor-two"></div>

                <div className="shield-art">
                  <span>🛡️</span>
                </div>

                <div className="hero-message">
                  <span>Be Safe</span>
                  <span>Be Strong</span>
                  <span>Be You ♡</span>
                </div>

                <div className="sos-orbit">

                  <button
                    type="button"
                    className="big-sos"
                    onClick={() => {
                      setSosMessage("");
                      setShowSOS(true);
                    }}
                    aria-label="Open Emergency SOS"
                  >
                    SOS
                  </button>

                </div>

                <p className="sos-caption">
                  Your safety comes first
                </p>

              </div>
            </section>

            {/* FEATURES SECTION */}

            <section className="features" id="features">

              {features.map((feature) => (
                <article
                  className="feature-card"
                  key={feature.title}
                >

                  <div className={`feature-icon ${feature.color}`}>
                    {feature.icon}
                  </div>

                  <div>
                    <h3>{feature.title}</h3>
                    <p>{feature.text}</p>
                  </div>

                </article>
              ))}

            </section>

            {/* SAFETY TIPS */}

            <section className="tips-section" id="tips">

              <div className="tips-intro">

                <span className="section-label">
                  SAFETY FIRST
                </span>

                <h2>Safety Tips</h2>

                <p>
                  Small steps can make a big difference.
                </p>

                <a className="btn btn-purple" href="#contact">
                  Get Safety Support →
                </a>

              </div>

              <div className="tips-grid">

                {tips.map((tip, index) => (
                  <article
                    className="tip-card"
                    key={tip.title}
                  >

                    <div className="tip-icon">
                      {tip.icon}
                    </div>

                    <h3>
                      {index + 1}. {tip.title}
                    </h3>

                    <p>{tip.text}</p>

                  </article>
                ))}

              </div>
            </section>

            {/* CONTACT SECTION */}

            <section className="support-section" id="contact">

              <div>

                <span className="section-label">
                  HERE FOR YOU
                </span>

                <h2>You deserve to feel safe.</h2>

                <p>
                  Build your safety network by identifying
                  trusted people and keeping emergency
                  information accessible.
                </p>

              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setRegisterMessage("");
                  setShowRegister(true);
                }}
              >
                Get Started →
              </button>

            </section>

          </main>

          {/* FOOTER */}

          <footer className="footer">

            <a href="#home" className="brand footer-brand">

              <span className="brand-icon">🛡️</span>

              <span>
                <strong>SafeHer</strong>
                <small>Safety · Support · Always</small>
              </span>

            </a>

            <p>Together for a safer tomorrow 💗</p>

            <a href="#home">Back to top ↑</a>

          </footer>
        </>
      )}

      {/* SOS MODAL */}

      {showSOS && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget && !sosLoading) {
              setShowSOS(false);
              setSosMessage("");
            }
          }}
        >

          <div
            className="sos-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="sos-title"
          >

            <span className="modal-icon">🚨</span>

            <h2 id="sos-title">Emergency SOS</h2>

            <p>
              Activate SOS to capture your current GPS location
              and save it to the SafeHer emergency database.
            </p>

            {sosMessage && (
              <p className="register-message" role="status">
                {sosMessage}
              </p>
            )}

            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handleSOS()}
              disabled={sosLoading}
            >
              {sosLoading
                ? "Processing..."
                : "🚨 Activate SOS"}
            </button>

            {sosPattern ? (
              <div className="pattern-section">
                <p>or draw your secret pattern</p>
                <SosPattern
                  mode="verify"
                  savedPattern={sosPattern}
                  disabled={sosLoading}
                  onMatch={() => handleSOS(true)}
                />
              </div>
            ) : (
              <p style={{ fontSize: "12px", marginTop: "10px" }}>
                Tip: set a secret pattern from Dashboard → Emergency SOS for one-gesture SOS.
              </p>
            )}

            <button
              type="button"
              className="btn btn-outline"
              style={{ marginTop: "10px" }}
              disabled={sosLoading}
              onClick={() => {
                setShowSOS(false);
                setSosMessage("");
              }}
            >
              Close
            </button>

            <p style={{ fontSize: "12px", marginTop: "15px" }}>
              Note: This version saves your GPS location only.
              SMS and phone calls are not activated.
            </p>

          </div>
        </div>
      )}

      {/* REGISTRATION MODAL */}

      {showRegister && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowRegister(false);
            }
          }}
        >

          <div
            className="sos-modal register-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="register-title"
          >

            <button
              type="button"
              className="register-close"
              onClick={() => setShowRegister(false)}
              aria-label="Close registration form"
            >
              ×
            </button>

            <span className="modal-icon">🛡️</span>

            <h2 id="register-title">Create Your Account</h2>

            <p>
              Join SafeHer and take a step towards safety.
            </p>

            <form
              onSubmit={handleRegister}
              className="register-form"
            >

              <label htmlFor="register-name">
                Full Name
              </label>

              <input
                id="register-name"
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value,
                  })
                }
                required
              />

              <label htmlFor="register-email">
                Email Address
              </label>

              <input
                id="register-email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    email: e.target.value,
                  })
                }
                required
              />

              <label htmlFor="register-phone">
                Phone Number
              </label>

              <input
                id="register-phone"
                type="tel"
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    phone: e.target.value,
                  })
                }
                required
              />

              <label htmlFor="register-password">
                Password
              </label>

              <input
                id="register-password"
                type="password"
                placeholder="At least 8 characters"
                value={formData.password}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    password: e.target.value,
                  })
                }
                minLength={8}
                required
              />

              <button
                type="submit"
                className="btn btn-primary register-submit"
                disabled={registerLoading}
              >
                {registerLoading
                  ? "Creating Account..."
                  : "Create Account"}
              </button>

              {registerMessage && (
                <p className="register-message" role="status">
                  {registerMessage}
                </p>
              )}

              <p className="auth-switch">
                Already have an account?{" "}

                <button
                  type="button"
                  onClick={() => {
                    setShowRegister(false);
                    setRegisterMessage("");
                    setLoginMessage("");
                    setShowLogin(true);
                  }}
                >
                  Login
                </button>
              </p>

            </form>
          </div>
        </div>
      )}

      {/* LOGIN MODAL */}

      {showLogin && (
        <div
          className="modal-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowLogin(false);
            }
          }}
        >

          <div
            className="sos-modal register-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="login-title"
          >

            <button
              type="button"
              className="register-close"
              onClick={() => setShowLogin(false)}
              aria-label="Close login form"
            >
              ×
            </button>

            <span className="modal-icon">🛡️</span>

            <h2 id="login-title">Welcome Back!</h2>

            <p>Login to your SafeHer account.</p>

            <form
              onSubmit={handleLogin}
              className="register-form"
            >

              <label htmlFor="login-email">
                Email Address
              </label>

              <input
                id="login-email"
                type="email"
                placeholder="Enter your registered email"
                value={loginData.email}
                onChange={(e) =>
                  setLoginData({
                    ...loginData,
                    email: e.target.value,
                  })
                }
                required
              />

              <label htmlFor="login-password">
                Password
              </label>

              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={loginData.password}
                onChange={(e) =>
                  setLoginData({
                    ...loginData,
                    password: e.target.value,
                  })
                }
                required
              />

              <button
                type="submit"
                className="btn btn-primary register-submit"
                disabled={loginLoading}
              >
                {loginLoading ? "Logging in..." : "Login"}
              </button>

              {loginMessage && (
                <p className="register-message" role="status">
                  {loginMessage}
                </p>
              )}

              <p className="auth-switch">
                Don't have an account?{" "}

                <button
                  type="button"
                  onClick={() => {
                    setShowLogin(false);
                    setLoginMessage("");
                    setRegisterMessage("");
                    setShowRegister(true);
                  }}
                >
                  Register
                </button>
              </p>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default App;
