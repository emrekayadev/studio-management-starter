// Verilen başlığı ve sayıyı bir özet kartında gösterir; veri istemez.
import Icon from './Icon.jsx';
import SpotlightCard from './SpotlightCard.jsx';

export default function StatCard({ label, value, caption, icon, href, tone = '' }) {
  return (
    <SpotlightCard as={href ? 'a' : 'div'} href={href} className={`stat-card ${tone}`}>
      <span className="stat-label">{icon && <Icon name={icon} size={18} />}{label}</span>
      <strong className="stat-value">{value}</strong>
      {caption && <span className="stat-caption">{caption}</span>}
    </SpotlightCard>
  );
}
