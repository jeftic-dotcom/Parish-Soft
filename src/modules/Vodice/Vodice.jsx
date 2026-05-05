import { useState, useEffect } from 'react';
import { Droplets, Calendar, Users, CheckSquare, Send } from 'lucide-react';
import { getItem, setItem } from '../../utils/storage';
import { formatDateSr, formatDateSlotSr } from '../../utils/dateUtils';
import { isSlavaSoon } from '../../data/slavaDates';

const inputCls = "px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#534AB7]/30 focus:border-[#534AB7] bg-white";

// Generate 1-hour slots from a time window string "HH:MM-HH:MM"
function generateSlots(dateStr, windows) {
  const slots = [];
  for (const w of windows) {
    const [startStr, endStr] = w.split('-');
    if (!startStr || !endStr) continue;
    const [sh, sm] = startStr.split(':').map(Number);
    const [eh, em] = endStr.split(':').map(Number);
    let cur = sh * 60 + (sm || 0);
    const end = eh * 60 + (em || 0);
    while (cur + 60 <= end) {
      const startH = String(Math.floor(cur / 60)).padStart(2, '0');
      const startM = String(cur % 60).padStart(2, '0');
      const endH = String(Math.floor((cur + 60) / 60)).padStart(2, '0');
      const endM = String((cur + 60) % 60).padStart(2, '0');
      slots.push({ date: dateStr, time: `${startH}:${startM}–${endH}:${endM}` });
      cur += 60;
    }
  }
  return slots;
}

