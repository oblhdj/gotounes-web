import { Shield } from "lucide-react";

type SafetyBadgeProps = {
  score: number | null;
};

function getSafetyMeta(score: number | null) {
  if (score === null) {
    return {
      label: "Unknown",
      textColor: "text-[#666]",
      bgColor: "bg-[#efefef]",
      iconColor: "text-[#666]",
    };
  }

  if (score >= 4) {
    return {
      label: "Safe",
      textColor: "text-[#0f7a4b]",
      bgColor: "bg-[#dcf7ea]",
      iconColor: "text-[#00A86B]",
    };
  }

  if (score === 3) {
    return {
      label: "Moderate",
      textColor: "text-[#a86800]",
      bgColor: "bg-[#fff0d6]",
      iconColor: "text-[#F5A623]",
    };
  }

  return {
    label: "Caution",
    textColor: "text-[#b42318]",
    bgColor: "bg-[#fee4e2]",
    iconColor: "text-[#e11d48]",
  };
}

export function SafetyBadge({ score }: SafetyBadgeProps) {
  const meta = getSafetyMeta(score);

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${meta.bgColor} ${meta.textColor}`}>
      <Shield size={14} className={meta.iconColor} />
      {meta.label}
    </span>
  );
}
