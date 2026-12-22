// @ts-nocheck
"use client";
import { useState } from "react";
import { Send as SendIcon,CircleCheck as CircleCheckIcon,CircleAlert as CircleAlertIcon,Phone as PhoneIcon,Mail as MailIcon,Clock as ClockIcon,MessageCircle as MessageCircleIcon,MapPin as MapPinIcon,ArrowUpRight as ArrowUpRightIcon } from "lucide-react";
import { PageHero_t } from "./PageHero";
import { company } from "./shared";

function g(e) { let [t, n] = useState("idle"), [r, i] = useState(""); return { status: t, message: r, run: async (t) => { n("loading"), i(""); try {
        let r = await e(t);
        return n("success"), i(r?.message || "Your request has been received."), r;
    }
    catch (e) {
        throw n("error"), i(e.message || "Something went wrong. Please try again."), e;
    } }, reset: () => { n("idle"), i(""); } }; }

const _ = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000").replace(/\/$/, "");

async function v(e, { method: t = "GET", body: n, headers: r = {}, signal: i } = {}) { /* real submissions only */
    let a = await fetch(`${_}${e}`, { method: t, signal: i, headers: { ...n ? { "Content-Type": "application/json" } : {}, ...r }, ...n ? { body: JSON.stringify(n) } : {} }), o = await a.json().catch(() => ({})); if (!a.ok)
    throw Error(o.message || `Request failed (${a.status})`); return o; }

const x = { name: "", email: "", phone: "", loanType: "", message: "" };

const y = e => v("/api/v1/enquiries", { method: "POST", body: e });

function S() { let [e, t] = useState(x), { status: n, message: r, run: i } = g(y), a = e => { t(t => ({ ...t, [e.target.name]: e.target.value })); }; return <form className={"contact-form"} onSubmit={async (n) => { n.preventDefault(); try {
    await i(e), t(x);
}
catch { } }}><div className={"form-row"}><label>{"Full name"}<input name={"name"} value={e.name} onChange={a} placeholder={"Enter your full name"} required={true} minLength={"2"} autoComplete={"name"}/></label><label>{"Email address"}<input name={"email"} type={"email"} value={e.email} onChange={a} placeholder={"you@example.com"} required={true} autoComplete={"email"}/></label></div><div className={"form-row"}><label>{"Phone number"}<input name={"phone"} type={"tel"} value={e.phone} onChange={a} placeholder={"10-digit mobile number"} pattern={"[0-9+ ()-]{10,16}"} required={true} autoComplete={"tel"}/></label><label>{"Loan requirement"}<select name={"loanType"} value={e.loanType} onChange={a}><option value={""}>{"Choose a loan type"}</option><option>{"Personal Loan"}</option><option>{"Home Loan"}</option><option>{"Loan Against Property"}</option><option>{"Unsecured Business Loan"}</option><option>{"Other Enquiry"}</option></select></label></div><label>{"How can we help?"}<textarea name={"message"} value={e.message} onChange={a} rows={"4"} placeholder={"Briefly tell us about your financial requirements..."} required={true} minLength={"5"} style={{ resize: "none" }}/></label><button className={"button button-gold form-submit"} type={"submit"} disabled={n === "loading"}>{n === "loading" ? "Sending enquiry\u2026" : "Send enquiry"}<SendIcon size={16}/></button>{r && <p className={`form-feedback ${n === "success" ? "success" : "error"}`}>{n === "success" ? <CircleCheckIcon size={17}/> : <CircleAlertIcon size={17}/>}<span>{r}{n === "success" ? "Submitted successfully!" : ""}</span></p>}</form>; }

const C = [{ name: "Sodepur / Panihati Office", address: company.address[0], mapUrl: company.mapUrl[0] }, { name: "Salt Lake Office", address: company.address[1], mapUrl: company.mapUrl[1] }];

function w() { return <><PageHero_t title={"Let's start a conversation"} badge={"Contact SND FINSERV"} description={"Tell us what you are looking to achieve. Our team is here to help you understand the process and explore suitable next steps."}/><section className={"section-pad contact-section"}><div className={"container"}><div className={"contact-intro"} data-reveal={true}><span className={"eyebrow"}>{"We'd love to hear from you"}</span><h2 className={"display-heading"}>{"A question today could be "}<em>{"your next step forward."}</em></h2></div><div className={"contact-cards"} data-reveal={true}><a href={company.phoneHref} className={"contact-info-card"}><span><PhoneIcon size={21}/></span><small>{"CALL OUR TEAM"}</small><b>{company.phone}</b><em>{"Mon\u2013Sat, 10am\u20137pm"}</em></a><a href={`mailto:${company.email}`} className={"contact-info-card"}><span><MailIcon size={21}/></span><small>{"EMAIL US"}</small><b>{company.email}</b><em>{"We aim to reply within 24 hours"}</em></a><div className={"contact-info-card"}><span><ClockIcon size={21}/></span><small>{"BUSINESS HOURS"}</small><b>{"Monday \u2013 Saturday"}</b><em>{"10:00 AM \u2013 7:00 PM"}</em></div></div><div className={"contact-main-grid"}><div className={"contact-form-panel"} data-reveal={true}><div className={"form-panel-heading"}><span className={"form-heading-icon"}><MessageCircleIcon size={20}/></span><div><span className={"eyebrow"}>{"SEND AN ENQUIRY"}</span><h2>{"Tell us how we can help."}</h2><p>{"Share a few details and our team will get in touch."}</p></div></div><S /></div><aside className={"contact-aside"} data-reveal={true}><div><span className={"eyebrow eyebrow-light"}>{"VISIT OUR OFFICES"}</span><h2>{"We're here when you need us."}</h2><p>{"Whether you're exploring a personal loan, planning to buy a home or looking for business financing, our team can help you understand the process."}</p></div><div className={"contact-office-list"}>{C.map(n => <div className={"office-card"}><MapPinIcon size={20}/><b>{n.name}</b><p>{n.address}</p><a href={n.mapUrl} target={"_blank"} rel={"noopener noreferrer"}>{"Get directions "}<ArrowUpRightIcon size={15}/></a></div>)}</div><div className={"contact-aside-bottom"}><span>{"Prefer a direct conversation?"}</span><a href={company.phoneHref}>{company.phone}{" "}<ArrowUpRightIcon size={15}/></a></div></aside></div></div></section></>; }

export { w as Contact };
