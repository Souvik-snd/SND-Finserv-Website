
import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  Menu,
  X,
  ChevronDown,
  ArrowUpRight,
  Play,
  Sun,
  Moon,
  Bell,
  UserRound,
} from "lucide-react";

import { products } from "../../data/products";
import { authStorage } from "../../utils/authStorage";

import ApplyButton from "../common/ApplyButton";
import NotificationModal from "../Modals/NotificationModal";

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || "light"
  );

  const productsActive = location.pathname.startsWith("/loans");

  // THEME MANAGEMENT
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;

    try {
      localStorage.setItem("sndfinserv-theme", theme);
    } catch {
      /* storage may be unavailable */
    }
  }, [theme]);

  const toggleTheme = () =>
    setTheme((current) => (current === "dark" ? "light" : "dark"));

  const themeLabel =
    theme === "dark"
      ? "Switch to light mode"
      : "Switch to dark mode";

  // CLOSE NAVIGATION MENUS
  const closeMenus = () => {
    setMobileOpen(false);
    setProductsOpen(false);
  };

  // ACCOUNT NAVIGATION USING TEMPORARY LOCALSTORAGE AUTH
  const openAccount = () => {
    closeMenus();
    setNotificationOpen(false);

    const isAuthenticated = authStorage.isAuthenticated();

    if (isAuthenticated) {
      navigate("/account");
    } else {
      navigate("/signin", {
        state: {
          from: {
            pathname: "/account",
          },
        },
      });
    }
  };

  // NOTIFICATION MODAL
  const openNotifications = () => {
    closeMenus();
    setNotificationOpen(true);
  };

  // CLOSE MENUS WHEN ROUTE CHANGES
  useEffect(() => {
    closeMenus();
    setNotificationOpen(false);
  }, [location.pathname]);

  // ESCAPE KEY HANDLING
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        closeMenus();
        setNotificationOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <header className="site-header">
      <div className="header-inner">

        {/* BRAND */}
        <Link
          to="/"
          className="brand"
          onClick={closeMenus}
          aria-label="SND FINSERV home"
        >
          <img
            src="/images/logo.png"
            alt=""
            style={{ borderRadius: 100 }}
          />

          <span>
            <strong>
              SND <b>FINSERV</b>
            </strong>
            <small>A Brand Of Snd Credassure Pvt Ltd</small>
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="desktop-nav" aria-label="Main navigation">

          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `nav-link${isActive ? " active" : ""}`
            }
          >
            Home
          </NavLink>

          <NavLink
            to="/about"
            className={({ isActive }) =>
              `nav-link${isActive ? " active" : ""}`
            }
          >
            About us
          </NavLink>

          {/* PRODUCTS DROPDOWN */}
          <div
            className={`nav-dropdown${
              productsOpen ? " is-open" : ""
            }${productsActive ? " has-active-child" : ""}`}
            onMouseEnter={() => setProductsOpen(true)}
            onMouseLeave={() => setProductsOpen(false)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setProductsOpen(false);
              }
            }}
          >
            <button
              type="button"
              className={`nav-link nav-trigger${
                productsActive ? " active" : ""
              }${productsOpen ? " open" : ""}`}
              onClick={() => setProductsOpen((open) => !open)}
              aria-expanded={productsOpen}
              aria-haspopup="true"
            >
              Products
              <ChevronDown className="nav-chevron" size={15} />
            </button>

            {productsOpen && (
              <div className="dropdown-panel">
                <div className="dropdown-heading">
                  Explore loan solutions
                </div>

                {products.map((product) => (
                  <Link
                    key={product.slug}
                    to={`/loans/${product.slug}`}
                    onClick={closeMenus}
                  >
                    <span className="dropdown-dot" />

                    <span className="dropdown-copy">
                      <b>{product.name}</b>
                      <small>{product.tagline}</small>
                    </span>

                    <ArrowUpRight
                      className="dropdown-arrow"
                      size={15}
                    />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* GOOGLE PLAY - DESKTOP */}
          <Link
            className="nav-app-link"
            to="/#mobile-app"
            aria-label="Google Play app coming soon"
          >
            <span className="nav-app-play">
              <Play size={12} fill="currentColor" />
            </span>

            <span className="nav-app-label">Google Play</span>
            <span className="nav-app-soon">Coming soon</span>
          </Link>

          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `nav-link${isActive ? " active" : ""}`
            }
          >
            Contact
          </NavLink>

          {/* NOTIFICATIONS */}
          <button
            className="notification-toggle"
            type="button"
            onClick={openNotifications}
            aria-label="View notifications"
            title="Notifications"
          >
            <Bell size={19} />
          </button>

          {/* THEME */}
          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
          >
            {theme === "dark" ? (
              <Sun size={17} />
            ) : (
              <Moon size={17} />
            )}
          </button>

          {/* ACCOUNT */}
          <button
            type="button"
            className="header-account-button"
            onClick={openAccount}
          >
            <UserRound size={17} />
            Account
          </button>

          {/* APPLY NOW */}
          <ApplyButton
            label="Apply now"
            className="header-cta"
          />

        </nav>

        {/* MOBILE MENU BUTTON */}
        <button
          className="mobile-toggle"
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* MOBILE NAVIGATION */}
      {mobileOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">

          <NavLink to="/" end onClick={closeMenus}>
            Home
          </NavLink>

          <NavLink to="/about" onClick={closeMenus}>
            About us
          </NavLink>

          {/* MOBILE PRODUCTS */}
          <button
            className="mobile-products-toggle"
            type="button"
            onClick={() => setProductsOpen((open) => !open)}
            aria-expanded={productsOpen}
          >
            Loan products

            <ChevronDown
              className={
                productsOpen
                  ? "mobile-chevron open"
                  : "mobile-chevron"
              }
              size={16}
            />
          </button>

          {productsOpen && (
            <div className="mobile-products">
              {products.map((product) => (
                <Link
                  key={product.slug}
                  to={`/loans/${product.slug}`}
                  onClick={closeMenus}
                >
                  {product.name}
                  <ArrowUpRight size={14} />
                </Link>
              ))}
            </div>
          )}

          {/* GOOGLE PLAY - MOBILE */}
          <Link
            className="mobile-app-link"
            to="/#mobile-app"
            onClick={closeMenus}
          >
            <span className="nav-app-play">
              <Play size={13} fill="currentColor" />
            </span>

            <span>
              Google Play <small>Coming soon</small>
            </span>
          </Link>

          <NavLink to="/contact" onClick={closeMenus}>
            Contact
          </NavLink>

          {/* MOBILE NOTIFICATIONS */}
          <button
            className="mobile-notification-toggle"
            type="button"
            onClick={openNotifications}
          >
            <Bell size={18} />
            Notifications
          </button>

          {/* MOBILE THEME */}
          <button
            className="mobile-theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={themeLabel}
          >
            {theme === "dark" ? (
              <Sun size={17} />
            ) : (
              <Moon size={17} />
            )}

            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>

          {/* MOBILE ACCOUNT */}
          <button
            type="button"
            className="mobile-account-button"
            onClick={openAccount}
          >
            <UserRound size={18} />
            My Account
          </button>

          {/* MOBILE APPLY NOW */}
          <ApplyButton label="Apply now" />

        </nav>
      )}

      {/* NOTIFICATION MODAL */}
      <NotificationModal
        isOpen={notificationOpen}
        onClose={() => setNotificationOpen(false)}
      />

    </header>
  );
}
