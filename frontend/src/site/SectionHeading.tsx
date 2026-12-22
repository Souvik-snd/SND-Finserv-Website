// @ts-nocheck
"use client";

function s({ eyebrow: e, title: t, description: n, light: r = false }) { return <div className={`section-heading ${r ? "section-heading-light" : ""}`} data-reveal={true}><span className={"eyebrow"}>{e}</span><h2>{t}</h2>{n && <p>{n}</p>}</div>; }

export { s as SectionHeading_t };
