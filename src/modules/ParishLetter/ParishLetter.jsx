import { useState, useRef, useEffect } from 'react';
import { Plus, Trash2, Eye, Archive, Download, ChevronDown, ChevronUp } from 'lucide-react';
import { getItem, setItem } from '../../utils/storage';
import { uuidv4 } from '../../utils/uuid';
import { formatDateShortSr, formatDateSr } from '../../utils/dateUtils';
import { SERMON_SUNDAYS, getSundayByDate } from '../../data/sermonData';

const inputCls = "w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#534AB7]/30 focus:border-[#534AB7] bg-white";
const textareaCls = `${inputCls} resize-none`;

const emptyLetter = () => ({
  id: '',
  датум: '',
  недеља_назив: '',
  кратка_мисао: '',
  литература: '',
  медиа_линк: '',
  медиа_опис: '',
  догађаји: [],
  остале_инфо: '',
  createdAt: new Date().toISOString(),
});

function EventRow({ event, onChange, onRemove }) {
  return (
    <div className="grid grid-cols-12 gap-2 items-end">
      <div className="col-span-3">
        <label className="block text-xs text-gray-500 mb-1">Датум</label>
        <input type="date" className={inputCls} value={event.датум}
          onChange={e => onChange({ ...event, датум: e.target.value })} />
      </div>
      <div className="col-span-4">
        <label className="block text-xs text-gray-500 mb-1">Назив</label>
        <input className={inputCls} value={event.назив}
          onChange={e => onChange({ ...event, назив: e.target.value })}
          placeholder="Литургија" />
      </div>
      <div className="col-span-4">
        <label className="block text-xs text-gray-500 mb-1">Опис</label>
        <input className={inputCls} value={event.опис}
          onChange={e => onChange({ ...event, опис: e.target.value })}
          placeholder="Са певницом" />
      </div>
      <div className="col-span-1 flex justify-end pb-0.5">
        <button onClick={onRemove} className="text-gray-300 hover:text-red-400 p-1.5 transition-colors">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

function LetterPreview({ letter, parishName = 'Парохија Светог Саве' }) {
  const sunday = letter.датум ? getSundayByDate(letter.датум) : null;
  return (
    <div id="letter-preview" className="bg-white border border-gray-200 rounded-xl p-8 space-y-6 font-serif">
      {/* Header */}
      <div className="text-center border-b border-gray-200 pb-6">
        <div className="text-xs text-gray-400 uppercase tracking-widest mb-2">Парохијска посланица</div>
        <div className="font-bold text-gray-800 text-lg">{parishName}</div>
        {letter.датум && (
          <div className="text-gray-500 text-sm mt-1">{formatDateShortSr(letter.датум)}</div>
        )}
        {(letter.недеља_назив || sunday?.недеља) && (
          <div className="text-[#534AB7] text-sm font-medium mt-0.5">
            {letter.недеља_назив || sunday?.недеља}
          </div>
        )}
      </div>

      {/* Short reflection */}
      {letter.кратка_мисао && (
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Пастирска реч</h4>
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{letter.кратка_мисао}</p>
        </div>
      )}

      {/* Literature */}
      {letter.литература && (
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Препоручена литература</h4>
          <p className="text-gray-700">{letter.литература}</p>
        </div>
      )}

      {/* Media */}
      {(letter.медиа_линк || letter.медиа_опис) && (
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Препоручено слушање/гледање</h4>
          {letter.медиа_опис && <p className="text-gray-700">{letter.медиа_опис}</p>}
          {letter.медиа_линк && (
            <p className="text-[#534AB7] text-sm mt-0.5 break-all">{letter.медиа_линк}</p>
          )}
        </div>
      )}

      {/* Events */}
      {letter.догађаји?.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Предстојећи догађаји</h4>
          <ul className="space-y-1.5">
            {letter.догађаји.map((ev, i) => (
              <li key={i} className="text-gray-700 text-sm">
                {ev.датум && <span className="text-gray-400 mr-2">{formatDateShortSr(ev.датум)}</span>}
                <span className="font-medium">{ev.назив}</span>
                {ev.опис && <span className="text-gray-500"> — {ev.опис}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Other info */}
      {letter.остале_инфо && (
        <div>
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Остале информације</h4>
          <p className="text-gray-700 whitespace-pre-wrap">{letter.остале_инфо}</p>
        </div>
      )}

      <div className="text-center text-gray-300 text-xs pt-4 border-t border-gray-100">
        Парохијски ОС · Парохијска посланица
      </div>
    </div>
  );
}

export default function ParishLetter() {
  const [tab, setTab] = useState('composer'); // composer | archive
  const [letter, setLetter] = useState(emptyLetter());
  const [showPreview, setShowPreview] = useState(false);
  const [previewLetter, setPreviewLetter] = useState(null);
  const [saved, setSaved] = useState(false);

  // Pre-fill from sermon module navigation state
  useEffect(() => {
    const fill = getItem('poslanica_prefill', null);
    if (fill) {
      setLetter(prev => ({ ...prev, ...fill }));
      setItem('poslanica_prefill', null);
    }
  }, []);

  const set = (key, val) => setLetter(prev => ({ ...prev, [key]: val }));

  const sunday = letter.датум ? getSundayByDate(letter.датум) : null;

  const addEvent = () => set('догађаји', [...(letter.догађаји || []), { датум: '', назив: '', опис: '' }]);
  const updateEvent = (i, ev) => set('догађаји', letter.догађаји.map((e, idx) => idx === i ? ev : e));
  const removeEvent = i => set('догађаји', letter.догађаји.filter((_, idx) => idx !== i));

  const saveToArchive = () => {
    const letters = getItem('parish_letters', []);
    const toSave = { ...letter, id: letter.id || uuidv4(), createdAt: letter.createdAt || new Date().toISOString() };
    const existing = letters.findIndex(l => l.id === toSave.id);
    if (existing !== -1) letters[existing] = toSave;
    else letters.unshift(toSave);
    setItem('parish_letters', letters);
    setLetter(toSave);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handlePrint = () => {
    setShowPreview(true);
    setTimeout(() => window.print(), 300);
  };

  const letters = getItem('parish_letters', []);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-gray-800">Парохијска посланица</h2>
        <p className="text-gray-500 text-sm mt-0.5">Сачините и архивирајте пасторска писма</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {[['composer', 'Нова посланица'], ['archive', 'Архива посланица']].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              tab === key ? 'bg-white text-[#534AB7] shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── COMPOSER ── */}
      {tab === 'composer' && (
        <div className="space-y-4 max-w-2xl">

          {/* 1. Date + Sunday name */}
          <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">1. Датум и недеља</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Датум</label>
                <input type="date" className={inputCls} value={letter.датум}
                  onChange={e => set('датум', e.target.value)} />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Назив недеље</label>
                {sunday ? (
                  <div className="px-3 py-2 bg-[#534AB7]/5 border border-[#534AB7]/20 rounded-lg text-sm text-[#534AB7]">
                    {sunday.недеља}
                  </div>
                ) : (
                  <input className={inputCls} value={letter.недеља_назив}
                    onChange={e => set('недеља_назив', e.target.value)}
                    placeholder="нпр. Недеља Томина" />
                )}
              </div>
            </div>
          </div>

          {/* 2. Short reflection */}
          <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">2. Кратка мисао</h3>
            <label className="block text-xs text-gray-500">
              Пастирска реч — кратка мисао или размишљање за ову недељу
            </label>
            <textarea rows={5} className={textareaCls} value={letter.кратка_мисао}
              onChange={e => set('кратка_мисао', e.target.value)}
              placeholder="Поделите пастирску мисао за ову недељу…" />
            {sunday?.предлог_посланице && (
              <div className="text-xs text-gray-400 bg-gray-50 rounded-lg px-3 py-2">
                <span className="font-medium text-gray-500">Предлог на основу јеванђеља ове недеље:</span>
                {' '}{sunday.предлог_посланице}
              </div>
            )}
          </div>

          {/* 3. Literature */}
          <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">3. Препоручена литература</h3>
            <label className="block text-xs text-gray-500">Наслов и аутор</label>
            <input className={inputCls} value={letter.литература}
              onChange={e => set('литература', e.target.value)}
              placeholder="нпр. Свети Николај Велимировић — Охридски пролог" />
          </div>

          {/* 4. Media */}
          <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">4. Препоручено слушање/гледање</h3>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Линк и опис — Линк</label>
              <input className={inputCls} value={letter.медиа_линк}
                onChange={e => set('медиа_линк', e.target.value)}
                placeholder="https://youtube.com/..." />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Опис</label>
              <input className={inputCls} value={letter.медиа_опис}
                onChange={e => set('медиа_опис', e.target.value)}
                placeholder="нпр. Предавање о молитви — о. Марко Јовановић" />
            </div>
          </div>

          {/* 5. Events */}
          <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">5. Предстојећи догађаји</h3>
            {(letter.догађаји || []).map((ev, i) => (
              <EventRow key={i} event={ev}
                onChange={ev => updateEvent(i, ev)}
                onRemove={() => removeEvent(i)} />
            ))}
            <button onClick={addEvent}
              className="flex items-center gap-1.5 text-sm text-[#534AB7] hover:text-[#433B92] font-medium">
              <Plus size={14} />Додај догађај
            </button>
          </div>

          {/* 6. Other info */}
          <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">6. Остале информације</h3>
            <textarea rows={3} className={textareaCls} value={letter.остале_инфо}
              onChange={e => set('остале_инфо', e.target.value)}
              placeholder="Друга обавештења за парохију…" />
          </div>

          {/* Preview toggle */}
          <button
            onClick={() => setShowPreview(!showPreview)}
            className="flex items-center gap-2 text-sm font-medium text-[#534AB7] hover:text-[#433B92] transition-colors"
          >
            <Eye size={15} />
            {showPreview ? 'Сакриј преглед' : 'Прегледај посланицу'}
            {showPreview ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {showPreview && (
            <>
              <LetterPreview letter={letter} />
              <div className="flex gap-3">
                <button onClick={saveToArchive}
                  className="flex items-center gap-1.5 bg-[#534AB7] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#433B92] transition-colors">
                  <Archive size={14} />
                  {saved ? 'Сачувано!' : 'Сачувај у архиву'}
                </button>
                <button onClick={handlePrint}
                  className="flex items-center gap-1.5 border border-gray-200 text-gray-600 px-4 py-2 rounded-lg text-sm font-medium hover:border-gray-300 hover:bg-gray-50 transition-colors">
                  <Download size={14} />
                  Преузми PDF
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── ARCHIVE ── */}
      {tab === 'archive' && (
        <div className="space-y-3">
          {letters.length === 0 && (
            <div className="text-center py-12 text-gray-400">
              <p>Архива је празна.</p>
              <p className="text-sm mt-1">Сачувајте прву посланицу из картице „Нова посланица".</p>
            </div>
          )}
          {letters.map(l => (
            <div key={l.id} className="bg-white border border-gray-100 rounded-xl p-4 flex items-center justify-between gap-3">
              <div>
                <div className="font-medium text-gray-800 text-sm">
                  {l.датум ? formatDateShortSr(l.датум) : '—'}
                </div>
                <div className="text-gray-400 text-xs mt-0.5">
                  {l.недеља_назив || getSundayByDate(l.датум)?.недеља || 'Без назива'}
                </div>
              </div>
              <button
                onClick={() => { setPreviewLetter(l); setTab('view'); }}
                className="text-xs font-medium text-[#534AB7] border border-[#534AB7]/30 px-3 py-1.5 rounded-lg hover:bg-[#534AB7]/5 transition-colors"
              >
                Прегледај
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Archive view */}
      {tab === 'view' && previewLetter && (
        <div className="space-y-4 max-w-2xl">
          <button onClick={() => setTab('archive')}
            className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
            ← Назад на архиву
          </button>
          <LetterPreview letter={previewLetter} />
          <button onClick={() => { window.print(); }}
            className="flex items-center gap-1.5 border border-gray-200 text-gray-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
            <Download size={14} />
            Преузми PDF
          </button>
        </div>
      )}
    </div>
  );
}
