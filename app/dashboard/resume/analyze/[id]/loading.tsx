import { LoadingPage } from "@/components/LoadingScreen";

export default function AnalysisReportLoading() {
  return <LoadingPage icon="description" heading="Opening your report" message="Fetching your match score, skill gaps and likely questions." />;
}
