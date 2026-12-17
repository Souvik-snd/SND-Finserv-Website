
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  ChevronDown,
  ArrowUpRight,
  Play,
  Sun,
  Moon,
  Bell,
} from "lucide-react";
import { products } from "../../data/products";
import ApplyButton from "../common/ApplyButton";
import NotificationModal from "../Modals/NotificationModal";

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const location = useLocation();

  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || "light",
  );

  const productsActive = location.pathname.startsWith("/loans");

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
    theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  const closeMenus = () => {
    setMobileOpen(false);
    setProductsOpen(false);
  };

  const openNotifications = () => {
    closeMenus();
    setNotificationOpen(true);
  };

  useEffect(() => {
    closeMenus();
    setNotificationOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        closeMenus();
        setNotificationOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="site-header">
      <div className="header-inner">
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

          <div
            className={`nav-dropdown${productsOpen ? " is-open" : ""}${productsActive ? " has-active-child" : ""}`}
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
              className={`nav-link nav-trigger${productsActive ? " active" : ""}${productsOpen ? " open" : ""}`}
              onClick={() => setProductsOpen((open) => !open)}
              aria-expanded={productsOpen}
              aria-haspopup="true"
            >
              Products <ChevronDown className="nav-chevron" size={15} />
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
                    <ArrowUpRight className="dropdown-arrow" size={15} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          <a
            className="nav-app-link"
            href="/#mobile-app"
            aria-label="Google Play app coming soon"
          >
            <span className="nav-app-play">
              <Play size={12} fill="currentColor" />
            </span>
            <span className="nav-app-label">Google Play</span>
            <span className="nav-app-soon">Coming soon</span>
          </a>

          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `nav-link${isActive ? " active" : ""}`
            }
          >
            Contact
          </NavLink>

          <button
            className="notification-toggle"
            type="button"
            onClick={openNotifications}
            aria-label="View notifications"
            title="Notifications"
          >
            <Bell size={19} />
          </button>

          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <ApplyButton label="Apply now" className="header-cta" />
        </nav>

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

      {mobileOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <NavLink to="/" end onClick={closeMenus}>
            Home
          </NavLink>

          <NavLink to="/about" onClick={closeMenus}>
            About us
          </NavLink>

          <button
            className="mobile-products-toggle"
            type="button"
            onClick={() => setProductsOpen((open) => !open)}
            aria-expanded={productsOpen}
          >
            Loan products{" "}
            <ChevronDown
              className={
                productsOpen ? "mobile-chevron open" : "mobile-chevron"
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

          <a
            className="mobile-app-link"
            href="/#mobile-app"
            onClick={closeMenus}
          >
            <span className="nav-app-play">
              <Play size={13} fill="currentColor" />
            </span>
            <span>
              Google Play <small>Coming soon</small>
            </span>
          </a>

          <NavLink to="/contact" onClick={closeMenus}>
            Contact
          </NavLink>

          <button
            className="mobile-notification-toggle"
            type="button"
            onClick={openNotifications}
          >
            <Bell size={18} />
            Notifications
          </button>

          <button
            className="mobile-theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={themeLabel}
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>

          <ApplyButton label="Apply now" />
        </nav>
      )}

      <NotificationModal
        isOpen={notificationOpen}
        onClose={() => setNotificationOpen(false)}
      />
    </header>
  );
}
