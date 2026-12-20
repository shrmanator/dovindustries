import { DonationArt } from "./donation-art";
import { StudioProject } from "./studio-project";
import { SeferShelf } from "./sefer-shelf";

export function StudioProjects() {
  return <div className="studio-projects">
    <StudioProject id="simplysefer" name="Simply Sefer" href="https://simplysefer.com"
      description="Identify a sefer from a photo, find a copy or sell one from your shelf.">
      <SeferShelf />
    </StudioProject>
    <StudioProject id="digidov" name="DigiDov" href="https://www.digidov.com/"
      description="Nonprofits can accept ETH and USDC and send donors a receipt automatically.">
      <DonationArt />
    </StudioProject>
  </div>;
}
