import Image from "next/image";
import { DonationArt } from "./donation-art";
import { StudioProject } from "./studio-project";

export function StudioProjects() {
  return <div className="studio-projects">
    <StudioProject id="simplysefer" name="Simply Sefer" href="https://simplysefer.com"
      description="Identify a sefer from a photo, find a copy or sell one from your shelf.">
      <figure className="edition-example">
        <Image src="/images/torah-temimah-edition.webp" width={240} height={320} unoptimized
          alt="Four volumes of Torah Temimah in the seller’s photo" />
        <figcaption>
          <strong>Chumash Torah Temimah</strong>
          <p>J. Biegeleisen edition</p>
          <p>Four volumes, missing Vayikra</p>
        </figcaption>
      </figure>
    </StudioProject>
    <StudioProject id="digidov" name="DigiDov" href="https://www.digidov.com/"
      description="Nonprofits can accept ETH and USDC and send donors a receipt automatically.">
      <DonationArt />
    </StudioProject>
  </div>;
}
