import { useLocation } from "react-router-dom";
import { ShieldCheck, LockKeyhole, FileText } from "lucide-react";
import PageHero from "../components/common/PageHero";
const privacy = [
  [
    "Information we collect",
    "We collect only the information necessary to process your loan enquiry and improve our services. This may include your name, contact details, employment information, financial details and any documentation required for loan processing.",
  ],
  [
    "How we use your information",
    "Your information is used to understand your financial requirements, select suitable loan products, process your application and coordinate with our partner lending institutions. We may also use it to communicate updates regarding your loan journey and improve our services.",
  ],
  [
    "Information sharing",
    "Your information may be shared with our partner banks, NBFCs and regulated financial institutions only for loan processing purposes. We do not sell or misuse your personal data under any circumstances.",
  ],
  [
    "Data security",
    "We employ appropriate technical and organisational measures to protect your personal information against unauthorised access, alteration, disclosure or destruction. Your information is handled with strict confidentiality.",
  ],
  [
    "Updates to this policy",
    "SND FINSERV reserves the right to modify this Privacy Policy from time to time. Any changes will be posted on this page. Continued use of our website after changes constitutes acceptance of the updated policy.",
  ],
];
const terms = [
  [
    "Use of website",
    "By accessing and using this website, you agree to comply with these Terms & Conditions. If you do not agree with any part of these terms, please do not use the website.",
  ],
  [
    "Nature of services",
    "SND FINSERV provides loan consultation and application assistance and connects customers with Banks, NBFCs and RBI-regulated lending institutions. Loan approval, interest rates, eligibility, disbursement and other lending decisions are made solely by the respective lending institution.",
  ],
  [
    "No guarantee of approval",
    "Submitting an enquiry or application does not guarantee loan approval or disbursement. All applications are subject to the lender’s eligibility criteria, verification, internal policies and final decision.",
  ],
  [
    "Accuracy of information",
    "You are responsible for ensuring that the information and documents you provide are accurate, complete and up to date.",
  ],
  [
    "Third-party institutions",
    "Our services may involve third-party banks, NBFCs, financial institutions and application platforms. Their terms, privacy policies and decisions apply independently.",
  ],
  [
    "Changes to these terms",
    "SND FINSERV may update these terms from time to time. Updated terms will be published on this page.",
  ],
];
export default function LegalPage() {
  const isTerms = useLocation().pathname === "/terms";
  const title = isTerms ? "Terms & Conditions" : "Privacy Policy";
  const sections = isTerms ? terms : privacy;
  return (
    <>
      <PageHero
        title={title}
        badge="Legal information"
        description={
          isTerms
            ? "Please read these terms carefully before using our services."
            : "Your privacy matters. Learn how we collect, use and protect your personal information."
        }
      />
      <section className="section-pad legal-section">
        <div className="container legal-container">
          <div className="legal-intro">
            <ShieldCheck size={22} />
            <p>
              {isTerms
                ? "By using this website, you agree to the following terms. They govern your use of our services."
                : "SND FINSERV respects your privacy and protects your personal information. We collect only the information necessary to process your loan enquiry and improve our services."}
            </p>
          </div>
          <div className="legal-list">
            {sections.map(([heading, content], i) => (
              <article className="legal-card" key={heading} data-reveal>
                <span className="legal-index">0{i + 1}</span>
                <div>
                  <h2>{heading}</h2>
                  <p>{content}</p>
                </div>
                {isTerms ? (
                  <FileText size={20} />
                ) : i === 3 ? (
                  <LockKeyhole size={20} />
                ) : (
                  <ShieldCheck size={20} />
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
