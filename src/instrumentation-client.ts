import { startAnalytics, stopRecordingBefore } from "@/lib/analytics";

startAnalytics();

export function onRouterTransitionStart(url: string) {
  stopRecordingBefore(url);
}
