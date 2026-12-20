const AMOUNTS = [20, 50, 100];

type DonationChoicesProps = {
  amount: number;
  onSelect: (amount: number) => void;
};

export function DonationChoices({ amount, onSelect }: DonationChoicesProps) {
  return <div className="donation-choices" role="group" aria-label="Example donation amount">
    <strong>Try a sample donation</strong>
    <div>
      {AMOUNTS.map(value => (
        <button type="button" key={value} aria-pressed={value === amount}
          onClick={() => onSelect(value)}>
          ${value}
        </button>
      ))}
    </div>
  </div>;
}
