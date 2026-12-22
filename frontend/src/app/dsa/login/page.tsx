"use client";
import { company } from "../../../site/shared";

export default function PartnerLogin() {
  return (
    <section className="section-pad">
      <div className="container">
        <h1 className="display-heading">Partner / DSA login</h1>
        <p className="body-copy">Online partner sign-in is not open yet. To register or send a case, call {company.phone} or email {company.email}.</p>
      </div>
    </section>
  );
}
