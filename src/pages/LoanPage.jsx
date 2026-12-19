import { useParams, Navigate, Link } from "react-router-dom";
import {
  CheckCircle2,
  FileText,
  Users,
  Target,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import PageHero from "../components/common/PageHero";
import ApplyButton from "../components/common/ApplyButton";
import { products } from "../data/products";
import { applicationLinks } from "../config/site";
export default function LoanPage() {
  const { slug } = useParams();
  console.log("LoanPage slug:", slug); // Debugging line to check the slug value
  const p = products.find((x) => x.slug === slug);
  
  if (!p) return <Navigate to="/" replace />;
  const groups = [
    ["Key features", p.features, ShieldCheck],
    ["Eligibility", p.eligibility, Users],
    ["Required documents", p.documents, FileText],
    ["Common use cases", p.uses, Target],
  ];
  return (
    <>
      <PageHero
        title={p.name}
        badge="Loan solutions"
        description={p.description}
      />
      <section className="section-pad loan-detail-section">
        <div className="container loan-detail-grid">
          <div className="loan-detail-main">
            <span className="eyebrow">UNDERSTAND YOUR OPTIONS</span>
            <h2 className="display-heading">
              A solution for your <em>next milestone.</em>
            </h2>
            <p className="body-copy">{p.description}</p>
            <div className="loan-highlight-grid">
              <div>
                <small>LOAN AMOUNT</small>
                <b>{p.amount}</b>
              </div>
              <div>
                <small>INDICATIVE INTEREST RATE</small>
                <b>{p.roi}</b>
              </div>
            </div>
            <p className="loan-roi-note">{p.roiNote}</p>
            <div className="loan-info-grid">
              {groups.map(([title, items, Icon]) => (
                <article className="loan-info-card" key={title}>
                  <span className="loan-info-icon">
                    <Icon size={20} />
                  </span>
                  <h3>{title}</h3>
                  <ul>
                    {items.map((item) => (
                      <li key={item}>
                        <CheckCircle2 size={15} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <p className="loan-legal-note">
              All loan amounts, interest rates, eligibility criteria and
              approval decisions are subject to the policies and assessment of
              the respective lending institution. SND FINSERV provides loan
              consultation and application assistance and does not itself
              sanction loans.
            </p>
          </div>
          <aside className="loan-apply-card">
            <span className="eyebrow">TAKE THE NEXT STEP</span>
            <h2>Explore a {p.shortName}.</h2>
            <p>
              Start your application with our lending partner and let our team
              guide you through the process.
            </p>
            <ApplyButton
  slug={p.slug}
  className="apply-full"
/>
            <div className="loan-apply-divider" />
            <b>Explore other solutions</b>
            <div className="other-loans">
              {products
                .filter((x) => x.slug !== p.slug)
                .map((x) => (
                  <Link key={x.slug} to={`/loans/${x.slug}`}>
                    {x.name}
                    <ArrowUpRight size={15} />
                  </Link>
                ))}
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
