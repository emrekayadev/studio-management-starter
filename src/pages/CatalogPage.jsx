// Sınıf, eğitmen ve ders türlerinin listeleme, ekleme, düzenleme ve silme ekranı.
// Üç kayıt türü aynı akışı izlediği için farklar catalogs nesnesinde toplanır.
import { useState } from 'react';
import { money } from '../api.js';
import { createLessonType, createRoom, deleteLessonType, deleteRoom, getLessonTypes, getRooms, updateLessonType, updateRoom } from '../services/catalog.service.js';
import { createTrainer, deleteTrainer, getTrainers, updateTrainer } from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import { Notice, PageHeading, Resource } from '../components/Feedback.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EditForm, { amountField, nameField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';

const catalogs = {
  rooms: {
    title: 'Sınıflar', one: 'sınıf', icon: 'rooms', description: 'Derslerin yapıldığı sınıflar.',
    load: getRooms, create: createRoom, update: updateRoom, remove: deleteRoom,
    fields: [nameField('Sınıf adı')], empty: { name: '' },
    warning: 'Sınıfa bağlı oturum varsa silinmez; önce oturumları başka sınıfa taşımanız istenir.',
  },
  trainers: {
    title: 'Eğitmenler', one: 'eğitmen', icon: 'trainers', description: 'Eğitmen kadrosu ve saatlik ücretleri.',
    load: getTrainers, create: createTrainer, update: updateTrainer, remove: deleteTrainer,
    fields: [nameField('Eğitmen adı'), amountField('hourlyFee', 'Saatlik ücret (₺)')], empty: { name: '', hourlyFee: '' },
    warning: 'Eğitmene bağlı oturum varsa silinmez; önce oturumlara başka eğitmen atamanız istenir.',
  },
  lessons: {
    title: 'Ders Türleri', one: 'ders türü', icon: 'lessons', description: 'Verilen dersler ve önce alınması gereken temel dersler.',
    load: getLessonTypes, create: createLessonType, update: updateLessonType, remove: deleteLessonType,
    fields: [nameField('Ders türü adı')], empty: { name: '', prerequisiteId: '' },
    warning: 'Oturumu, kayıtlı üyesi veya ona bağlı ileri dersi olan ders türü silinmez.',
  },
};

export default function CatalogPage({ kind }) {
  const config = catalogs[kind];
  const items = useResource(config.load);
  const [editing, setEditing] = useState(null); // null: kapalı, {}: yeni kayıt, {id,...}: düzenleme
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState('');

  // Ön koşul listesi kayıtlı derslerden gelir; ders kendisinin ön koşulu olarak sunulmaz.
  const fields = kind === 'lessons'
    ? [...config.fields, {
      name: 'prerequisiteId', label: 'Önce alınması gereken ders', type: 'select', emptyLabel: 'Yok, herkes katılabilir',
      options: (items.data || []).filter((item) => item.id !== editing?.id),
    }]
    : config.fields;

  function edit(item) {
    setEditing(item);
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <>
      <PageHeading title={config.title} description={config.description}>
        <button className="button primary" onClick={() => edit({})}><Icon name="plus" size={18} />Yeni {config.one}</button>
      </PageHeading>
      <Notice>{notice}</Notice>
      {editing && (
        <section className="panel form-panel">
          <h2>{editing.id ? `${editing.name} kaydını düzenle` : `Yeni ${config.one}`}</h2>
          <EditForm
            key={editing.id || 'new'}
            initial={editing.id ? { ...editing, prerequisiteId: editing.prerequisiteId ?? '' } : config.empty}
            fields={fields}
            label={editing.id ? 'Güncelle' : 'Ekle'}
            onCancel={() => setEditing(null)}
            onSave={async (values) => {
              const saved = await (editing.id ? config.update(editing.id, values) : config.create(values));
              setEditing(null);
              setNotice(`${saved.name} kaydedildi.`);
              items.reload();
            }}
          />
        </section>
      )}
      <Resource resource={items} empty={`“Yeni ${config.one}” düğmesiyle ilk kaydı ekleyin.`}>
        {(data) => (
          <div className="catalog-grid">
            {data.map((item) => (
              <article key={item.id} className="catalog-card">
                <span className="catalog-icon"><Icon name={config.icon} size={22} /></span>
                <h2>{item.name}</h2>
                {kind === 'trainers' && <p className="muted">{money(item.hourlyFee)} / saat</p>}
                {kind === 'lessons' && <p className="muted">{item.prerequisite ? `Önce: ${item.prerequisite}` : 'Herkes katılabilir'}</p>}
                <div className="row-actions">
                  <button className="text-button" aria-label={`${item.name} kaydını düzenle`} onClick={() => edit(item)}>Düzenle</button>
                  <button className="text-button danger-text" aria-label={`${item.name} kaydını sil`} onClick={() => { setDeleting(item); setNotice(''); }}>Sil</button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Resource>
      {deleting && (
        <ConfirmDialog
          title={`${deleting.name} silinsin mi?`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await config.remove(deleting.id);
            if (editing?.id === deleting.id) setEditing(null);
            setNotice(`${deleting.name} silindi.`);
            items.reload();
          }}
        >
          <p>{config.warning}</p>
        </ConfirmDialog>
      )}
    </>
  );
}
