import React, { useState } from 'react';
import { AppHeader } from '../../components/AppHeader';
import { SafeImg } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import { IMAGES } from '../../data/hyroxData';

export const GroupManagementScreen: React.FC = () => {
  const { groups, addGroup, navigate, showToast } = useHyrox();

  const [cwStep, setCwStep] = useState<1 | 2 | 3>(1);
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState('OPEN GRUBU');
  const [newFocus, setNewFocus] = useState('Engine & Koşu');
  const [newBpm, setNewBpm] = useState('140–152 BPM (Eşik / Tempo)');
  const [createdMsg, setCreatedMsg] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const cleanName = newName.trim() || 'Yeni HYROX Sınıfı';
  const slug =
    cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'yeni-sinif';
  const previewLink = `hyrox.app/join/${slug}`;

  const handleCreateClass = () => {
    const badgeTone =
      newCat.includes('PRO') ? 'green' : newCat.includes('DOUBLES') ? 'teal' : 'yellow';
    addGroup({
      badgeText: `${newCat} • YENİ`,
      badgeTone,
      memberCountText: 'Çoklu Üyelik (N:N)',
      name: cleanName,
      focus: newFocus,
      bpm: newBpm,
      slug: previewLink,
      waText: `${cleanName} kalıcı linkin: https://${previewLink}`,
    });
    setNewName('');
    setCreatedMsg(true);
    setCwStep(1);
    showToast(`"${cleanName}" sınıfı oluşturuldu ✓`);
  };

  const handleCopyWa = (id: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 2000);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader
        rightActions={
          <button
            type="button"
            onClick={() => navigate('coach-dashboard')}
            className="px-gutter-md py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg cursor-pointer whitespace-nowrap"
          >
            Antrenör Paneline Dön
          </button>
        }
      />

      <main className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
        {/* Hero Banner */}
        <div className="relative rounded-md overflow-hidden border border-light-outline-variant">
          <SafeImg
            src={IMAGES.heroGym}
            alt="HYROX Kulüp Antrenman Alanı"
            className="w-full h-36 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-dark-background/85 via-dark-background/40 to-transparent flex items-center px-gutter-lg">
            <div>
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                ÇOKLU SINIF &amp; N:N ÜYELİK
              </span>
              <p className="font-headline text-headline-md text-dark-on-surface mt-gutter-xs">
                Antrenörler Yeni Sınıf Kurabilir • Sporcular Birden Fazla Sınıfta Olabilir
              </p>
            </div>
          </div>
        </div>

        {/* 3-Step Create New Class Wizard */}
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
            <div>
              <span className="px-gutter-sm py-gutter-xs rounded-sm bg-signal-yellow text-on-signal-yellow font-label text-label-sm">
                YENİ SINIF KURMA SİHİRBAZI
              </span>
              <h2 className="font-headline text-title-md text-light-on-surface mt-gutter-xs">
                3 Adımda Sınıf &amp; Kalıcı Davet Linki Oluştur
              </h2>
            </div>
            <div className="flex items-center gap-gutter-xs" aria-label="Sınıf Kurma Adımları">
              {(
                [
                  { num: 1, label: '1. Ad & Kategori' },
                  { num: 2, label: '2. Antrenman & BPM' },
                  { num: 3, label: '3. QR & WhatsApp' },
                ] as const
              ).map((s) => (
                <button
                  key={s.num}
                  type="button"
                  onClick={() => setCwStep(s.num)}
                  className={
                    cwStep === s.num
                      ? 'px-gutter-sm py-gutter-xs rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm cursor-pointer whitespace-nowrap'
                      : s.num < cwStep
                        ? 'px-gutter-sm py-gutter-xs rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm cursor-pointer whitespace-nowrap'
                        : 'px-gutter-sm py-gutter-xs rounded bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm cursor-pointer whitespace-nowrap'
                  }
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {cwStep === 1 && (
            <div className="flex flex-wrap items-end gap-gutter-md">
              <label className="flex-1 min-w-48 flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                  Adım 1 • Yeni Sınıf Adı
                </span>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Örn: Çarşamba 20:00 Sled & Engine"
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                  Kategori
                </span>
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md"
                >
                  <option value="OPEN GRUBU">OPEN GRUBU</option>
                  <option value="PRO GRUBU">PRO GRUBU</option>
                  <option value="DOUBLES">DOUBLES</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() => setCwStep(2)}
                className="px-gutter-lg py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg cursor-pointer"
              >
                İleri: Antrenman &amp; BPM →
              </button>
            </div>
          )}

          {cwStep === 2 && (
            <div className="flex flex-wrap items-end gap-gutter-md">
              <label className="flex-1 min-w-48 flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                  Adım 2 • Varsayılan Antrenman Odağı
                </span>
                <select
                  value={newFocus}
                  onChange={(e) => setNewFocus(e.target.value)}
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md"
                >
                  <option value="Engine & Koşu">Engine &amp; Koşu (1000m Eşik)</option>
                  <option value="Sled Push/Pull Güç">Sled Push/Pull Güç Blokları</option>
                  <option value="Tam Yarış Simülasyonu">Tam Yarış Simülasyonu</option>
                  <option value="Teknik & Wall Ball">Teknik &amp; Wall Ball Dayanıklılığı</option>
                </select>
              </label>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                  Spotify BPM Profili
                </span>
                <select
                  value={newBpm}
                  onChange={(e) => setNewBpm(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md"
                >
                  <option value="128–138 BPM (Aerobik)">128–138 BPM (Aerobik)</option>
                  <option value="140–152 BPM (Eşik / Tempo)">140–152 BPM (Eşik / Tempo)</option>
                  <option value="155+ BPM (Maksimum Güç)">155+ BPM (Maksimum Güç)</option>
                </select>
              </label>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setCwStep(1)}
                  className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm cursor-pointer"
                >
                  ← Geri
                </button>
                <button
                  type="button"
                  onClick={() => setCwStep(3)}
                  className="px-gutter-lg py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg cursor-pointer"
                >
                  İleri: QR &amp; Link →
                </button>
              </div>
            </div>
          )}

          {cwStep === 3 && (
            <div className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant uppercase">
                  Adım 3 • Kalıcı Davet Özeti
                </span>
                <p className="font-body text-body-md text-light-on-surface">
                  {cleanName} • {newCat} • {newFocus} • {newBpm}
                </p>
                <p className="font-mono text-mono-sm text-light-on-surface-variant">
                  Kalıcı Link:{' '}
                  <span className="text-light-on-surface font-bold">{previewLink}</span>
                </p>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setCwStep(2)}
                  className="px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-sm cursor-pointer"
                >
                  ← Geri
                </button>
                <button
                  type="button"
                  onClick={handleCreateClass}
                  className="px-gutter-lg py-gutter-sm rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-lg cursor-pointer"
                >
                  + Sınıfı Kur &amp; QR/WhatsApp Üret ✓
                </button>
              </div>
            </div>
          )}

          {createdMsg && (
            <span className="font-label text-label-sm text-wayfinding-green">
              Sınıf oluşturuldu ve WhatsApp/QR davet kodu aşağıya eklendi ✓
            </span>
          )}
        </section>

        {/* Class Cards Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg">
          {groups.map((grp) => {
            const badgeStyle =
              grp.badgeTone === 'green'
                ? 'bg-wayfinding-green text-on-wayfinding-green'
                : grp.badgeTone === 'teal'
                  ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                  : 'bg-signal-yellow text-on-signal-yellow';

            const waHref = `https://wa.me/?text=${encodeURIComponent(grp.waText)}`;

            return (
              <article
                key={grp.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md"
              >
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span
                    className={`px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm ${badgeStyle}`}
                  >
                    {grp.badgeText}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    {grp.memberCountText}
                  </span>
                </div>
                <h2 className="font-headline text-title-md text-light-on-surface">{grp.name}</h2>
                {grp.focus && grp.bpm && (
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {grp.focus} • {grp.bpm}
                  </p>
                )}
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Kalıcı Link: <span className="font-mono">{grp.slug}</span>
                </p>
                <div className="mt-auto flex flex-col gap-gutter-xs">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-center px-gutter-md py-gutter-sm rounded bg-wayfinding-green text-on-wayfinding-green font-label text-label-sm"
                  >
                    WhatsApp ile Gönder
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopyWa(grp.id, grp.waText)}
                    className="px-gutter-md py-gutter-sm rounded bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-sm cursor-pointer"
                  >
                    {copiedId === grp.id ? 'WhatsApp İçin Kopyalandı ✓' : 'WhatsApp Metnini Kopyala'}
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      </main>
    </div>
  );
};
