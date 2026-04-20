import React, { useEffect, useState } from "react";
import { Copy, Plus, Users, Gift, Loader2 } from "lucide-react";
import { getReferrals } from "../../../api/services";

export function ReferralsTab({ dark = false }) {
  const [referrals, setReferrals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    const fetchReferrals = async () => {
      try {
        const data = await getReferrals();
        setReferrals(data.referrals || []);
      } catch (e) {
        console.error("Failed to fetch referral codes", e);
      } finally {
        setLoading(false);
      }
    };
    fetchReferrals();
  }, []);

  const handleCopy = (id, code) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const textPrimary = dark ? "text-white" : "text-[#0B1220]";
  const textSecondary = dark ? "text-white/60" : "text-[#0B1220]/60";
  const bgCard = dark ? "bg-white/5" : "bg-white";
  const borderCard = dark ? "border-white/10" : "border-[#0B1220]/10";
  const bgBadge = dark ? "bg-[#34D399]/15 text-[#34D399]" : "bg-emerald-100 text-emerald-700";
  const bgBadgeInactive = dark ? "bg-white/10 text-white/50" : "bg-gray-100 text-gray-600";
  const iconCopy = dark ? "text-white/40 hover:text-white" : "text-[#0B1220]/40 hover:text-[#0B1220]";

  if (loading) {
    return (
      <div className="flex h-32 items-center justify-center">
        <Loader2 className={`h-6 w-6 animate-spin ${textSecondary}`} />
      </div>
    );
  }

  if (referrals.length === 0) {
    return (
      <div className={`rounded-xl border border-dashed ${borderCard} p-8 text-center`}>
         <div className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${dark ? 'bg-white/5' : 'bg-gray-100'}`}>
            <Gift className={`h-6 w-6 ${textSecondary}`} />
         </div>
         <h3 className={`text-base font-medium ${textPrimary}`}>No Referral Codes</h3>
         <p className={`mt-2 text-sm ${textSecondary}`}>
            You don't have any active referral codes assigned to you yet.
         </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {referrals.map((code) => {
          const discount = code.type === "percentage" ? `${code.discount_percentage}% OFF` : `$${code.discount_amount} OFF`;
          const isExpired = code.valid_until && new Date(code.valid_until) < new Date();
          const isInactive = !code.is_active || isExpired;
          
          return (
            <div key={code.id} className={`rounded-xl border ${borderCard} ${bgCard} p-5 relative overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg`}>
              <div className="mb-4 flex items-start justify-between">
                <div>
                  <div className={`text-xl font-bold font-mono tracking-wider ${textPrimary}`}>
                    {code.code}
                  </div>
                  <div className={`mt-1 text-sm font-medium ${textSecondary}`}>
                    {discount}
                  </div>
                </div>
                <button
                  onClick={() => handleCopy(code.id, code.code)}
                  className={`p-2 transition-colors ${iconCopy}`}
                  title="Copy Code"
                >
                  {copiedId === code.id ? (
                    <span className="text-xs font-bold text-emerald-500">Copied!</span>
                  ) : (
                    <Copy className="h-5 w-5" />
                  )}
                </button>
              </div>

              <div className={`mb-4 inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${isInactive ? bgBadgeInactive : bgBadge}`}>
                 {isInactive ? "Inactive" : "Active"}
                 {isExpired && " • Expired"}
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-dashed border-[#0B1220]/10 pt-4 dark:border-white/10">
                <div>
                  <div className={`flex items-center gap-1.5 text-xs ${textSecondary}`}>
                    <Users className="h-3.5 w-3.5" /> Used
                  </div>
                  <div className={`mt-1 text-lg font-semibold ${textPrimary}`}>
                    {code.usages_count || 0}
                    {code.max_uses ? <span className="text-sm font-normal text-muted"> / {code.max_uses}</span> : ""}
                  </div>
                </div>
                {code.valid_until && (
                  <div>
                    <div className={`flex items-center gap-1.5 text-xs ${textSecondary}`}>
                      Expires
                    </div>
                    <div className={`mt-1 text-sm font-medium ${textPrimary}`}>
                      {new Date(code.valid_until).toLocaleDateString()}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
