import { useState } from "react";
import { Send, CheckCircle2, AlertCircle } from "lucide-react";

import useAsyncSubmit from "../../hooks/useAsyncSubmit";
import { submitContactEnquiry } from "../../services/contactService";

const initial = {
  name: "",
  email: "",
  phone: "",
  loanType: "",
  message: "",
};

export default function ContactForm() {
  const [form, setForm] = useState(initial);

  const { status, message, run } = useAsyncSubmit(submitContactEnquiry);

  const update = (e) => {
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  };

  const handle = async (e) => {
    e.preventDefault();

    try {
      await run(form);
      setForm(initial);
    } catch {
      // Error feedback is handled by useAsyncSubmit.
    }
  };

  return (
    <form className="contact-form" onSubmit={handle}>
      <div className="form-row">
        <label>
          Full name
          <input
            name="name"
            value={form.name}
            onChange={update}
            placeholder="Enter your full name"
            required
            minLength="2"
            autoComplete="name"
          />
        </label>

        <label>
          Email address
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={update}
            placeholder="you@example.com"
            required
            autoComplete="email"
          />
        </label>
      </div>

      <div className="form-row">
        <label>
          Phone number
          <input
            name="phone"
            type="tel"
            value={form.phone}
            onChange={update}
            placeholder="10-digit mobile number"
            pattern="[0-9+ ()-]{10,16}"
            required
            autoComplete="tel"
          />
        </label>

        <label>
          Loan requirement
          <select name="loanType" value={form.loanType} onChange={update}>
            <option value="">Choose a loan type</option>
            <option>Personal Loan</option>
            <option>Home Loan</option>
            <option>Loan Against Property</option>
            <option>Unsecured Business Loan</option>
            <option>Other Enquiry</option>
          </select>
        </label>
      </div>

      <label>
        How can we help?
        <textarea
          name="message"
          value={form.message}
          onChange={update}
          rows="4"
          placeholder="Briefly tell us about your financial requirements..."
          required
          minLength="5"
          style={{ resize: "none" }}
        />
      </label>

      <button
        className="button button-gold form-submit"
        type="submit"
        disabled={status === "loading"}
      >
        {status === "loading" ? "Sending enquiry…" : "Send enquiry"}
        <Send size={16} />
      </button>

      {message && (
        <p
          className={`form-feedback ${
            status === "success" ? "success" : "error"
          }`}
        >
          {status === "success" ? (
            <CheckCircle2 size={17} />
          ) : (
            <AlertCircle size={17} />
          )}

          <span>
            {message}
            {status === "success" ? "Submitted successfully!" : ""}
          </span>
        </p>
      )}
    </form>
  );
}
