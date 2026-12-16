import { mindlabCharacterDescription, mindlabResearchDescription } from "../content/research";
import { MindlabReplay } from "./mindlab-replay";

export function MindlabResearch() {
  return <div className="studio-mindlab">
    <div className="studio-mindlab-copy">
      <h3>Characters in Unity</h3>
      <p>{mindlabResearchDescription}</p>
    </div>
    <div className="studio-mindlab-setup">
      <div>
        <h4>A character description</h4>
        <blockquote>“{mindlabCharacterDescription}”</blockquote>
      </div>
      <div>
        <p>The developer supplies this description and connects the game’s capabilities. MindLab would coordinate the character’s behaviour without requiring scripted psychology.</p>
      </div>
    </div>
    <MindlabReplay />
  </div>;
}
