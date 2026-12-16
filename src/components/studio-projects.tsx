import Image from "next/image";
import { DonationArt } from "./donation-art";
import { StudioProject } from "./studio-project";
import { StandardsProject } from "./standards-project";

export function StudioProjects() {
  return <div className="studio-projects">
    <StudioProject id="simplysefer" name="Simply Sefer"
      description="A marketplace for seforim and Judaica."
      href="https://simplysefer.com" cover="/images/art-sefer-exchange-v3.webp" example="See a listing">
      <figure className="project-example">
        <p>Identify a sefer from a photo, find a copy, or list one from your shelf.</p>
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
      description="Crypto donations for nonprofits."
      href="https://www.digidov.com/" cover="/images/art-digidov-receipt-v4.webp" example="Try a sample receipt">
      <p>Accept ETH and USDC through one donation link. DigiDov sends each donor a receipt.</p>
      <DonationArt />
    </StudioProject>
    <StandardsProject />
  </div>;
}
