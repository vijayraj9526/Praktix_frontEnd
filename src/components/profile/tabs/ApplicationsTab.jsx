import React from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase, GraduationCap, Monitor, ExternalLink } from "lucide-react";
import { getMyApplications } from "../../../api/services";
import { useApi } from "../../../hooks/useApi";

const DEEP = "#141D26";
const ACCENT = "#C51F5D";

const STATUS_COLORS = {
  new: { bg: "rgba(34,211,238,0.1)", color: "#22D3EE" },
  reviewing: { bg: "rgba(245,158,11,0.1)", color: "#F59E0B" },
  shortlisted: { bg: "rgba(167,139,250,0.1)", color: "#A78BFA" },
  accepted: { bg: "rgba(52,211,153,0.1)", color: "#34D399" },
  rejected: { bg: "rgba(239,68,68,0.1)", color: "#F87171" },
  withdrawn: { bg: "rgba(107,114,128,0.1)", color: "#9CA3AF" },
};

function StatusBadge({ status }) {
  const s = STATUS_COLORS[status] || STATUS_COLORS.new;
  return (
    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold capitalize" style={{ background: s.bg, color: s.color }}>
      {status}
    </span>
  );
}

function AppCard({ icon: Icon, title, subtitle, status, date, slug, linkPrefix, iconColor }) {
  const navigate = useNavigate();
  const applied = date ? new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : null;

  return (
    <div className="flex items-start gap-4 p-4 rounded-2xl" style={{ background: "rgba(0,0,0,0.03)", border: "1px solid rgba(0,0,0,0.06)" }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${iconColor}15` }}>
        <Icon className="w-5 h-5" style={{ color: iconColor }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-sm truncate" style={{ color: DEEP }}>{title}</p>
        {subtitle && <p className="text-xs mt-0.5 truncate" style={{ color: "rgba(20,29,38,0.5)" }}>{subtitle}</p>}
        {applied && <p className="text-xs mt-1" style={{ color: "rgba(20,29,38,0.35)" }}>Applied {applied}</p>}
      </div>
      <div className="flex flex-col items-end gap-2 shrink-0">
        <StatusBadge status={status} />
        {slug && (
          <button
            onClick={() => navigate(`/${linkPrefix}/${slug}`)}
            className="flex items-center gap-1 text-xs font-semibold hover:opacity-70 transition-opacity"
            style={{ color: ACCENT }}
          >
            View <ExternalLink className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
}

export default function ApplicationsTab() {
  const { data, loading, error } = useApi(getMyApplications);

  if (loading) return (
    <div className="flex items-center justify-center py-16">
      <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: ACCENT, borderTopColor: "transparent" }} />
    </div>
  );

  if (error) return (
    <div className="text-center py-16">
      <p className="text-sm" style={{ color: "rgba(20,29,38,0.5)" }}>Could not load applications. Complete your applicant profile first.</p>
    </div>
  );

  const jobs = data?.job_applications || [];
  const trainings = data?.training_applications || [];
  const ausbildungen = data?.ausbildung_applications || [];

  const total = jobs.length + trainings.length + ausbildungen.length;

  if (total === 0) return (
    <div className="text-center py-16">
      <Briefcase className="w-12 h-12 mx-auto mb-4" style={{ color: "rgba(20,29,38,0.15)" }} />
      <p className="font-semibold" style={{ color: DEEP }}>No applications yet</p>
      <p className="text-sm mt-1" style={{ color: "rgba(20,29,38,0.45)" }}>Browse jobs, trainings, and Ausbildung programs to get started.</p>
    </div>
  );

  return (
    <div className="space-y-8">
      {jobs.length > 0 && (
        <Group title="Job Applications" count={jobs.length}>
          {jobs.map((app) => (
            <AppCard
              key={app.id}
              icon={Briefcase}
              iconColor="#22D3EE"
              title={app.job?.title || "Job"}
              subtitle={app.job?.company_name}
              status={app.status}
              date={app.created_at}
              slug={app.job?.slug}
              linkPrefix="jobs"
            />
          ))}
        </Group>
      )}

      {trainings.length > 0 && (
        <Group title="Training Applications" count={trainings.length}>
          {trainings.map((app) => (
            <AppCard
              key={app.id}
              icon={Monitor}
              iconColor="#A78BFA"
              title={app.training?.title || "Training"}
              subtitle={app.training?.provider || app.training?.institution}
              status={app.status}
              date={app.created_at}
              slug={app.training?.slug}
              linkPrefix="training"
            />
          ))}
        </Group>
      )}

      {ausbildungen.length > 0 && (
        <Group title="Ausbildung Applications" count={ausbildungen.length}>
          {ausbildungen.map((app) => (
            <AppCard
              key={app.id}
              icon={GraduationCap}
              iconColor="#34D399"
              title={app.ausbildung?.title || "Ausbildung"}
              subtitle={app.ausbildung?.company_name}
              status={app.status}
              date={app.created_at}
              slug={app.ausbildung?.slug}
              linkPrefix="ausbildung"
            />
          ))}
        </Group>
      )}
    </div>
  );
}

function Group({ title, count, children }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <h3 className="text-sm font-bold uppercase tracking-wider" style={{ color: DEEP }}>{title}</h3>
        <span className="px-2 py-0.5 rounded-full text-xs font-bold" style={{ background: `${ACCENT}15`, color: ACCENT }}>{count}</span>
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  );
}
