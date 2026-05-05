import { useState, useEffect, useRef } from 'react';
import { BookMarked, Copy, Check, ChevronDown, ChevronUp, Archive, Send, Loader } from 'lucide-react';
import { getItem, setItem } from '../../utils/storage';
import { uuidv4 } from '../../utils/uuid';
import { SERMON_SUNDAYS } from '../../data/sermonData';
import { formatDateShortSr } from '../../utils/dateUtils';

function CollapseSection({ title, children, defaultOpen = false, action }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
      >
        <span className="font-semibold text-gray-700 text-sm">{title}</span>
        <div className="flex items-center gap-2">
          {action}
          {open ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
        </div>
      </button>
      {open && <div className="px-4 py-4 bg-white">{children}</div>}
    </div>
  );
}

function QuoteCard({ quote, idx, checked, onToggle }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(`"${quote.текст}" — ${quote.извор}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className={`rounded-lg border p-3 transition-colors ${checked ? 'border-[#534AB7]/30 bg-[#534AB7]/5' : 'border-gray-100 bg-gray-50'}`}>
      <div className="flex items-start gap-3">
        <input type="checkbox" checked={checked} onChange={onToggle}
          className="mt-0.5 w-4 h-4 accent-[#534AB7] flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-700 leading-relaxed">„{quote.текст}"</p>
          <p className="text-xs text-gray-400 mt-1.5 font-medium">— {quote.извор}</p>
        </div>
        <button onClick={copy} className="text-gray-300 hover:text-gray-500 flex-shrink-0 transition-colors p-0.5">
          {copied ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
        </button>
      </div>
    </div>
  );
}

function SermonOutline({ sunday, notes }) {
  if (!sunday) return null;
  return (
    <div className="space-y-3 text-sm">
      <div>
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Наслов</span>
        <p className="mt-1 font-semibold text-gray-800 text-base">{sunday.тема}</p>
      </div>
      <div>
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Увод</span>
        <p className="mt-1 text-gray-700">
          Јеванђеље ове недеље ({sunday.јеванђеље_ref}) говори о {sunday.јеванђеље_наслов.toLowerCase()} — теми која нас позива на лично преиспитивање.
        </p>
      </div>
      {sunday.цитати.map((c, i) => (
        <div key={i}>
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Тачка {i + 1}</span>
          <p className="mt-1 text-gray-700">{c.кључна_мисао}</p>
          <p className="text-xs text-gray-400 mt-0.5">— {c.извор.split(',')[0]}</p>
        </div>
      ))}
      <div>
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Закључак</span>
        <p className="mt-1 text-gray-700">
          Позовите парохијане да ову недељу примене {sunday.тема.toLowerCase()} у свакодневном животу кроз молитву и пост.
        </p>
      </div>
      <div className="bg-[#534AB7]/5 border border-[#534AB7]/20 rounded-lg px-3 py-2.5">
        <span className="text-xs font-semibold text-[#534AB7] uppercase tracking-widest">Пастирска примена</span>
        <p className="mt-1 text-gray-700 text-sm">{sunday.предлог_посланице}</p>
      </div>
      {notes && (
        <div className="border-t border-gray-100 pt-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Личне белешке</span>
          <p className="mt-1 text-gray-600 text-sm whitespace-pre-wrap">{notes}</p>
        </div>
      )}
    </div>
  );
}

export default function SermonPrep() {
  const [selectedId, setSelectedId] = useState(SERMON_SUNDAYS[0].id);
  const [notes, setNotes] = useState('');
  const [checkedQuotes, setCheckedQuotes] = useState([]);
  const [outline, setOutline] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [archiveTab, setArchiveTab] = useState(false);
  const [viewArchive, setViewArchive] = useState(null);
  const [copiedAnalysis, setCopiedAnalysis] = useState(false);

  const sunday = SERMON_SUNDAYS.find(s => s.id === selectedId);
  const archive = getItem('sermon_archive', []);

  // Load saved notes for this sunday
  useEffect(() => {
    const saved = getItem(`sermon_notes_${selectedId}`, '');
    setNotes(saved);
    setCheckedQuotes([]);
    setOutline(null);
  }, [selectedId]);

  const saveNotes = (val) => {
    setNotes(val);
    setItem(`sermon_notes_${selectedId}`, val);
  };

  const toggleQuote = (idx) => {
    setCheckedQuotes(prev => {
      const next = prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx];
      // Append quote text to notes
      if (!prev.includes(idx) && sunday) {
        const q = sunday.цитати[idx];
        const appendText = `\n\n„${q.текст}"\n— ${q.извор}`;
        const newNotes = notes + appendText;
        saveNotes(newNotes);
      }
      return next;
    });
  };

  const generateOutline = () => {
    setGenerating(true);
    setTimeout(() => {
      setOutline({ sunday, notes });
      setGenerating(false);
    }, 1500);
  };

  const saveToArchive = () => {
    if (!outline) return;
    const entry = {
      id: uuidv4(),
      sundayId: selectedId,
      датум: sunday.датум,
      недеља: sunday.недеља,
      тема: sunday.тема,
      notes,
      outline: true,
      createdAt: new Date().toISOString(),
    };
    const existing = archive;
    const idx = existing.findIndex(e => e.sundayId === selectedId);
    if (idx !== -1) existing[idx] = entry;
    else existing.unshift(entry);
    setItem('sermon_archive', existing);
    setSavedMsg('Сачувано!');
    setTimeout(() => setSavedMsg(''), 2000);
  };

  const sendToLetter = () => {
    if (!sunday) return;
    setItem('poslanica_prefill', {
      датум: sunday.датум_iso,
      недеља_назив: sunday.недеља,
      кратка_мисао: sunday.предлог_посланице,
    });
    window.location.href = '/poslanica';
  };

  const copyAnalysis = () => {
    if (!sunday) return;
    navigator.clipboard.writeText(sunday.анализа);
    setCopiedAnalysis(true);
    setTimeout(() => setCopiedAnalysis(false), 1500);
  };

  if (archiveTab) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <button onClick={() => { setArchiveTab(false); setViewArchive(null); }}
            className="text-gray-400 hover:text-gray-700 text-sm">
            ← Назад
          </button>
          <h2 className="text-xl font-semibold text-gray-800">Архива проповеди</h2>
        </div>
        {archive.length === 0 && (
          <div className="text-center py-12 text-gray-400">Архива је празна.</div>
        )}
        {!viewArchive && archive.map(e => (
          <div key={e.id} className="bg-white border border-gray-100 rounded-xl p-4 flex items-center justify-between gap-3">
            <div>
              <div className="font-medium text-gray-800 text-sm">{e.датум}</div>
              <div className="text-gray-500 text-xs mt-0.5">{e.недеља}</div>
              <div className="text-[#534AB7] text-xs mt-0.5 font-medium">{e.тема}</div>
            </div>
            <button onClick={() => setViewArchive(e)}
              className="text-xs font-medium text-[#534AB7] border border-[#534AB7]/30 px-3 py-1.5 rounded-lg hover:bg-[#534AB7]/5">
              Прегледај
            </button>
          </div>
        ))}
        {viewArchive && (
          <div className="space-y-3">
            <button onClick={() => setViewArchive(null)} className="text-sm text-gray-500">← Назад на листу</button>
            <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-3">
              <div className="text-sm font-semibold text-gray-700">{viewArchive.датум} · {viewArchive.недеља}</div>
              <div className="text-[#534AB7] font-semibold">{viewArchive.тема}</div>
              {viewArchive.notes && (
                <div className="text-sm text-gray-600 whitespace-pre-wrap border-t border-gray-50 pt-3">{viewArchive.notes}</div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Припрема проповеди</h2>
          <p className="text-gray-500 text-sm mt-0.5">Анализа јеванђеља и план проповеди</p>
        </div>
        <button onClick={() => setArchiveTab(true)}
          className="flex items-center gap-1.5 text-sm text-gray-500 border border-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors">
          <Archive size={13} />
          Архива
        </button>
      </div>

      {/* Sunday selector */}
      <div className="flex gap-1.5 flex-wrap">
        {SERMON_SUNDAYS.map(s => (
          <button
            key={s.id}
            onClick={() => setSelectedId(s.id)}
            className={`text-xs px-3 py-1.5 rounded-lg font-medium border transition-colors ${
              selectedId === s.id
                ? 'bg-[#534AB7] text-white border-[#534AB7]'
                : 'bg-white text-gray-600 border-gray-200 hover:border-[#534AB7]/40'
            }`}
          >
            {s.датум}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* LEFT PANEL */}
        <div className="space-y-3">
          {/* Sunday info */}
          <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-3">
            <div>
              <div className="font-semibold text-gray-800">{sunday?.недеља}</div>
              <div className="text-gray-500 text-xs mt-0.5">{sunday?.датум}</div>
            </div>
            <div className="text-xs text-gray-500 bg-amber-50 rounded-lg px-3 py-2">
              <span className="font-medium text-amber-700">Слава дана:</span> {sunday?.слава_дана}
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs text-gray-400 mb-0.5">Јеванђеље</div>
                <div className="text-gray-700 font-medium">{sunday?.јеванђеље_ref}</div>
                <div className="text-gray-500 text-xs">{sunday?.јеванђеље_наслов}</div>
              </div>
              <div>
                <div className="text-xs text-gray-400 mb-0.5">Апостол</div>
                <div className="text-gray-700 font-medium">{sunday?.апостол_ref}</div>
              </div>
            </div>
          </div>

          {/* Gospel text */}
          <CollapseSection title="Текст Јеванђеља" defaultOpen={true}>
            <p className="text-sm text-gray-700 leading-relaxed italic">
              {sunday?.текст_јеванђеља}
            </p>
            <div className="mt-2 text-xs text-gray-400 font-medium">{sunday?.јеванђеље_ref} (Свети Архиепископски превод)</div>
          </CollapseSection>

          {/* Analysis */}
          <CollapseSection
            title="Историјско-критичка анализа"
            action={
              <button
                onClick={e => { e.stopPropagation(); copyAnalysis(); }}
                className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 px-2 py-1 rounded border border-gray-200 mr-1"
              >
                {copiedAnalysis ? <Check size={11} className="text-green-500" /> : <Copy size={11} />}
                Копирај
              </button>
            }
          >
            <p className="text-sm text-gray-700 leading-relaxed">{sunday?.анализа}</p>
          </CollapseSection>

          {/* Patristic quotes */}
          <CollapseSection title="Отачка тумачења" defaultOpen={true}>
            <div className="space-y-3">
              {sunday?.цитати.map((q, i) => (
                <QuoteCard
                  key={i}
                  quote={q}
                  idx={i}
                  checked={checkedQuotes.includes(i)}
                  onToggle={() => toggleQuote(i)}
                />
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-3">Означите цитате да би се додали у ваше белешке.</p>
          </CollapseSection>
        </div>

        {/* RIGHT PANEL */}
        <div className="space-y-3">
          <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-3">
            <h3 className="font-semibold text-gray-700 text-sm">Личне белешке свештеника</h3>
            <textarea
              rows={10}
              value={notes}
              onChange={e => saveNotes(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#534AB7]/30 focus:border-[#534AB7]"
              placeholder="Запишите своје мисли, идеје и запажања у вези са овим јеванђељем. Означите цитате лево да их аутоматски додате овде…"
            />
            <button
              onClick={generateOutline}
              disabled={generating}
              className="flex items-center gap-2 bg-[#534AB7] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#433B92] disabled:opacity-60 transition-colors w-full justify-center"
            >
              {generating ? (
                <>
                  <Loader size={14} className="animate-spin" />
                  Генерисање плана…
                </>
              ) : (
                'Генериши план проповеди'
              )}
            </button>
          </div>

          {/* Generated outline */}
          {outline && (
            <div className="bg-white border border-[#534AB7]/20 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <BookMarked size={15} className="text-[#534AB7]" />
                <h3 className="font-semibold text-gray-700 text-sm">План проповеди</h3>
              </div>
              <SermonOutline sunday={outline.sunday} notes={outline.notes} />
              <div className="flex gap-2 pt-2 border-t border-gray-100 flex-wrap">
                <button
                  onClick={saveToArchive}
                  className="flex items-center gap-1.5 bg-[#534AB7] text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-[#433B92] transition-colors"
                >
                  <Archive size={12} />
                  {savedMsg || 'Сачувај у архиви'}
                </button>
                <button
                  onClick={sendToLetter}
                  className="flex items-center gap-1.5 border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-gray-50 transition-colors"
                >
                  <Send size={12} />
                  Пошаљи у Посланицу
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
