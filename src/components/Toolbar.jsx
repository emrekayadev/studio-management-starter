// Üst çubuğu ve küçük ekranlarda menüyü açıp kapatan düğmeyi gösterir.
import Icon from './Icon.jsx';
import TextSizeButton from './TextSizeButton.jsx';

export default function Toolbar({ pageLabel, menuOpen, toggleMenu }) {
  return <header className="toolbar">
    <div className="toolbar-title">
      <button id="menu-toggle" type="button" className="icon-button menu-button" aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={toggleMenu}>
        <Icon name={menuOpen ? 'close' : 'menu'} />
      </button>
      <span className="toolbar-root">Akademi</span>
      <span className="toolbar-divider" aria-hidden="true">/</span>
      <strong>{pageLabel}</strong>
    </div>
    <TextSizeButton />
  </header>;
}
