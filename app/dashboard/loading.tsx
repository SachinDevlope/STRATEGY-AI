import { LoadingPage } from "@/components/LoadingScreen";

export default function DashboardLoading() {
  return <LoadingPage icon="space_dashboard" heading="Loading your dashboard" message="Fetching your resumes, analyses and interviews." />;
}
