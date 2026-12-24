"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { money } from "../lib/roles";
import { field, staff } from "../lib/staff";
import { Customers } from "./Records";
import InteractiveDataTable from "./ui/InteractiveDataTable";
import SndModal from "./ui/SndModal";

export default function OrgManager({ admin }: { admin?: boolean }) {
  const [org, setOrg] = useState<any>({ agents: [], teams: [], members: [], items: [] });
  const [agentId, setAgent] = useState("");
  const [teamId, setTeam] = useState("");
  const [memberId, setMember] = useState("");
  const [modal, setModal] = useState<"agents" | "teams" | "members" | "assign" | null>(null);
  const [lead, setLead] = useState<any>(null);
  const [assignTeam, setAssignTeam] = useState("");
  const [note, setNote] = useState("");

  const load = useCallback(() => {
    Promise.all([admin ? staff("los/org/agents") : [], staff("los/org/teams"), staff("los/org/members"), staff("los/org/applications")])
      .then(([agents, teams, members, apps]) => setOrg({ agents, teams, members, items: apps.items }), (e) => setNote(e.message));
  }, [admin]);
  useEffect(() => { load(); }, [load]);

  const teams = org.teams.filter((t: any) => !agentId || t.agentId === agentId);
  const teamIds = teams.map((t: any) => t.id);
  const members = org.members.filter((m: any) => (teamId ? m.teamId === teamId : !agentId || m.agentId === agentId));
  const items = org.items.filter((a: any) => (memberId ? a.memberId === memberId : teamId ? a.teamId === teamId : !agentId || teamIds.includes(a.teamId)));

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body: Record<string, unknown> = Object.fromEntries([...new FormData(form)].filter(([, v]) => v !== ""));
    if (modal === "members") body.isTeamLead = body.isTeamLead === "on";
    if (modal === "assign") body.applicationId = lead.id;
    try {
      await staff(`los/org/${modal}`, "POST", body);
      form.reset();
      setModal(null);
      setNote("Saved");
      load();
    } catch (err) {
      setNote((err as Error).message);
      setModal(null);
    }
  }
  const options = (list: any[], label: string) => list.map((x) => <option key={x.id} value={x.id}>{x[label]}</option>);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {admin && <button type="button" className="button button-gold" onClick={() => setModal("agents")}>New Agent</button>}
        <button type="button" className="button button-gold" onClick={() => setModal("teams")}>New Team</button>
        <button type="button" className="button button-gold" onClick={() => setModal("members")}>New Member</button>
      </div>
      <p role="status" className="m-0">{note}</p>
      <div className="grid gap-2 sm:grid-cols-3">
        {admin && <select className={field} aria-label="Agent" value={agentId} onChange={(e) => { setAgent(e.target.value); setTeam(""); setMember(""); }}><option value="">All agents</option>{options(org.agents, "fullName")}</select>}
        <select className={field} aria-label="Team" value={teamId} onChange={(e) => { setTeam(e.target.value); setMember(""); }}><option value="">All teams</option>{options(teams, "name")}</select>
        <select className={field} aria-label="Member" value={memberId} onChange={(e) => setMember(e.target.value)}><option value="">All members</option>{options(members, "fullName")}</select>
      </div>
      {admin && !agentId && (
        <InteractiveDataTable rows={org.agents} rowKey={(a: any) => a.id} onRowClick={(a: any) => setAgent(a.id)} columns={[
          { header: "Agent", value: (a: any) => a.fullName }, { header: "Teams", value: (a: any) => a.teams },
          { header: "Members", value: (a: any) => a.members }, { header: "Customers", value: (a: any) => a.customers },
        ]} />
      )}
      {teams.filter((t: any) => !teamId || t.id === teamId).map((t: any) => (
        <article key={t.id} className="rounded-2xl border border-solid border-slate-200 bg-white p-4">
          <h3 className="m-0">{t.name} <small>({t.code})</small></h3>
          <p className="m-0 text-sm">{t.members} members · {t.leads} leads · {money(t.sanctionedAmount)} sanctioned</p>
          {org.members.filter((m: any) => m.teamId === t.id).map((m: any) => (
            <p key={m.id} className="m-0 border-0 border-t border-solid border-slate-200 py-1 text-sm">{m.fullName} · {m.mobile} · {m.referralCode}{m.isTeamLead ? " · Team lead" : ""}</p>
          ))}
        </article>
      ))}
      <h2 className="m-0">Customers</h2>
      <p className="m-0 text-sm">Select a customer to reassign.</p>
      <Customers items={items} onSelect={(a) => { setLead(a); setAssignTeam(a.teamId ?? ""); setModal("assign"); }} />

      <SndModal open={!!modal} title={modal === "assign" ? `Assign ${lead?.name}` : `New ${modal?.slice(0, -1)}`} onClose={() => setModal(null)}>
        {modal && (
          <form key={modal} onSubmit={submit} className="mt-3 grid gap-3">
            {(modal === "agents" || modal === "members") && (
              <>
                <input className={field} name="fullName" placeholder="Full name" minLength={3} required />
                <input className={field} name="mobile" placeholder="Mobile" pattern="[6-9][0-9]{9}" required />
              </>
            )}
            {modal === "teams" && (
              <>
                <input className={field} name="name" placeholder="Team name" minLength={2} required />
                {admin && <select className={field} name="agentId" aria-label="Agent" required><option value="">Choose agent</option>{options(org.agents, "fullName")}</select>}
              </>
            )}
            {(modal === "members" || modal === "assign") && (
              <select className={field} name="teamId" aria-label="Team" required value={assignTeam} onChange={(e) => setAssignTeam(e.target.value)}><option value="">Choose team</option>{options(org.teams, "name")}</select>
            )}
            {modal === "members" && <label><input type="checkbox" name="isTeamLead" /> Team lead (sees the whole team)</label>}
            {modal === "assign" && <select className={field} name="memberId" aria-label="Member"><option value="">Team only, no member</option>{options(org.members.filter((m: any) => m.teamId === assignTeam), "fullName")}</select>}
            <button className="button button-dark justify-center">Save</button>
            <button type="button" onClick={() => setModal(null)}>Cancel</button>
          </form>
        )}
      </SndModal>
    </div>
  );
}
