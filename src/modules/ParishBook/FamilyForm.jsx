import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import { getItem, setItem } from '../../utils/storage';
import { uuidv4 } from '../../utils/uuid';
import { SLAVA_LIST } from '../../data/slavaDates';
import { formatDateShortSr } from '../../utils/dateUtils';

const ULOGE = ['Дете', 'Деда', 'Баба', 'Остало'];

const emptyMember = () => ({ ime: '', prezime: '', uloga: 'Дете', датум_рођења: '' });
const emptyFamily = () => ({
  id: '',
  муж: { ime: '', презиме: '', датум_рођења: '', телефон: '', имејл: '' },
  жена: { ime: '', презиме: '', датум_рођења: '', телефон: '', имејл: '' },
  остали_чланови: [],
  адреса: { улица: '', број: '', поштански_број: '', град: '' },
  слава: '',
  датум_крштења: '',
  датум_венчања: '',
  бележке: [],
  датум_уноса: new Date().toISOString(),
});

function Field({ label, children, required }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">
        {label}{required && <span className="text-red-400 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

const inputCls = "w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#534AB7]/30 focus:border-[#534AB7] bg-white";

export default function FamilyForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyFamily());
  const [newNote, setNewNote] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (id) {
      const families = getItem('parish_families', []);
      const found = families.find(f => f.id === id);
      if (found) setForm(found);
    }
  }, [id]);

  const setField = (path, value) => {
    setForm(prev => {
      const next = { ...prev };
      const parts = path.split('.');
      let cur = next;
      for (let i = 0; i < parts.length - 1; i++) {
        cur[parts[i]] = { ...cur[parts[i]] };
        cur = cur[parts[i]];
      }
      cur[parts[parts.length - 1]] = value;
      return next;
    });
  };

  const validate = () => {
    const e = {};
    if (!form.муж?.презиме?.trim()) e['муж.презиме'] = 'Обавезно поље';
    if (!form.адреса?.град?.trim()) e['адреса.град'] = 'Обавезно поље';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const families = getItem('parish_families', []);
    if (id) {
      const idx = families.findIndex(f => f.id === id);
      if (idx !== -1) families[idx] = form;
    } else {
      families.unshift({ ...form, id: uuidv4(), датум_уноса: new Date().toISOString() });
    }
    setItem('parish_families', families);
    navigate('/knjiga');
  };

  const addMember = () => {
    setForm(prev => ({ ...prev, остали_чланови: [...prev.остали_чланови, emptyMember()] }));
  };

  const updateMember = (i, field, value) => {
    setForm(prev => {
      const members = [...prev.остали_чланови];
      members[i] = { ...members[i], [field]: value };
      return { ...prev, остали_чланови: members };
    });
  };

  const removeMember = i => {
    setForm(prev => ({
      ...prev,
      остали_чланови: prev.остали_чланови.filter((_, idx) => idx !== i),
    }));
  };

  const addNote = () => {
    if (!newNote.trim()) return;
    const note = { датум: new Date().toISOString(), текст: newNote.trim() };
    setForm(prev => ({ ...prev, бележке: [note, ...(prev.бележке || [])] }));
    setNewNote('');
  };

  const Section = ({ title, children }) => (
    <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4">
      <h3 className="font-semibold text-gray-700 text-sm">{title}</h3>
      {children}
    </div>
  );

  return (
    <div className="space-y-4 max-w-2xl">
      {/* Back + title */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="text-gray-400 hover:text-gray-700 transition-colors"
        >
          <ArrowLeft size={18} />
        </button>
        <h2 className="text-xl font-semibold text-gray-800">
          {id ? 'Уреди породицу' : 'Нова породица'}
        </h2>
      </div>

      {/* Husband */}
      <Section title="Муж">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Ime" required>
            <input className={inputCls} value={form.муж?.ime || ''} onChange={e => setField('муж.ime', e.target.value)} placeholder="Драган" />
          </Field>
          <Field label="Презиме" required>
            <input className={`${inputCls} ${errors['муж.презиме'] ? 'border-red-300' : ''}`} value={form.муж?.презиме || ''} onChange={e => setField('муж.презиме', e.target.value)} placeholder="Петровић" />
            {errors['муж.презиме'] && <p className="text-red-500 text-xs mt-0.5">{errors['муж.презиме']}</p>}
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Датум рођења">
            <input className={inputCls} value={form.муж?.датум_рођења || ''} onChange={e => setField('муж.датум_рођења', e.target.value)} placeholder="15.03.1975" />
          </Field>
          <Field label="Телефон">
            <input className={inputCls} value={form.муж?.телефон || ''} onChange={e => setField('муж.телефон', e.target.value)} placeholder="+381 11 …" />
          </Field>
        </div>
        <Field label="Имејл">
          <input type="email" className={inputCls} value={form.муж?.имејл || ''} onChange={e => setField('муж.имејл', e.target.value)} placeholder="ime@email.com" />
        </Field>
      </Section>

      {/* Wife */}
      <Section title="Жена">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Ime">
            <input className={inputCls} value={form.жена?.ime || ''} onChange={e => setField('жена.ime', e.target.value)} placeholder="Мирјана" />
          </Field>
          <Field label="Презиме">
            <input className={inputCls} value={form.жена?.презиме || ''} onChange={e => setField('жена.презиме', e.target.value)} placeholder="Петровић" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Датум рођења">
            <input className={inputCls} value={form.жена?.датум_рођења || ''} onChange={e => setField('жена.датум_рођења', e.target.value)} placeholder="22.07.1978" />
          </Field>
          <Field label="Телефон">
            <input className={inputCls} value={form.жена?.телефон || ''} onChange={e => setField('жена.телефон', e.target.value)} placeholder="+381 11 …" />
          </Field>
        </div>
        <Field label="Имејл">
          <input type="email" className={inputCls} value={form.жена?.имејл || ''} onChange={e => setField('жена.имејл', e.target.value)} placeholder="ime@email.com" />
        </Field>
      </Section>

      {/* Other members */}
      <Section title="Остали чланови">
        {form.остали_чланови.map((m, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 items-end">
            <div className="col-span-3">
              <Field label="Ime">
                <input className={inputCls} value={m.ime} onChange={e => updateMember(i, 'ime', e.target.value)} placeholder="Никола" />
              </Field>
            </div>
            <div className="col-span-3">
              <Field label="Презиме">
                <input className={inputCls} value={m.prezime} onChange={e => updateMember(i, 'prezime', e.target.value)} placeholder="Петровић" />
              </Field>
            </div>
            <div className="col-span-2">
              <Field label="Улога">
                <select className={inputCls} value={m.uloga} onChange={e => updateMember(i, 'uloga', e.target.value)}>
                  {ULOGE.map(u => <option key={u}>{u}</option>)}
                </select>
              </Field>
            </div>
            <div className="col-span-3">
              <Field label="Датум рођења">
                <input className={inputCls} value={m.датум_рођења} onChange={e => updateMember(i, 'датум_рођења', e.target.value)} placeholder="01.01.2005" />
              </Field>
            </div>
            <div className="col-span-1 flex justify-end pb-0.5">
              <button onClick={() => removeMember(i)} className="text-gray-300 hover:text-red-400 transition-colors p-1.5">
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
        <button
          onClick={addMember}
          className="flex items-center gap-1.5 text-sm text-[#534AB7] hover:text-[#433B92] font-medium mt-1"
        >
          <Plus size={14} />
          Додај члана
        </button>
      </Section>

      {/* Address */}
      <Section title="Адреса">
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <Field label="Улица">
              <input className={inputCls} value={form.адреса?.улица || ''} onChange={e => setField('адреса.улица', e.target.value)} placeholder="Кнез Михајлова" />
            </Field>
          </div>
          <Field label="Број">
            <input className={inputCls} value={form.адреса?.број || ''} onChange={e => setField('адреса.број', e.target.value)} placeholder="8" />
          </Field>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Поштански број">
            <input className={inputCls} value={form.адреса?.поштански_број || ''} onChange={e => setField('адреса.поштански_број', e.target.value)} placeholder="11000" />
          </Field>
          <div className="col-span-2">
            <Field label="Град" required>
              <input className={`${inputCls} ${errors['адреса.град'] ? 'border-red-300' : ''}`} value={form.адреса?.град || ''} onChange={e => setField('адреса.град', e.target.value)} placeholder="Београд" />
              {errors['адреса.град'] && <p className="text-red-500 text-xs mt-0.5">{errors['адреса.град']}</p>}
            </Field>
          </div>
        </div>
      </Section>

      {/* Slava + dates */}
      <Section title="Слава и датуми">
        <Field label="Слава">
          <select className={inputCls} value={form.слава || ''} onChange={e => setField('слава', e.target.value)}>
            <option value="">— одабери славу —</option>
            {SLAVA_LIST.map(s => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Датум крштења">
            <input className={inputCls} value={form.датум_крштења || ''} onChange={e => setField('датум_крштења', e.target.value)} placeholder="12. март 2005." />
          </Field>
          <Field label="Датум венчања">
            <input className={inputCls} value={form.датум_венчања || ''} onChange={e => setField('датум_венчања', e.target.value)} placeholder="14. јун 2002." />
          </Field>
        </div>
      </Section>

      {/* Notes */}
      <Section title="Бележке">
        {(form.бележке || []).length === 0 && (
          <p className="text-gray-400 text-sm">Нема бележки.</p>
        )}
        <div className="space-y-2">
          {(form.бележке || []).map((n, i) => (
            <div key={i} className="bg-gray-50 rounded-lg px-3 py-2 text-sm">
              <span className="text-gray-400 text-xs mr-2">{formatDateShortSr(n.датум)}</span>
              <span className="text-gray-700">{n.текст}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-2 mt-2">
          <input
            className={inputCls}
            value={newNote}
            onChange={e => setNewNote(e.target.value)}
            placeholder="Напишите белешку…"
            onKeyDown={e => e.key === 'Enter' && addNote()}
          />
          <button
            onClick={addNote}
            className="flex-shrink-0 bg-[#534AB7] text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-[#433B92] transition-colors"
          >
            Додај
          </button>
        </div>
      </Section>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button
          onClick={handleSave}
          className="bg-[#534AB7] text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-[#433B92] transition-colors"
        >
          {id ? 'Сачувај измене' : 'Додај породицу'}
        </button>
        <button
          onClick={() => navigate(-1)}
          className="text-gray-500 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
        >
          Откажи
        </button>
      </div>
    </div>
  );
}
