// React Bits'ten alındı (reactbits.dev - Spotlight Card); fare konumunu CSS değişkenine yazar.
import { useRef } from 'react';

export default function SpotlightCard({ children, className = '', as: Tag = 'div', ...rest }) {
  const card = useRef(null);

  function handleMouseMove(event) {
    const rect = card.current.getBoundingClientRect();
    card.current.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
    card.current.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
  }

  return <Tag ref={card} onMouseMove={handleMouseMove} className={`card-spotlight ${className}`} {...rest}>{children}</Tag>;
}
