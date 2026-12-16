import Image from "next/image";
import { DonationArt } from "./donation-art";
import { StudioProject } from "./studio-project";
import { StandardsProject } from "./standards-project";

export function StudioProjects() {
  return <div className="studio-projects">
    <StudioProject id="simplysefer" name="Simply Sefer"
      description="A marketplace for seforim and Judaica. Identify a sefer from a photo, find a copy, or list one from your shelf."
      href="https://simplysefer.com" destination="Explore the marketplace">
      <figure className="project-example">
        <Image className="project-plate" src="/images/art-sefer-exchange-v3.webp"
          alt="A burgundy sefer passing from one reader to another"
          width={1280} height={960} sizes="(max-width: 700px) 90vw, (max-width: 1378px) 44vw, 600px" />
        <figcaption className="edition-example">
          <Image src="/images/torah-temimah-edition.webp" width={60} height={80} unoptimized
            alt="Four volumes of Torah Temimah in the seller’s photo" />
          <div>
            <strong>Chumash Torah Temimah</strong>
            <p>J. Biegeleisen edition. The seller listed four volumes, with Vayikra missing.</p>
          </div>
        </figcaption>
      </figure>
    </StudioProject>
    <StudioProject id="digidov" name="DigiDov"
      description="Nonprofits can accept ETH and USDC through a reusable donation link. DigiDov sends each donor a receipt."
      href="https://www.digidov.com/" destination="Visit DigiDov">
      <DonationArt />
    </StudioProject>
    <StandardsProject />
  </div>;
}
