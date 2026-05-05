import { Link } from 'react-router-dom';
import { BookOpen, Droplets, Mail, BookMarked, Bell } from 'lucide-react';
import { getGreeting, todaySr } from '../utils/dateUtils';
import { getItem } from '../utils/storage';
import { isSlavaSoon, getSlavaDaysUntil } from '../data/slavaDates';
import { SERMON_SUNDAYS } from '../data/sermonData';

const MODULES = [
  {
    to: '/knjiga',
    icon: BookOpen,
    naziv: 'Парохијска књига',
    opis: 'База парохијана, породице и бележке',
    color: 'bg-violet-50 text-[#534AB7]',
  },
  {
    to: '/vodice',
    icon: Droplets,
    naziv: 'Планер водица',
    opis: 'Распоред освећења домова за Богојављење',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    to: '/poslanica',
    icon: Mail,
    naziv: 'Парохијска посланица',
    opis: 'Sastavljanje и архива пасторских писама',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    to: '/propoved',
    icon: BookMarked,
    naziv: 'Припрема проповеди',
    opis: 'Јеванђеља, анализе и план проповеди',
    color: 'bg-amber-50 text-amber-600',
  },
];

export default function Dashboard() {
  const greeting = getGreeting();
  const today = todaySr();
  const todayIso = new Date().toISOString().split('T')[0];
  const todaySunday = SERMON_SUNDAYS.find(s => s.датум_iso === todayIso);

  const families = getItem('parish_families', []);
  const upcoming = families.filter(f => f.слава && isSlavaSoon(f.слава, 30));

  const schedule = getItem('vodice_schedule', null);
  const scheduleStats = (() => {
    if (!schedule || !schedule.days) return null;
    const all = schedule.days.flatMap(d => d.visits);
    const visited = all.filter(v => v.visited).length;
    return { total: all.length, visited };
  })();

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-semibold text-gray-800">{greeting}</h1>
        <p className="text-gray-500 text-sm mt-0.5">{today}</p>
        {todaySunday && (
          <p className="text-[#534AB7] text-sm mt-1 font-medium">
            ✦ {todaySunday.недеља} — {todaySunday.јеванђеље_наслов}
          </p>
        )}
      </div>

      {/* Module cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {MODULES.map(({ to, icon: Icon, naziv, opis, color }) => (
          <Link
            key={to}
            to={to}
            className="bg-white border border-gray-100 rounded-xl p-5 flex items-start gap-4 hover:border-[#534AB7]/30 hover:shadow-sm transition-all group"
          >
            <span className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${color}`}>
              <Icon size={20} />
            </span>
            <div>
              <div className="font-semibold text-gray-800 text-sm group-hover:text-[#534AB7] transition-colors">
                {naziv}
              </div>
              <div className="text-gray-500 text-xs mt-0.5">{opis}</div>
            </div>
          </Link>
        ))}
      </div>

      {/* Widgets row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Upcoming slavas */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Bell size={15} className="text-amber-500" />
            <span className="font-semibold text-gray-700 text-sm">Предстојеће славе</span>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-gray-400 text-sm">Нема слава у наредних 30 дана.</p>
          ) : (
            <ul className="space-y-2">
              {upcoming.map(f => {
                const days = getSlavaDaysUntil(f.слава);
                return (
                  <li key={f.id} className="flex items-center justify-between">
                    <div>
                      <span className="text-sm text-gray-700 font-medium">
                        {f.муж?.презиме || f.жена?.презиме}
                      </span>
                      <span className="text-gray-400 text-xs ml-1.5">{f.слава}</span>
                    </div>
                    <span className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-medium">
                      {days === 0 ? 'данас' : `за ${days} д.`}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Vodice progress */}
        <div className="bg-white border border-gray-100 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <Droplets size={15} className="text-blue-500" />
            <span className="font-semibold text-gray-700 text-sm">Водице</span>
          </div>
          {!scheduleStats ? (
            <p className="text-gray-400 text-sm">Распоред водица још није генерисан.</p>
          ) : (
            <>
              <p className="text-sm text-gray-700">
                <span className="font-semibold text-[#534AB7]">{scheduleStats.visited}</span>
                <span className="text-gray-400"> од </span>
                <span className="font-semibold">{scheduleStats.total}</span>
                <span className="text-gray-500"> домаћинстава посећено</span>
              </p>
              <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#534AB7] rounded-full transition-all"
                  style={{ width: `${scheduleStats.total ? (scheduleStats.visited / scheduleStats.total) * 100 : 0}%` }}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
