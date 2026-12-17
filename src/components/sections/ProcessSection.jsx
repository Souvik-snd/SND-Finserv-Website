import {
  ClipboardList,
  SearchCheck,
  FileCheck2,
  Landmark,
  ArrowUpRight,
} from "lucide-react";
import SectionHeading from "../common/SectionHeading";
const steps = [
  [
    "Share your enquiry",
    "Tell us about your financial requirements and goals.",
    ClipboardList,
  ],
  [
    "Explore loan options",
    "We help you understand relevant products and lending partners.",
    SearchCheck,
  ],
  [
    "Complete documentation",
    "Get guidance on the documents required for your application.",
    FileCheck2,
  ],
  [
    "Lender review",
    "Your application is coordinated with the selected lending partner.",
    Landmark,
  ],
];
export default function ProcessSection() {
  return (
    <section className="section-pad process-section">
      <div className="container">
        <SectionHeading
          eyebrow="A simple, supported process"
          title="Your loan journey in four steps"
          description="From your first conversation to lender coordination, we help make each step easier to understand."
        />
        <div className="journey-wrap" data-reveal>
          <div className="journey-track">
            <span className="journey-track-fill" />
          </div>
          {steps.map(([title, desc, Icon], i) => (
            <article className="journey-step" key={title}>
              <div className="journey-marker">
                <span className="journey-number">0{i + 1}</span>
                <span className="journey-icon">
                  <Icon size={23} />
                </span>
              </div>
              <div className="journey-copy">
                <span className="journey-overline">STEP 0{i + 1}</span>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="process-foot">
          <span>Need help choosing a loan?</span>
          <a href="/contact" className="text-link">
            Speak with our team <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
