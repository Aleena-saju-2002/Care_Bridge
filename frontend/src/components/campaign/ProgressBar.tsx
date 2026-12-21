import { formatRupees } from '../../utils/format';
import './CampaignExtras.css';

interface Props {
  raised: number;
  goal: number;
}

// "₹0 raised of ₹5,00,000 · 0%". raised is 0 until donations are added.
export default function ProgressBar({ raised, goal }: Props) {
  const percent = goal > 0 ? Math.min(Math.round((raised / goal) * 100), 100) : 0;
  return (
    <div className="pg">
      <div className="pg-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <span style={{ width: `${percent}%` }} />
      </div>
      <div className="pg-meta">
        <span><strong>{formatRupees(raised)}</strong> raised of {formatRupees(goal)}</span>
        <span className="pg-percent">{percent}%</span>
      </div>
    </div>
  );
}