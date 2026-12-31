// Tek üyenin aylık aidat tanımını ve seçilen dönemin ödeme kaydını yönetir (#dues/5).
import { useCallback, useState } from 'react';
import { money, studioDate } from '../api.js';
import { getMemberById, getMemberDue, getMemberMonthlyFee, updateMemberDue, updateMemberMonthlyFee } from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { Notice, PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { amountField } from '../components/EditForm.jsx';

// Ayın aidatı üye numarası ve dönem bilgisiyle bulunur.
function PeriodDue({ memberId, period }) {
  const loadDue = useCallback((options) => getMemberDue(memberId, period, options), [memberId, period]);
  const due = useResource(loadDue);
  const [notice, setNotice] = useState('');
  return (
    <Resource resource={due}>
      {(data) => (
        <>
          <div className="due-state">
            <span className={`badge ${data.isRecorded ? (data.isPaid ? 'paid' : 'unpaid') : 'unrecorded'}`}>
              {!data.isRecorded ? 'Henüz kaydedilmedi' : data.isPaid ? 'Ödendi' : 'Bekliyor'}
            </span>
            <strong>{money(data.amount)}</strong>
          </div>
          {!data.isRecorded && <p className="muted">Bu tutar aylık aidat önerisidir; kaydedene kadar raporlara girmez.</p>}
          <Notice>{notice}</Notice>
          <EditForm
            initial={{ amount: data.amount, isPaid: data.isPaid }}
            fields={[amountField('amount', 'Dönem tutarı (₺)'), { name: 'isPaid', label: 'Bu dönem ödendi', type: 'checkbox' }]}
            label="Dönem kaydını kaydet"
            onSave={async (values) => {
              await updateMemberDue(memberId, period, values);
              setNotice('Dönem tutarı ve ödeme durumu kaydedildi.');
              due.reload();
            }}
          />
        </>
      )}
    </Resource>
  );
}

export default function MemberDuesPage({ memberId }) {
  const loadMember = useCallback((options) => getMemberById(memberId, options), [memberId]);
  const loadFee = useCallback((options) => getMemberMonthlyFee(memberId, options), [memberId]);
  const member = useResource(loadMember);
  const monthly = useResource(loadFee);
  const [period, setPeriod] = useState(studioDate().slice(0, 7));
  const [notice, setNotice] = useState('');
  const [feeRevision, setFeeRevision] = useState(0);
  return (
    <>
      <PageHeading title={member.data ? `${member.data.name} · Aidat` : 'Üye aidatı'} description="Aylık aidat tanımı ve dönem ödemesi.">
        <a className="button secondary" href="#dues">Tüm aidatlar</a>
      </PageHeading>
      <Resource resource={member}>
        {() => (
          <div className="two-columns">
            <section className="panel form-panel">
              <h2>Aylık aidat tanımı</h2>
              <p className="muted">Yeni dönemlere önerilecek tutar. Ödeme kaydı oluşturmaz, kayıtlı dönemleri değiştirmez.</p>
              <Notice>{notice}</Notice>
              <Resource resource={monthly}>
                {(data) => (
                  <EditForm
                    initial={{ monthlyFee: data.monthlyFee }}
                    fields={[amountField('monthlyFee', 'Aylık aidat (₺)')]}
                    label="Tanımı kaydet"
                    onSave={async (values) => {
                      await updateMemberMonthlyFee(memberId, values.monthlyFee);
                      setNotice('Aylık aidat tanımı güncellendi.');
                      monthly.reload();
                      setFeeRevision((value) => value + 1);
                    }}
                  />
                )}
              </Resource>
            </section>
            <section className="panel form-panel">
              <h2>Dönem ödemesi</h2>
              <label className="field period-field">
                <span>Aidat dönemi</span>
                <input type="month" min="2000-01" max="2100-12" required value={period} onChange={(event) => setPeriod(event.target.value)} />
              </label>
              {/^\d{4}-(0[1-9]|1[0-2])$/.test(period)
                ? <PeriodDue key={`${period}:${feeRevision}`} memberId={memberId} period={period} />
                : <div className="feedback empty">Ödeme bilgisi için geçerli bir dönem seçin.</div>}
            </section>
          </div>
        )}
      </Resource>
    </>
  );
}
