// @ts-nocheck
"use client";
import { ChevronRight as ChevronRightIcon,ArrowUpRight as ArrowUpRightIcon } from "lucide-react";
import { useLocation,Link } from "./compat";

function o({ title: r, description: o, badge: s }) { let c = useLocation().pathname === "/contact"; return <section className={"inner-hero"}><div className={"inner-hero-orb orb-one"}/><div className={"inner-hero-orb orb-two"}/><div className={"container inner-hero-content"}><div className={"breadcrumbs"}><Link to={"/"}>{"Home"}</Link><ChevronRightIcon size={14}/><span>{r}</span></div><span className={"eyebrow eyebrow-light"}>{s || "SND FINSERV"}</span><h1>{r}</h1><p>{o}</p>{c ? <span className={"text-link text-link-light"}>{"Talk to an advisor "}<ArrowUpRightIcon size={17}/></span> : <Link to={"/contact"} className={"text-link text-link-light"}>{"Talk to an advisor "}<ArrowUpRightIcon size={17}/></Link>}</div><div className={"inner-hero-bottomline"}/></section>; }

export { o as PageHero_t };
