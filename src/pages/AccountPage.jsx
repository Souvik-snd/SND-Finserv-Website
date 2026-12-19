
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Clock3,
  CheckCircle2,
  UploadCloud,
  UserRound,
  Bell,
  ArrowUpRight,
  ChevronRight,
  LogOut,
  Settings,
  ShieldCheck,
  CalendarDays,
  CircleHelp,
  Wallet,
  Eye,
} from "lucide-react";

import { authStorage } from "../utils/authStorage";

const demoApplications = [
  {
    id: "SND-DEMO-001",
    type: "Personal Loan",
    amount: "₹3,00,000",
    date: "15 Dec 2026",
    status: "Under Review",
    progress: 75,
    steps: ["Submitted", "Documents", "Verification", "Decision"],
    currentStep: 2,
  },
  {
    id: "SND-DEMO-002",
    type: "Home Loan",
    amount: "₹25,00,000",
    date: "08 Dec 2026",
    status: "Completed",
    progress: 100,
    steps: ["Submitted", "Documents", "Verification", "Decision"],
    currentStep: 3,
  },
];

const demoActivities = [
  {
    title: "Application submitted",
    description: "Your Personal Loan application was submitted.",
    date: "15 Dec 2026",
    icon: FileText,
  },
  {
    title: "Documents received",
    description: "Your identity documents were received.",
    date: "16 Dec 2026",
    icon: UploadCloud,
  },
  {
    title: "Verification in progress",
    description: "Your application is currently under review.",
    date: "17 Dec 2026",
    icon: ShieldCheck,
  },
];

const demoDocuments = [
  { name: "PAN Card", status: "Verified" },
  { name: "Aadhaar Card", status: "Verified" },
  { name: "Bank Statement", status: "Received" },
  { name: "Income Proof", status: "Pending" },
];

function StatusBadge({ status }) {
  const className =
    status === "Completed" || status === "Verified"
      ? "status-success"
      : status === "Pending"
        ? "status-pending"
        : status === "Received"
          ? "status-info"
          : "status-warning";

  return (
    <span className={`dashboard-status ${className}`}>
      {status}
    </span>
  );
}

function StatCard({ icon: Icon, label, value, note }) {
  return (
    <article className="dashboard-stat-card">
      <div className="dashboard-stat-top">
        <span className="dashboard-stat-icon">
          <Icon size={20} />
        </span>
        <span className="dashboard-stat-note">{note}</span>
      </div>
      <h3>{value}</h3>
      <p>{label}</p>
    </article>
  );
}

