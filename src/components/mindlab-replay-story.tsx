import { mindlabRecordedRun } from "../content/mindlab-discovery-run";
import type { ReplayStage } from "../utils/mindlab-replay";

export function MindlabReplayStory({ stage, time }: { stage: ReplayStage; time: number }) {
  const seen = time >= mindlabRecordedRun.firstSighting;
  return <div className="mindlab-replay-story" aria-live="polite">
    <p className="mindlab-story-label">{stage === "subject" ? "Recorded example" : stage === "observe" ? "Perception" : stage === "interpret" ? "Model response" : stage === "act" ? "Unity action" : "Result"}</p>
    <h4>{stage === "subject" ? "Out of sight" : stage === "observe" ? seen ? "A sighting in the living room" : "The search begins"
      : stage === "interpret" ? "Approach and watch the person." : stage === "act" ? "Unity executes the order." : "Found the person."}</h4>
    <p>{stage === "subject" ? "The person is in the living room. The seeker can’t see them yet." : stage === "observe" ? seen ? "Turning brings the person into view." : "The seeker turns and continues looking."
      : stage === "interpret" ? `“${mindlabRecordedRun.belief}”` : stage === "act" ? "The character moves toward the person." : "Sighting confirmed. The seeker closes to about 1.3 metres."}</p>
  </div>;
}