function getDatesInRange(start, end) {
  const dates = [];
  const cur = new Date(start);
  const last = new Date(end);
  while (cur <= last) {
    dates.push(cur.toISOString().split('T')[0]);
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

function Toast({ msg, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3000);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-sm px-4 py-2 rounded-full shadow-lg z-50 animate-pulse">
      {msg}
    </div>
  );
}

export default function Vodice() {
  const [tab, setTab] = useState('dostupnost'); // dostupnost | termini | raspored
  const [avail, setAvail] = useState(() => getItem('vodice_availability', {
    startDate: '', endDate: '', maxPerDay: 5, windows: {},
  }));
  const [schedule, setSchedule] = useState(() => getItem('vodice_schedule', null));
  const [selections, setSelections] = useState(() => getItem('vodice_selections', {}));
  const [inviteFamily, setInviteFamily] = useState(null);
  const [chosenSlot, setChosenSlot] = useState('');
  const [toast, setToast] = useState('');

  const families = getItem('parish_families', []);

  const saveAvail = (next) => { setAvail(next); setItem('vodice_availability', next); };

  // Build all available slots from availability
  const allSlots = (() => {
    if (!avail.startDate || !avail.endDate) return [];
    const dates = getDatesInRange(avail.startDate, avail.endDate);
    return dates.flatMap(d => generateSlots(d, avail.windows[d] || []));
  })();

  // All slot strings for modal
  const availableSlots = allSlots.filter(s => {
    const taken = Object.values(selections).filter(sel => sel.slot === `${s.date}|${s.time}`).length;
    return taken < 1;
  });

  const openInvite = (family) => {
    setInviteFamily(family);
    setChosenSlot(selections[family.id]?.slot || '');
  };

  const confirmSlot = () => {
    if (!chosenSlot || !inviteFamily) return;
    const next = { ...selections, [inviteFamily.id]: { slot: chosenSlot } };
    setSelections(next);
    setItem('vodice_selections', next);
    const phone = inviteFamily.муж?.телефон || inviteFamily.жена?.телефон || 'непознат';
    setToast(`Потврда послата на ${phone}`);
    setInviteFamily(null);
  };

  const generateSchedule = () => {
    // Group families by chosen date
    const byDate = {};
    for (const [fid, sel] of Object.entries(selections)) {
      const [date, time] = sel.slot.split('|');
      if (!byDate[date]) byDate[date] = [];
      const fam = families.find(f => f.id === fid);
      if (fam) byDate[date].push({ family: fam, time, date });
    }
    const days = Object.keys(byDate).sort().map(date => {
      let visits = byDate[date];
      // Sort: slava-soon families first, then by street (geographic proxy), then by time
      visits.sort((a, b) => {
        const aSlava = isSlavaSoon(a.family.слава, 14) ? 0 : 1;
        const bSlava = isSlavaSoon(b.family.слава, 14) ? 0 : 1;
        if (aSlava !== bSlava) return aSlava - bSlava;
        const aStreet = a.family.адреса?.улица || '';
        const bStreet = b.family.адреса?.улица || '';
        if (aStreet !== bStreet) return aStreet.localeCompare(bStreet);
        return a.time.localeCompare(b.time);
      });
      // Respect max-per-day
      visits = visits.slice(0, avail.maxPerDay || 5);
      return {
        date,
        visits: visits.map(v => ({
          familyId: v.family.id,
          familySurname: v.family.муж?.презиме || v.family.жена?.презиме || '',
          address: v.family.адреса ? `${v.family.адреса.улица} ${v.family.адреса.број}, ${v.family.адреса.град}` : '',
          time: v.time,
          slava: v.family.слава || '',
          slavaSoon: isSlavaSoon(v.family.слава, 14),
          visited: false,
        })),
      };
    });
    const gen = { days, generatedAt: new Date().toISOString() };
    setSchedule(gen);
    setItem('vodice_schedule', gen);
    setTab('raspored');
  };

  const toggleVisited = (dayIdx, visitIdx) => {
    const next = { ...schedule };
    next.days = next.days.map((d, di) =>
      di === dayIdx
        ? { ...d, visits: d.visits.map((v, vi) => vi === visitIdx ? { ...v, visited: !v.visited } : v) }
        : d
    );
    setSchedule(next);
    setItem('vodice_schedule', next);
  };

  const totalVisits = schedule?.days?.flatMap(d => d.visits).length || 0;
  const visitedCount = schedule?.days?.flatMap(d => d.visits).filter(v => v.visited).length || 0;

  const TABS = [
    { key: 'dostupnost', label: 'Доступност' },
    { key: 'termini', label: 'Термини' },
    { key: 'raspored', label: 'Распоред' },
  ];

  return (
    <div className="space-y-4">
      {toast && <Toast msg={toast} onDone={() => setToast('')} />}

      <div>
        <h2 className="text-xl font-semibold text-gray-800">Планер водица</h2>
        <p className="text-gray-500 text-sm mt-0.5">Управљање посетама за освећење домова</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
              tab === t.key ? 'bg-white text-[#534AB7] shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* STAGE 1 — Availability */}
      {tab === 'dostupnost' && (
        <div className="space-y-4 max-w-xl">
          <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4">
            <h3 className="font-semibold text-gray-700 text-sm">Период водица</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Почетак</label>
                <input type="date" className={`${inputCls} w-full`} value={avail.startDate}
                  onChange={e => saveAvail({ ...avail, startDate: e.target.value })} />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Крај</label>
                <input type="date" className={`${inputCls} w-full`} value={avail.endDate}
                  onChange={e => saveAvail({ ...avail, endDate: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Максималан број посета дневно</label>
              <input type="number" min={1} max={20} className={`${inputCls} w-32`}
                value={avail.maxPerDay}
                onChange={e => saveAvail({ ...avail, maxPerDay: parseInt(e.target.value) || 5 })} />
            </div>
          </div>

          {/* Time windows per day */}
          {avail.startDate && avail.endDate && (
            <div className="bg-white border border-gray-100 rounded-xl p-5 space-y-4">
              <h3 className="font-semibold text-gray-700 text-sm">Временски прозори по данима</h3>
              <p className="text-gray-400 text-xs">Формат: ЧЧ:ММ-ЧЧ:ММ, нпр. 09:00-12:00</p>
              {getDatesInRange(avail.startDate, avail.endDate).map(date => {
                const windows = avail.windows[date] || [''];
                return (
                  <div key={date} className="space-y-1.5">
                    <div className="text-xs font-medium text-gray-600">{formatDateSr(date)}</div>
                    {windows.map((w, wi) => (
                      <div key={wi} className="flex gap-2 items-center">
                        <input
                          className={`${inputCls} w-40`}
                          value={w}
                          placeholder="09:00-12:00"
                          onChange={e => {
                            const newW = [...windows];
                            newW[wi] = e.target.value;
                            saveAvail({ ...avail, windows: { ...avail.windows, [date]: newW } });
                          }}
                        />
                        <button
                          className="text-gray-300 hover:text-red-400 text-xs"
                          onClick={() => {
                            const newW = windows.filter((_, i) => i !== wi);
                            saveAvail({ ...avail, windows: { ...avail.windows, [date]: newW.length ? newW : [''] } });
                          }}
                        >✕</button>
                      </div>
                    ))}
                    <button
                      className="text-xs text-[#534AB7] hover:text-[#433B92] font-medium"
                      onClick={() => {
                        const newW = [...windows, ''];
                        saveAvail({ ...avail, windows: { ...avail.windows, [date]: newW } });
                      }}
                    >
                      + Додај прозор
                    </button>
                  </div>
                );
              })}
            </div>
          )}
          <p className="text-gray-400 text-xs">
            Укупно доступних термина: <strong>{allSlots.length}</strong>
          </p>
        </div>
      )}

      {/* STAGE 2 — Parishioner slot selection */}
      {tab === 'termini' && (
        <div className="space-y-3">
          <p className="text-gray-500 text-sm">Изаберите породицу и пошаљите позивницу за одабир термина.</p>
          {families.length === 0 && (
            <div className="text-gray-400 text-sm py-8 text-center">Нема породица у бази.</div>
          )}
          <div className="bg-white border border-gray-100 rounded-xl divide-y divide-gray-50">
            {families.map(f => {
              const sel = selections[f.id];
              const slotLabel = sel ? sel.slot.replace('|', ' · ') : null;
              return (
                <div key={f.id} className="flex items-center justify-between px-4 py-3 gap-3">
                  <div>
                    <div className="text-sm font-medium text-gray-800">
                      {f.муж?.презиме || f.жена?.презиме}
                    </div>
                    <div className="text-xs text-gray-400">
                      {f.адреса ? `${f.адреса.улица} ${f.адреса.број}, ${f.адреса.град}` : ''}
                    </div>
                    {slotLabel && (
                      <div className="text-xs text-[#534AB7] mt-0.5 font-medium">{slotLabel}</div>
                    )}
                  </div>
                  <button
                    onClick={() => openInvite(f)}
                    className="flex-shrink-0 flex items-center gap-1.5 text-xs font-medium text-[#534AB7] border border-[#534AB7]/30 px-3 py-1.5 rounded-lg hover:bg-[#534AB7]/5 transition-colors"
                  >
                    <Send size={12} />
                    {sel ? 'Промени термин' : 'Пошаљи позивницу'}
                  </button>
                </div>
              );
            })}
          </div>

          {Object.keys(selections).length > 0 && (
            <button
              onClick={generateSchedule}
              className="bg-[#534AB7] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#433B92] transition-colors"
            >
              Генериши распоред
            </button>
          )}
        </div>
      )}

      {/* STAGE 3 — Schedule */}
      {tab === 'raspored' && (
        <div className="space-y-4">
          {!schedule ? (
            <div className="text-center py-12 text-gray-400">
              <p>Распоред још није генерисан.</p>
              <p className="text-sm mt-1">Прво подесите термине у картици „Термини".</p>
            </div>
          ) : (
            <>
              {/* Summary */}
              <div className="bg-white border border-gray-100 rounded-xl p-4 flex items-center gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-[#534AB7]">{visitedCount}</div>
                  <div className="text-xs text-gray-500 mt-0.5">посећено</div>
                </div>
                <div className="text-gray-300 text-xl">/</div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-700">{totalVisits}</div>
                  <div className="text-xs text-gray-500 mt-0.5">укупно</div>
                </div>
                <div className="flex-1">
                  <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#534AB7] rounded-full transition-all"
                      style={{ width: `${totalVisits ? (visitedCount / totalVisits) * 100 : 0}%` }}
                    />
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    Преостало: {totalVisits - visitedCount}
                  </div>
                </div>
              </div>

              {/* Day cards */}
              {schedule.days.map((day, di) => (
                <div key={day.date} className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-gray-50 bg-gray-50 flex items-center justify-between">
                    <div className="font-semibold text-gray-700 text-sm">{formatDateSr(day.date)}</div>
                    <span className="text-xs text-gray-400">{day.visits.length} посета</span>
                  </div>
                  <div className="divide-y divide-gray-50">
                    {day.visits.map((v, vi) => (
                      <div key={vi} className={`flex items-center gap-3 px-4 py-3 ${v.visited ? 'opacity-50' : ''}`}>
                        <input
                          type="checkbox"
                          checked={v.visited}
                          onChange={() => toggleVisited(di, vi)}
                          className="w-4 h-4 accent-[#534AB7] flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`text-sm font-medium ${v.visited ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                              {v.familySurname}
                            </span>
                            {v.slavaSoon && (
                              <span className="bg-amber-100 text-amber-700 text-xs px-1.5 py-0.5 rounded-full font-medium">
                                Слава
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-400 truncate mt-0.5">{v.address}</div>
                        </div>
                        <div className="text-xs text-gray-500 flex-shrink-0 font-medium">{v.time}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {/* Modal — slot selection */}
      {inviteFamily && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h3 className="font-semibold text-gray-800 mb-1">
              Одабери термин — {inviteFamily.муж?.презиме || inviteFamily.жена?.презиме}
            </h3>
            <p className="text-gray-500 text-sm mb-4">Парохијанин бира жељени термин за водице</p>
            {availableSlots.length === 0 && !selections[inviteFamily.id] ? (
              <p className="text-gray-400 text-sm py-4 text-center">Нема доступних термина. Подесите доступност.</p>
            ) : (
              <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                {availableSlots.map((s, i) => {
                  const val = `${s.date}|${s.time}`;
                  return (
                    <label key={i} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg border cursor-pointer transition-colors ${
                      chosenSlot === val ? 'border-[#534AB7] bg-[#534AB7]/5' : 'border-gray-100 hover:border-gray-200'
                    }`}>
                      <input type="radio" name="slot" value={val} checked={chosenSlot === val}
                        onChange={() => setChosenSlot(val)} className="accent-[#534AB7]" />
                      <span className="text-sm text-gray-700">
                        {formatDateSlotSr(s.date)} · {s.time}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
            <div className="flex gap-2 mt-4">
              <button
                onClick={confirmSlot}
                disabled={!chosenSlot}
                className="flex-1 bg-[#534AB7] text-white py-2 rounded-lg text-sm font-medium hover:bg-[#433B92] disabled:opacity-40 transition-colors"
              >
                Потврди
              </button>
              <button
                onClick={() => setInviteFamily(null)}
                className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Откажи
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
