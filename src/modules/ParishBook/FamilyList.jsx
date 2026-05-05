import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Users } from 'lucide-react';
import { getItem } from '../../utils/storage';
import { formatDateShortSr } from '../../utils/dateUtils';
import { isSlavaSoon } from '../../data/slavaDates';

export default function FamilyList() {
  const [search, setSearch] = useState('');
  const families = getItem('parish_families', []);

  const filtered = families.filter(f => {
    const q = search.toLowerCase();
    if (!q) return true;
    const name = `${f.муж?.презиме || ''} ${f.муж?.име || ''} ${f.жена?.презиме || ''} ${f.жена?.ime || ''}`.toLowerCase();
    const slava = (f.слава || '').toLowerCase();
    const city = (f.адреса?.град || '').toLowerCase();
    return name.includes(q) || slava.includes(q) || city.includes(q);
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Парохијска књига</h2>
          <p className="text-gray-500 text-sm mt-0.5">{families.length} породица у бази</p>
        </div>
        <Link
          to="/knjiga/nova"
          className="flex items-center gap-1.5 bg-[#534AB7] text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-[#433B92] transition-colors"
        >
          <Plus size={15} />
          Нова породица
        </Link>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Претражи по имену, слави или граду…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#534AB7]/30 focus:border-[#534AB7] bg-white"
        />
      </div>

      {/* Table — desktop */}
      <div className="hidden md:block bg-white border border-gray-100 rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-4 py-3 text-gray-500 font-medium">Породица</th>
              <th className="text-left px-4 py-3 text-gray-500 font-medium">Слава</th>
              <th className="text-left px-4 py-3 text-gray-500 font-medium">Адреса</th>
              <th className="text-left px-4 py-3 text-gray-500 font-medium">Унето</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-gray-400">
                  Нема резултата за вашу претрагу.
                </td>
              </tr>
            )}
            {filtered.map(f => (
              <tr
                key={f.id}
                className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors"
              >
                <td className="px-4 py-3">
                  <Link to={`/knjiga/${f.id}`} className="font-medium text-gray-800 hover:text-[#534AB7]">
                    {f.муж?.презиме || f.жена?.презиме}
                    {f.муж?.презиме && f.жена?.презиме && f.муж.презиме !== f.жена.презиме
                      ? ` — ${f.жена.презиме}` : ''}
                  </Link>
                  <div className="text-gray-400 text-xs mt-0.5">
                    {[f.муж?.ime, f.муж?.презиме, f.жена?.ime, f.жена?.презиме]
                      .filter(Boolean).slice(0, 4).join(' ')}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-700">{f.слава || '—'}</span>
                    {f.слава && isSlavaSoon(f.слава) && (
                      <span className="bg-amber-100 text-amber-700 text-xs px-1.5 py-0.5 rounded-full font-medium">
                        Слава ускоро
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {f.адреса
                    ? `${f.адреса.улица} ${f.адреса.број}, ${f.адреса.град}`
                    : '—'}
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs">
                  {f.датум_уноса ? formatDateShortSr(f.датум_уноса) : '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards — mobile */}
      <div className="md:hidden space-y-2">
        {filtered.length === 0 && (
          <div className="text-center py-10 text-gray-400">Нема резултата.</div>
        )}
        {filtered.map(f => (
          <Link
            key={f.id}
            to={`/knjiga/${f.id}`}
            className="block bg-white border border-gray-100 rounded-xl p-4 hover:border-[#534AB7]/30 transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-semibold text-gray-800 text-sm">
                  {f.муж?.презиме || f.жена?.презиме}
                </div>
                <div className="text-gray-500 text-xs mt-0.5">
                  {f.адреса ? `${f.адреса.улица} ${f.адреса.број}, ${f.адреса.град}` : ''}
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-xs text-gray-600">{f.слава}</div>
                {f.слава && isSlavaSoon(f.слава) && (
                  <span className="bg-amber-100 text-amber-700 text-xs px-1.5 py-0.5 rounded-full font-medium mt-0.5 inline-block">
                    ускоро
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filtered.length > 0 && (
        <p className="text-gray-400 text-xs text-right">
          Приказано {filtered.length} од {families.length}
        </p>
      )}
    </div>
  );
}
