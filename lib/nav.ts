// Landing page section links, shared by the top nav and the profile menu.
export const SECTION_LINKS = [
  { href: "/#interview", section: "interview", label: "Mock Interview" },
  { href: "/#analyzer", section: "analyzer", label: "Resume Analyzer" },
  { href: "/#why", section: "why", label: "Why Strategy-AI" },
  { href: "/pricing", section: "pricing", label: "Pricing" },
] as const;

// App pages, shown in the signed-in profile menu.
export const APP_LINKS = [
  { href: "/dashboard/resume/new", icon: "description", label: "Build resume" },
  { href: "/dashboard/resume/analyze", icon: "adjust", label: "Analyse resume" },
  { href: "/dashboard/interview", icon: "mic", label: "Mock interview" },
  { href: "/dashboard/star", icon: "auto_awesome", label: "STAR builder" },
] as const;
