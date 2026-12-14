import { getPortalData } from "@/lib/data";
import type { PortalData } from "@/lib/types";

export default async function PortalTeam({ data: providedData }: { data?: PortalData } = {}) {
  const { client } = providedData ?? (await getPortalData())!;
  const members = client.teamMembers ?? [];

  return (
    <>
      <div className="sec-h">
        <div><h2>Your cleaning team</h2><p className="sub">Meet the Polaris professionals assigned to care for your space.</p></div>
        <span className="pill info">{members.length ? `${members.length} profiles` : "Assignment pending"}</span>
      </div>
      {members.length ? (
        <div className="team-grid">
          {members.map((member) => (
            <details className={`panel team-card${member.supervisor ? " supervisor" : ""}`} key={member.id} open={member.supervisor}>
              <summary className="team-summary">
                {member.photoUrl ? <img className="team-avatar" src={member.photoUrl} alt="" /> : <span className="team-avatar" aria-hidden="true">{member.initials}</span>}
                <span><h3>{member.name}</h3><span className="team-role">{member.role}</span></span>
                <span className="team-toggle">View profile</span>
              </summary>
              <div className="team-body">
                <p className="sub">{member.summary}</p>
                {member.badges?.length ? <div className="team-badges">{member.badges.map((badge) => <span className="team-badge" key={badge}>{badge}</span>)}</div> : null}
                <p className="team-private">Employee documents, W-2 forms, and background reports are kept private by Polaris.</p>
              </div>
            </details>
          ))}
        </div>
      ) : (
        <div className="panel empty-team"><h3>Your assigned team will appear here</h3><p className="sub">We&apos;ll post the names and roles before your next visit.</p></div>
      )}
      <div className="panel team-note"><strong>Questions about the team?</strong><p className="sub">Contact Polaris anytime if you need to confirm who is scheduled for an upcoming visit.</p></div>
    </>
  );
}
