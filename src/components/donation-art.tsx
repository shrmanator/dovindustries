"use client";

import { useState } from "react";
import { DonationChoices } from "./donation-choices";

export function DonationArt() {
  const [amount, setAmount] = useState(50);

  return <figure className="project-example donation-art">
    <div className="project-plate donation-paper">
      <div className="sample-receipt">
        <div className="receipt-head"><strong>digiDov</strong><span>Sample receipt</span></div>
        <div className="receipt-body">
          <span>Donation received</span>
          <output aria-label="Sample donation" aria-live="polite" aria-atomic="true">
            {amount} <span>USDC</span>
          </output>
        </div>
        <div className="receipt-foot"><span>Delivery</span><strong>Email</strong></div>
      </div>
    </div>
    <figcaption>
      <DonationChoices amount={amount} onSelect={setAmount} />
    </figcaption>
  </figure>;
}
