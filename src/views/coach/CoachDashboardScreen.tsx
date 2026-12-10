import React, { useState } from 'react';
import { AppHeader } from '../../components/AppHeader';
import { SafeImg } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import { IMAGES } from '../../data/hyroxData';
import type { CoachScreenId } from '../../types/hyrox';

export const CoachDashboardScreen: React.FC = () => {
  const { roster, assignments, addExtraAssignment, navigate, showToast } = useHyrox();

  const [selectedStudent, setSelectedStudent] = useState('Ahmet Taner');
  const [drillText, setDrillText] = useState('Ders Dışı: 4×25m Sled Pull + 20 dk Zone 2');
  const [assignFeedback, setAssignFeedback] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedRowId, setCopiedRowId] = useState<string | null>(null);
  const [copiedGlobalShare, setCopiedGlobalShare] = useState(false);

  const filteredRoster = roster.filter((a) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      a.name.toLowerCase().includes(q) ||
      a.div.toLowerCase().includes(q) ||
      a.plan.toLowerCase().includes(q) ||
      a.weak.toLowerCase().includes(q)
    );
  });

  const handleCopyGlobalShare = () => {
    const url = `${window.location.origin}/?workspace=mobile`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedGlobalShare(true);
    showToast('Tek seferlik öğrenci davet linki kopyalandı ✓');
    window.setTimeout(() => setCopiedGlobalShare(false), 2500);
  };

  const handleAssignDrill = () => {
    const cleanDrill = drillText.trim() || 'Ders Dışı: 4×25m Sled Pull + 20 dk Zone 2';
    addExtraAssignment(selectedStudent, cleanDrill);
    setAssignFeedback(
      `${selectedStudent} için "${cleanDrill}" atandı. Öğrenci tek link üzerinden takvimine ve Mobil Companion'a girip ağırlık/süre ve RPE kaydı girebilir.`
    );
  };

  const handleCopyRowLink = (id: string, url: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedRowId(id);
    window.setTimeout(() => {
      setCopiedRowId((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  const coachTools: { label: string; target: CoachScreenId; primary?: boolean }[] = [
    { label: 'Ders & TV Posteri Tasarla', target: 'workout-designer', primary: true },
    { label: 'Canlı Salon TV', target: 'live-tv' },
    { label: 'Arama, QR & Davet', target: 'coach-athlete-matching' },
    { label: 'Yoklama, Telafi & Sessiz Saat', target: 'attendance-makeup' },
    { label: 'Sınıf Kur & WhatsApp', target: 'group-management' },
    { label: 'Şablon Kütüphanesi', target: 'template-library' },
    { label: 'Video İnceleme', target: 'video-feedback' },
    { label: 'Admin Merkezi', target: 'admin-management' },
  ];

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `HYROX Ders Dışı Ödevin Hazır (${selectedStudent}): ${drillText} — ${window.location.origin}/?workspace=mobile`
  )}`;

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader
        rightActions={
          <button
            type="button"
            onClick={handleCopyGlobalShare}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm hover:bg-light-secondary-container transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              link
            </span>
            <span>
              {copiedGlobalShare
                ? 'Öğrenci Linki Kopyalandı ✓'
                : 'Tek Seferlik Öğrenci Linkini Kopyala'}
            </span>
          </button>
        }
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
        {/* KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md items-stretch">
          <article className="h-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col justify-between">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                Aktif Sporcu
              </span>
              <span className="font-mono text-mono-lg text-light-on-surface tabular-nums">
                14 Sporcu
              </span>
            </div>
            <div className="flex items-center gap-gutter-xs">
              <SafeImg
                src={IMAGES.athleteAhmet}
                alt="Ahmet Taner"
                className="w-10 h-10 rounded-full object-cover border border-light-outline-variant"
              />
              <SafeImg
                src={IMAGES.athleteZeynep}
                alt="Zeynep Kaya"
                className="w-10 h-10 rounded-full object-cover border border-light-outline-variant"
              />
            </div>
          </article>

          <article className="h-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md flex flex-col justify-between">
            <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
              Ortalama Uyum
            </span>
            <span className="font-mono text-mono-lg text-wayfinding-green tabular-nums">88%</span>
          </article>

          <article className="h-full rounded-md border border-light-outline-variant bg-signal-yellow p-gutter-md flex flex-col justify-between">
            <span className="font-label text-label-sm text-on-signal-yellow uppercase">
              Yaklaşan Yarış
            </span>
            <span className="font-mono text-mono-lg text-on-signal-yellow tabular-nums">
              HYROX Amsterdam • 6H
            </span>
          </article>
        </div>

        {/* Extra-Session (Ders Dışı) Assignment Card */}
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant">
            <div className="flex items-center gap-gutter-sm">
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                DERS DIŞI ÖDEV
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Öğrenciye Ekstra Egzersiz Ata (Tek Linkle Senkronize)
              </h2>
            </div>
            <span className="font-body text-body-sm text-light-on-surface-variant">
              Öğrenci hem Web hem Mobil Companion üzerinden kendi sonucunu kaydedebilir.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-gutter-md items-end">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                Sporcu
              </span>
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-sm font-body text-body-sm focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
              >
                <option value="Ahmet Taner">Ahmet Taner</option>
                <option value="Zeynep Kaya">Zeynep Kaya</option>
                <option value="Mert Demir">Mert Demir</option>
              </select>
            </label>

            <label className="flex flex-col gap-gutter-xs sm:col-span-2">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                Ders Dışı Egzersiz &amp; Hedef
              </span>
              <input
                type="text"
                value={drillText}
                onChange={(e) => setDrillText(e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-sm py-gutter-sm font-body text-body-sm focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
              />
            </label>

            <div className="flex gap-gutter-xs">
              <button
                type="button"
                onClick={handleAssignDrill}
                className="flex-1 px-gutter-md py-gutter-sm rounded bg-light-inverse-surface text-signal-yellow font-label text-label-lg hover:opacity-90 cursor-pointer whitespace-nowrap"
              >
                Ödevi Gönder
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-gutter-md py-gutter-sm rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-lg hover:opacity-90 whitespace-nowrap"
              >
                WhatsApp
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              ANTRENÖR ARAÇLARI:
            </span>
            {coachTools.map((tool) => (
              <button
                key={tool.target}
                type="button"
                onClick={() => navigate(tool.target)}
                className={
                  tool.primary
                    ? 'px-gutter-sm py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm hover:bg-light-secondary-container cursor-pointer whitespace-nowrap'
                    : 'px-gutter-sm py-gutter-xs rounded bg-light-surface-container text-light-on-surface font-label text-label-sm hover:bg-signal-yellow cursor-pointer whitespace-nowrap'
                }
              >
                {tool.label}
              </button>
            ))}
          </div>

          {assignFeedback && (
            <div className="p-gutter-sm rounded bg-light-secondary-container font-body text-body-sm text-light-on-secondary-container">
              {assignFeedback}
            </div>
          )}

          {assignments.length > 0 && (
            <div className="pt-gutter-xs flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                Son Atanan Ders Dışı Ödevler ({assignments.length})
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-xs">
                {assignments.slice(0, 4).map((asg) => (
                  <div
                    key={asg.id}
                    className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-gutter-sm text-body-sm"
                  >
                    <span className="truncate">
                      <strong className="font-title">{asg.student}:</strong> {asg.drill}
                    </span>
                    <span className="font-mono text-mono-sm text-wayfinding-green shrink-0">
                      {asg.createdAt}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Roster Table */}
        <section className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden">
          <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Sporcu Listesi &amp; Program Durumu
            </h2>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Sporcu veya kategori ara..."
              className="w-full sm:w-64 rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-body text-body-sm focus:border-light-primary focus:ring-2 focus:ring-signal-yellow focus:outline-none"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-light-inverse-surface text-light-inverse-on-surface">
                <tr>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    Sporcu
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    Kategori
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    Aktif Plan
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    Faz
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    Uyum %
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    Zayıf İstasyon
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm uppercase">
                    Paylaşım
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant font-body text-body-sm">
                {filteredRoster.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-gutter-md py-gutter-lg text-center text-light-on-surface-variant"
                    >
                      Aramanızla eşleşen sporcu bulunamadı.
                    </td>
                  </tr>
                ) : (
                  filteredRoster.map((a) => (
                    <tr key={a.id} className="hover:bg-light-surface-container-low">
                      <td className="px-gutter-md py-gutter-sm font-title text-title-md text-light-on-surface">
                        {a.name}
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm">
                        {a.div}
                      </td>
                      <td className="px-gutter-md py-gutter-sm">{a.plan}</td>
                      <td className="px-gutter-md py-gutter-sm">
                        <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                          {a.phase}
                        </span>
                      </td>
                      <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-wayfinding-green font-bold tabular-nums">
                        {a.comp}
                      </td>
                      <td className="px-gutter-md py-gutter-sm text-light-error">{a.weak}</td>
                      <td className="px-gutter-md py-gutter-sm">
                        <button
                          type="button"
                          onClick={() => handleCopyRowLink(a.id, a.shareUrl)}
                          className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm hover:bg-signal-yellow hover:text-on-signal-yellow cursor-pointer whitespace-nowrap"
                        >
                          {copiedRowId === a.id ? 'Kopyalandı ✓' : 'Link Kopyala'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
};
