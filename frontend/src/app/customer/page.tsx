"use client";
import EligibilityButton from "../../components/EligibilityButton";
import Portal from "../../components/Portal";

export default function Customer() {
  return (
    <Portal role="CUSTOMER" title="My Applications">
      {(me, data) => (
        <>
          <p className="m-0">Hello {me.fullName}.</p>
          {data.items.map((a: any) => (
            <article key={a.id} className="rounded-2xl border border-solid border-slate-200 bg-white p-4">
              <h2 className="m-0 text-lg">{a.product} application: {a.status}</h2>
              {a.offers.map((o: any, i: number) => <p key={i} className="m-0 text-sm">{o.lender}: {o.status.replaceAll("_", " ")}</p>)}
            </article>
          ))}
          {!data.items.length && <p>No applications yet.</p>}
          <p className="m-0 text-sm">For KYC, mandate, loan documents or repayment details, contact our team.</p>
          <EligibilityButton label="Apply again" className="justify-center" />
        </>
      )}
    </Portal>
  );
}
