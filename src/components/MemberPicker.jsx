// Üye seçimini adrese yazar; sayfa yenilense de aynı üye açık kalır.
export default function MemberPicker({ members, selected, page }) {
  return (
    <section className="panel filter-panel">
      <label className="field member-picker">
        <span>İşlem yapılacak üye</span>
        <select value={selected?.id || ''} onChange={(event) => { window.location.hash = `${page}/${event.target.value}`; }}>
          <option value="" disabled>Üye seçin</option>
          {members.map((member) => <option key={member.id} value={member.id}>{member.name} · #{member.id}</option>)}
        </select>
      </label>
    </section>
  );
}
