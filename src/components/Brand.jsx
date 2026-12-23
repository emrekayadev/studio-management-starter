// Sitenin logosu: pirinç halkada T harfi ve "Torun Akademi" yazısı. Menüde, tanıtım ve giriş sayfasında aynı bileşen kullanılır.
export default function Brand({ href, onClick }) {
  return (
    <a className="brand" href={href} onClick={onClick}>
      <span className="brand-mark" aria-hidden="true">T</span>
      <span>Torun <span className="brand-caption inline">Akademi</span></span>
    </a>
  );
}
