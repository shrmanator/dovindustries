import { MindlabReplay } from "./mindlab-replay";

export function MindlabResearch() {
  return <article id="mindlab" className="studio-mindlab">
    <div className="mindlab-intro">
      <h3>MindLab</h3>
      <p>Watch a game character spot someone across a room and decide what to do next.</p>
    </div>
    <MindlabReplay />
  </article>;
}
