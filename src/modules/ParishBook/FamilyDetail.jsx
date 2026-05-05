import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Edit, Trash2, Plus } from 'lucide-react';
import { getItem, setItem } from '../../utils/storage';
import { formatDateShortSr } from '../../utils/dateUtils';
import { isSlavaSoon } from '../../data/slavaDates';

const inputCls = "w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#534AB7]/30 focus:border-[#534AB7] bg-white";

function Row({ label, value }) {
  if (!value) return null;
  return (
    <div className="flex flex-col sm:flex-row sm:gap-4">
      <span className="text-gray-400 text-xs w-32 flex-shrink-0 pt-0.5">{label}</span>
      <span className="text-gray-800 text-sm">{value}</span>
    </div>
  );
}

export default function FamilyDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [newNote, setNewNote] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);

  const families = getItem('parish_families', []);
  const family = families.find(f => f.id === id);

  if (!family) {
    return (
      <div className="text-center py-16 text-gray-400">
        <p>Породица није пронађена.</p>
        <Link to="/knjiga" className="text-[#534AB7] text-sm mt-2 inline-block">← Назад на листу</Link>
      </div>
    );
  }

  const handleDelete = () => {
    if (!window.confirm('Да ли сте сигурни да желите да обришете ову породицу?')) return;
    const updated = families.filter(f => f.id !== id);
    setItem('parish_families', updated);
    navigate('/knjiga');
  };

  const addNote = () => {
    if (!newNote.trim()) return;
    const note = { датум: new Date().toISOString(), текст: newNote.trim() };
    const updated = families.map(f =>
      f.id === id ? { ...f, бележке: [note, ...(f.бележке || [])] } : f
    );
    setItem('parish_families', updated);
    setNewNote('');
    setShowNoteInput(false);
    window.location.reload();
  };

  const { муж, жена, остали_чланови, адреса, слава, датум_крштења, датум_венчања, бележке } = family;

  const Section = ({ title, children }) => (
    <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-3">
      <h3 className="font-semibold text-gray-700 text-sm">{title}</h3>
      {children}
    </div>
  );

  return (
    <div className="space-y-4 max-w-2xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)} className="text-gray-400 hover:text-gray-700 transition-colors mt-0.5">
            <ArrowLeft size={18} />
          </button>
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              Породица {муж?.презиме || жена?.презиме}
            </h2>
            {слава && (
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-gray-500 text-sm">{слава}</span>
                {isSlavaSoon(слава) && (
                  <span className="bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full font-medium">
                    Слава ускоро
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Link
            to={`/knjiga/uredi/${id}`}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-sm text-gray-600 hover:border-[#534AB7] hover:text-[#534AB7] transition-colors"
          >
            <Edit size={13} />
            Уреди
          </Link>
          <button
            onClick={handleDelete}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-red-100 rounded-lg text-sm text-red-500 hover:bg-red-50 transition-colors"
          >
            <Trash2 size={13} />
            Обриши
          </button>
        </div>
      </div>

      {/* Husband */}
      <Section title="Муж">
        <Row label="Ime и презиме" value={`${муж?.ime || ''} ${муж?.презиме || ''}`.trim()} />
        <Row label="Датум рођења" value={муж?.датум_рођења} />
        <Row label="Телефон" value={муж?.телефон} />
        <Row label="Имејл" value={муж?.имејл} />
      </Section>

      {/* Wife */}
      <Section title="Жена">
        <Row label="Ime и презиме" value={`${жена?.ime || ''} ${жена?.презиме || ''}`.trim()} />
        <Row label="Датум рођења" value={жена?.датум_рођења} />
        <Row label="Телефон" value={жена?.телефон} />
        <Row label="Имејл" value={жена?.имејл} />
      </Section>

      {/* Other members */}
      {остали_чланови?.length > 0 && (
        <Section title="Остали чланови">
          <div className="space-y-2">
            {остали_чланови.map((m, i) => (
              <div key={i} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                <div>
                  <span className="text-sm text-gray-800 font-medium">{m.ime} {m.prezime}</span>
                  {m.датум_рођења && (
                    <span className="text-gray-400 text-xs ml-2">{m.датум_рођења}</span>
                  )}
                </div>
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{m.uloga}</span>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Address + dates */}
      <Section title="Адреса и датуми">
        {адреса && (
          <Row
            label="Адреса"
            value={`${адреса.улица} ${адреса.број}, ${адреса.поштански_број} ${адреса.град}`}
          />
        )}
        <Row label="Слава" value={слава} />
        <Row label="Датум крштења" value={датум_крштења} />
        <Row label="Датум венчања" value={датум_венчања} />
      </Section>

      {/* Notes */}
      <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-700 text-sm">Бележке</h3>
          <button
            onClick={() => setShowNoteInput(!showNoteInput)}
            className="flex items-center gap-1 text-xs text-[#534AB7] hover:text-[#433B92] font-medium"
          >
            <Plus size={13} />
            Додај белешку
          </button>
        </div>

        {showNoteInput && (
          <div className="flex gap-2">
            <input
              className={inputCls}
              value={newNote}
              onChange={e => setNewNote(e.target.value)}
              placeholder="Напишите белешку…"
              onKeyDown={e => e.key === 'Enter' && addNote()}
              autoFocus
            />
            <button
              onClick={addNote}
              className="flex-shrink-0 bg-[#534AB7] text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#433B92] transition-colors"
            >
              Сачувај
            </button>
          </div>
        )}

        {(!бележке || бележке.length === 0) && (
          <p className="text-gray-400 text-sm">Нема бележки.</p>
        )}
        <div className="space-y-2">
          {(бележке || []).map((n, i) => (
            <div key={i} className="bg-gray-50 rounded-lg px-3 py-2.5">
              <div className="text-gray-400 text-xs mb-0.5">{formatDateShortSr(n.датум)}</div>
              <div className="text-gray-700 text-sm">{n.текст}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
