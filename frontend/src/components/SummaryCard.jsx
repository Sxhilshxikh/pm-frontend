import Icon from './Icon.jsx';

export default function SummaryCard({ label, count, icon, tone, onClick, pressed }) {
  const Card = onClick ? 'button' : 'div';
  return (
    <Card
      type={onClick ? 'button' : undefined}
      className={`summary-card summary-${tone}`}
      aria-pressed={pressed}
      onClick={onClick}
    >
      <span className="summary-icon"><Icon name={icon} size={22} /></span>
      <span className="summary-content">
        <span>{label}</span>
        <strong>{count}</strong>
      </span>
      {onClick && <Icon name="chevron" size={16} />}
    </Card>
  );
}
