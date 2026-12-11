import { LoadingPage } from "@/components/LoadingScreen";

export default function InterviewSessionLoading() {
  return <LoadingPage icon="forum" heading="Loading your interview" message="Fetching the transcript and scorecard." />;
}
