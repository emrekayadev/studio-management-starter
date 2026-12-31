// Bütün üyelerin aidatlarını listeler; ekleme, ödendi/bekliyor ve silme işlemlerini yönetir.
import { useCallback, useState } from 'react';
import { dateLabel, money, periodLabel, studioDate } from '../api.js';
import { useAuth } from '../auth.jsx';
import { createDue, deleteDue, getDues, updateDueStatus } from '../services/due.service.js';
import { getMembers } from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, Notice, PageHeading, Resource } from '../components/Feedback.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EditForm, { amountField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';

export default function DuesPage() {
  const { isManager } = useAuth();
  const currentPeriod = studioDate().slice(0, 7);
  const [period, setPeriod] = useState(currentPeriod);
  const [isPaid, setIsPaid] = useState('');
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [savingKey, setSavingKey] = useState('');
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');
  const loadDues = useCallback((options) => getDues({ period, isPaid }, options), [period, isPaid]);
  const dues = useResource(loadDues);
  const members = useResource(getMembers);
  const keyOf = (due) => `${due.memberId}-${due.period}`;

  async function toggle(due) {
    setSavingKey(keyOf(due));
    setError(null);
    setNotice('');
    try {
      const saved = await updateDueStatus(due.memberId, due.period, !due.isPaid);
      setNotice(`${saved.member} · ${periodLabel(saved.period)} aidatı ${saved.isPaid ? 'ödendi' : 'bekliyor'} olarak kaydedildi.`);
      dues.reload();
    } catch (failure) {
      setError(failure);
    } finally {
      setSavingKey('');
    }
  }

  return (
    <>
      <PageHeading title="Aidatlar" description="Ödenen ve bekleyen aidatları takip edin.">
        <button className="button primary" onClick={() => { setAdding(true); setNotice(''); }}><Icon name="plus" size={18} />Yeni aidat</button>
      </PageHeading>
      <Notice>{notice}</Notice>
      <ErrorMessage error={error} />
      {adding && (
        <section className="panel form-panel">
          <h2>Yeni aidat</h2>
          <Resource resource={members} empty="Önce Üyeler ekranından üye ekleyin.">
            {(items) => (
              <EditForm
                initial={{ memberId: '', period: period || currentPeriod, amount: '', isPaid: false }}
                fields={[
                  { name: 'memberId', label: 'Üye', type: 'select', required: true, options: items.map((x) => ({ id: x.id, name: `${x.name} · #${x.id}` })) },
                  { name: 'period', label: 'Dönem', type: 'month', required: true, min: '2000-01', max: '2100-12' },
                  amountField('amount', 'Tutar (₺)'),
                  { name: 'isPaid', label: 'Bugün ödendi', type: 'checkbox' },
                ]}
                label="Aidatı ekle"
                onCancel={() => setAdding(false)}
                onSave={async (values) => {
                  const saved = await createDue(values);
                  setAdding(false);
                  setPeriod(saved.period);
                  setIsPaid('');
                  setNotice(`${saved.member} için ${periodLabel(saved.period)} aidatı eklendi.`);
                  dues.reload();
                }}
              />
            )}
          </Resource>
        </section>
      )}
      <section className="panel filter-panel">
        <label className="field"><span>Dönem</span><input type="month" value={period} min="2000-01" max="2100-12" onChange={(event) => setPeriod(event.target.value)} /></label>
        <label className="field">
          <span>Durum</span>
          <select value={isPaid} onChange={(event) => setIsPaid(event.target.value)}>
            <option value="">Tümü</option><option value="true">Ödendi</option><option value="false">Bekliyor</option>
          </select>
        </label>
        <button className="button secondary" onClick={() => { setPeriod(''); setIsPaid(''); }}>Tüm dönemler</button>
      </section>
      <section className="panel">
        <Resource resource={dues} empty="Bu filtrelere uygun aidat yok. “Yeni aidat” ile kayıt ekleyebilirsiniz.">
          {(data) => (
            <div className="table-scroll" role="region" aria-label="Aidat listesi" tabIndex="0">
              <table className="stack-table">
                <thead><tr><th>Üye</th><th>Dönem</th><th>Tutar</th><th>Durum</th><th>Ödeme günü</th><th><span className="sr-only">İşlemler</span></th></tr></thead>
                <tbody>
                  {data.map((due) => (
                    <tr key={keyOf(due)}>
                      <td data-label="Üye" className="strong"><span><a href={`#dues/${due.memberId}`}>{due.member}</a> <small>#{due.memberId}</small></span></td>
                      <td data-label="Dönem">{periodLabel(due.period)}</td>
                      <td data-label="Tutar" className="number">{money(due.amount)}</td>
                      <td data-label="Durum"><span className={`badge ${due.isPaid ? 'paid' : 'unpaid'}`}>{due.isPaid ? 'Ödendi' : 'Bekliyor'}</span></td>
                      <td data-label="Ödeme günü">{due.paidOn ? dateLabel(due.paidOn) : '—'}</td>
                      <td className="actions-cell">
                        <div className="row-actions">
                          <button className="text-button" disabled={savingKey === keyOf(due)} onClick={() => toggle(due)}>{due.isPaid ? 'Bekliyor yap' : 'Ödendi yap'}</button>
                          {isManager && <button className="text-button danger-text" aria-label={`${due.member} ${periodLabel(due.period)} aidatını sil`} onClick={() => { setDeleting(due); setNotice(''); }}>Sil</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Resource>
      </section>
      {deleting && (
        <ConfirmDialog
          title="Aidat kaydı silinsin mi?"
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await deleteDue(deleting.memberId, deleting.period);
            setNotice('Aidat kaydı silindi.');
            dues.reload();
          }}
        >
          <p>{deleting.member} · {periodLabel(deleting.period)} · {money(deleting.amount)}. {deleting.isPaid && 'Bu tutar raporlardaki tahsilattan da düşer.'}</p>
        </ConfirmDialog>
      )}
    </>
  );
}