export default function AccountPage() {
  const navigate = useNavigate();
  const user = authStorage.getUser();

  const displayName = user?.name || "Customer";
  const firstName = displayName.split(" ")[0];

  const handleLogout = () => {
    authStorage.clearUser();
    navigate("/", { replace: true });
  };

  return (
    <main className="customer-dashboard">
      <div className="container">

        {/* DASHBOARD HEADER */}
        <header className="dashboard-header">
          <div>
            <span className="dashboard-eyebrow">
              CUSTOMER PORTAL
            </span>
            <h1>
              Welcome back, <span>{firstName.toUpperCase()}</span>
            </h1>
            <p>
              Here's an overview of your account and loan journey.
            </p>
          </div>

          <div className="dashboard-header-actions">
            <button
              type="button"
              className="dashboard-icon-button"
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={19} />
              <i />
            </button>

            <button
              type="button"
              className="dashboard-profile-button"
              onClick={() => navigate("/account")}
            >
              <span className="dashboard-avatar">
                {firstName.charAt(0).toUpperCase()}
              </span>
              <span>
                <b>{displayName}</b>
                <small>Customer account</small>
              </span>
            </button>
          </div>
        </header>

        {/* DEMO NOTICE */}
        <div className="dashboard-demo-notice">
          <span><Eye size={17} /></span>
          <p>
            <b>{firstName.toUpperCase()}'s Dashboard</b>
            These loan applications, statuses and activities are
            illustrative sample data for demonstration purposes.
          </p>
        </div>

        {/* STATISTICS */}
        <section className="dashboard-stats">
          <StatCard
            icon={FileText}
            label="Total Applications"
            value="02"
            note="All time"
          />
          <StatCard
            icon={Clock3}
            label="Under Review"
            value="01"
            note="In progress"
          />
          <StatCard
            icon={CheckCircle2}
            label="Completed"
            value="01"
            note="Processed"
          />
          <StatCard
            icon={UploadCloud}
            label="Documents"
            value="03/04"
            note="Submitted"
          />
        </section>

        {/* MAIN DASHBOARD GRID */}
        <div className="dashboard-main-grid">

          {/* APPLICATIONS */}
          <section className="dashboard-panel dashboard-applications">
            <div className="dashboard-panel-heading">
              <div>
                <span className="dashboard-eyebrow">
                  YOUR FINANCIAL JOURNEY
                </span>
                <h2>Loan Applications</h2>
              </div>

              <button
                type="button"
                className="dashboard-text-button"
                onClick={() => navigate("/contact")}
              >
                Need help? <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="dashboard-application-list">
              {demoApplications.map((application) => (
                <article
                  className="dashboard-application-card"
                  key={application.id}
                >
                  <div className="dashboard-application-top">
                    <div className="dashboard-loan-icon">
                      <Wallet size={21} />
                    </div>

                    <div className="dashboard-loan-info">
                      <h3>{application.type}</h3>
                      <small>{application.id}</small>
                    </div>

                    <StatusBadge status={application.status} />
                  </div>

                  <div className="dashboard-application-details">
                    <div>
                      <small>Requested amount</small>
                      <strong>{application.amount}</strong>
                    </div>
                    <div>
                      <small>Application date</small>
                      <strong>{application.date}</strong>
                    </div>
                  </div>

                  <div className="dashboard-progress-heading">
                    <span>Application progress</span>
                    <b>{application.progress}%</b>
                  </div>

                  <div className="dashboard-progress-track">
                    <span
                      style={{ width: `${application.progress}%` }}
                    />
                  </div>

                  <div className="dashboard-steps">
                    {application.steps.map((step, index) => (
                      <div
                        className={
                          index <= application.currentStep
                            ? "dashboard-step completed"
                            : "dashboard-step"
                        }
                        key={step}
                      >
                        <span>
                          {index < application.currentStep ? (
                            <CheckCircle2 size={14} />
                          ) : (
                            index + 1
                          )}
                        </span>
                        <small>{step}</small>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>

            <div className="dashboard-application-footer">
              <span>Looking for another loan?</span>
              <button
                type="button"
                onClick={() => navigate("/loans/personal-loan")}
              >
                Explore loan products <ArrowUpRight size={16} />
              </button>
            </div>
          </section>

          {/* PROFILE CARD */}
          <aside className="dashboard-side-column">
            <section className="dashboard-panel dashboard-profile-card">
              <div className="dashboard-panel-heading">
                <div>
                  <span className="dashboard-eyebrow">
                    ACCOUNT
                  </span>
                  <h2>My Profile</h2>
                </div>

                <UserRound size={20} />
              </div>

              <div className="dashboard-profile-identity">
                <div className="dashboard-large-avatar">
                  {firstName.charAt(0).toUpperCase()}
                </div>
                <h3>{displayName}</h3>
                <p>{user?.email || "No email provided"}</p>
                <span className="dashboard-account-tag">
                  <ShieldCheck size={13} /> Demo Account
                </span>
              </div>

              <div className="dashboard-profile-details">
                <div>
                  <span>Mobile number</span>
                  <b>{user?.mobile || "Not provided"}</b>
                </div>
                <div>
                  <span>Account type</span>
                  <b>Individual Customer</b>
                </div>
                <div>
                  <span>Account status</span>
                  <StatusBadge status="Active" />
                </div>
              </div>

              <button
                type="button"
                className="dashboard-outline-button"
                onClick={() => navigate("/contact")}
              >
                Contact support <ArrowUpRight size={16} />
              </button>
            </section>

            {/* DOCUMENTS */}
            <section className="dashboard-panel dashboard-documents">
              <div className="dashboard-panel-heading">
                <div>
                  <span className="dashboard-eyebrow">
                    DOCUMENT CENTRE
                  </span>
                  <h2>My Documents</h2>
                </div>
                <FileText size={20} />
              </div>

              {demoDocuments.map((document) => (
                <div
                  className="dashboard-document-row"
                  key={document.name}
                >
                  <span className="dashboard-document-icon">
                    <FileText size={17} />
                  </span>
                  <b>{document.name}</b>
                  <StatusBadge status={document.status} />
                </div>
              ))}

              <p className="dashboard-document-note">
                Document upload functionality will be available
                when the application backend is integrated.
              </p>
            </section>
          </aside>
        </div>

        {/* BOTTOM GRID */}
        <div className="dashboard-bottom-grid">

          {/* RECENT ACTIVITY */}
          <section className="dashboard-panel">
            <div className="dashboard-panel-heading">
              <div>
                <span className="dashboard-eyebrow">
                  ACCOUNT UPDATES
                </span>
                <h2>Recent Activity</h2>
              </div>
              <CalendarDays size={20} />
            </div>

            <div className="dashboard-activity-list">
              {demoActivities.map((activity, index) => {
                const Icon = activity.icon;

                return (
                  <div
                    className="dashboard-activity-item"
                    key={activity.title}
                  >
                    <span className="dashboard-activity-icon">
                      <Icon size={17} />
                    </span>

                    <div>
                      <b>{activity.title}</b>
                      <p>{activity.description}</p>
                      <small>{activity.date}</small>
                    </div>

                    {index === 0 && (
                      <span className="dashboard-new-tag">
                        Latest
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* QUICK LINKS */}
          <section className="dashboard-panel dashboard-quick-links">
            <div className="dashboard-panel-heading">
              <div>
                <span className="dashboard-eyebrow">
                  QUICK ACCESS
                </span>
                <h2>Quick Actions</h2>
              </div>
              <LayoutDashboard size={20} />
            </div>

            <button
              type="button"
              onClick={() => navigate("/loans/personal-loan")}
            >
              <span><Wallet size={18} /></span>
              <b>Explore Loan Products</b>
              <ChevronRight size={17} />
            </button>

            <button
              type="button"
              onClick={() => navigate("/contact")}
            >
              <span><CircleHelp size={18} /></span>
              <b>Contact Support</b>
              <ChevronRight size={17} />
            </button>

            <button
              type="button"
              onClick={() => navigate("/contact")}
            >
              <span><Settings size={18} /></span>
              <b>Account Assistance</b>
              <ChevronRight size={17} />
            </button>

            <button
              type="button"
              className="dashboard-logout-button"
              onClick={handleLogout}
            >
              <span><LogOut size={18} /></span>
              <b>Sign Out</b>
              <ChevronRight size={17} />
            </button>
          </section>
        </div>

        {/* FOOTER */}
        <footer className="dashboard-footer">
          <span>© {new Date().getFullYear()} SND FINSERV. All rights reserved.</span>
          <span>Secure Customer Portal</span>
        </footer>

      </div>
    </main>
  );
}
