import React, { useEffect } from 'react';
import { useHyrox } from '../context/HyroxContext';
import type { AppRoute, CoachScreenId } from '../types/hyrox';

export interface UnifiedHelpInfo {
  section: string;
  title: string;
  summary: string;
  actions: string[];
  links: { label: string; route?: AppRoute; target?: CoachScreenId }[];
}

export const PAGE_HELP_MAP: Record<AppRoute, UnifiedHelpInfo> = {
  auth: {
    section: 'Öğrenci Günlük Akışı',
    title: 'Google ile Giriş & Hesap Doğrulama',
    summary:
      'Sporcu veya antrenör olarak Google hesabını bağlamanı ve 60 saniyelik HYROX kurulumunu tamamlamanı sağlar.',
    actions: [
      'Gerçek Google hesabı ile oturum açarak planlarını ve hızlı kayıtlarını buluta senkronla.',
      '4 adımlı kurulumla hedef yarış, haftalık gün sayısı ve salon ekipman ikamelerini belirle.',
      '22 farklı HYROX ev sahibi ülke dilinden arayüz başlığını anında değiştir.',
    ],
    links: [
      { label: 'Planlayıcıya Geç', route: 'planner' },
      { label: 'Haftalık Takvim', route: 'calendar' },
    ],
  },
  planner: {
    section: 'Öğrenci Günlük Akışı',
    title: 'HYROX Antrenman Planlayıcı',
    summary:
      'Seviyene, yarış kategorine ve hedef tarihine göre 4–16 haftalık kişisel HYROX antrenman programını oluşturur.',
    actions: [
      '4 adımlı sihirbaz ile bölüm, seviye ve ekipman çarpanını anında hesapla.',
      'Fazlara göre seans detaylarını gör, manuel antrenman satırları oluştur.',
      'Hazırladığın seansı tek tıkla 5. TV Display panosuna veya Antrenör Canlı TV odasına yansıt.',
    ],
    links: [
      { label: 'Haftalık Takvim', route: 'calendar' },
      { label: 'Egzersiz Zamanlayıcı', route: 'timer' },
    ],
  },
  calendar: {
    section: 'Öğrenci Günlük Akışı',
    title: 'Haftalık Antrenman Takvimi',
    summary:
      '12 haftalık programdaki günlük seansları, faz geçişlerini, kilometre taşlarını ve tamamlanan antrenmanları yönetir.',
    actions: [
      'Bugün Ne Yapacağım kartından eksik ekipman varsa tek tıkla ikame et.',
      'Schiphol, Starter, Accelerator veya GORUCK şablonları arasında geçiş yap.',
      'Tamamlanan seansları işaretle ve ders dışı ödev sonucunu kaydet.',
    ],
    links: [
      { label: 'Planlayıcı', route: 'planner' },
      { label: 'Zamanlayıcıyı Başlat', route: 'timer' },
    ],
  },
  timer: {
    section: 'Öğrenci Günlük Akışı',
    title: 'Egzersiz Zamanlayıcı',
    summary:
      'Salon ve bireysel antrenmanlar için For Time, AMRAP, EMOM ve Tabata modlarında canlı kronometre ve tur takibi sunar.',
    actions: [
      'Üstten seansını (A, B, C, D veya Manuel) ve zamanlayıcı modunu seç.',
      'Ekipman yoksa "Ekipman Yok → İkame Et" ile alternatif istasyona geç.',
      'Antrenman sonunda RPE puanını girip seansı tamamlayarak takvime işle.',
    ],
    links: [
      { label: 'Haftalık Takvim', route: 'calendar' },
      { label: 'Kural Kitabı', route: 'rulebook' },
    ],
  },
  simulation: {
    section: 'Yarış & Analitik',
    title: 'Yarış Simülasyonu & Split Kaydedici',
    summary:
      '8×1000m koşu ve 8 istasyondan oluşan tam veya yarım HYROX yarış simülasyonu sırasında split sürelerini kaydeder.',
    actions: [
      '3 adımlı kurulumla Solo, Yarım veya Doubles formatını ve resmi ağırlık kategorisini seç.',
      'Simülasyonu başlatıp her koşu ve istasyon geçişinde Split Kaydet butonuna bas.',
      'Sağ panelden yarış günü karbonhidrat ve Roxzone hidrasyon zaman çizelgesini takip et.',
    ],
    links: [
      { label: 'Doubles Partner', route: 'doubles' },
      { label: 'Analitik & Tahmin', route: 'analytics' },
    ],
  },
  doubles: {
    section: 'Yarış & Analitik',
    title: 'Doubles Partner Koordinasyon',
    summary:
      'HYROX Doubles kategorisinde partnerinle istasyon paylaşımını, tekrar dağılımını ve ortak hedef tempoyu planlar.',
    actions: [
      '8 istasyonun her birinde Partner A ve Partner B paylaşım mesafelerini düzenle.',
      'Ortak hedef split sürelerini belirleyip yarış simülasyonunda test et.',
    ],
    links: [
      { label: 'Yarış Simülasyonu', route: 'simulation' },
      { label: 'Kural Kitabı', route: 'rulebook' },
    ],
  },
  analytics: {
    section: 'Yarış & Analitik',
    title: 'Performans & İlerleme Analitiği',
    summary:
      '5K koşu temposu ve istasyon verimliliğine göre HYROX bitiş tahmini, nabız bölgeleri ve zayıf istasyon analizini sunar.',
    actions: [
      '5K koşu tempon ve Roxzone süreni girerek tahmini toplam yarış süreni hesapla.',
      'Karvonen formülü ile 5 nabız bölgeni gör ve akıllı yük artışını uygula.',
      'Sporcu profili ve PR arşivindeki kişisel verilerini güncelle.',
    ],
    links: [
      { label: 'Yarış Takvimi & Taper', route: 'races' },
      { label: 'Yarış Simülasyonu', route: 'simulation' },
    ],
  },
  races: {
    section: 'Yarış & Analitik',
    title: 'Resmi Yarış Takvimi & Taper Planlayıcı',
    summary:
      'Yaklaşan resmi HYROX yarışlarını listeler ve seçtiğin yarış tarihine göre son 2 haftalık taper planını otomatik ayarlar.',
    actions: [
      'Hedef yarışını seçerek geri sayımı ve taper başlangıç tarihini belirle.',
      'Yeni resmi yarış ekle ve tek tıkla Planlayıcı & Takvim yükünü güncelle.',
    ],
    links: [
      { label: 'Planlayıcıya Dön', route: 'planner' },
      { label: 'Haftalık Takvim', route: 'calendar' },
    ],
  },
  rulebook: {
    section: 'Yarış & Analitik',
    title: 'HYROX Kural Kitabı & Ağırlık Standartları',
    summary:
      '2026/2027 sezonu resmi HYROX kategori ağırlıklarını, istasyon mesafelerini ve zaman cezası kurallarını listeler.',
    actions: [
      'Men Open, Women Open, Pro veya Doubles kategorisini seçerek ağırlıkları filtrele.',
      '8 istasyonun resmi mesafe, tekrar ve Wall Ball hedef yükseklik standartlarını incele.',
      'Sağ panelden no-rep ve eksik tur cezalarının yarış süresine etkisini gör.',
    ],
    links: [
      { label: 'Simülasyonda Dene', route: 'simulation' },
      { label: 'Zamanlayıcıya Dön', route: 'timer' },
    ],
  },
  notifications: {
    section: 'Yarış & Analitik',
    title: 'Öğrenci Bildirim & Ödev Merkezi',
    summary:
      'Antrenörünün gönderdiği form geri bildirimlerini, ders dışı ödevleri ve onaylanan PR kayıtlarını tek akışta toplar.',
    actions: [
      'Bekleyen ders dışı ödev için 15 saniyede hızlı kayıt gir ve sonucu ilet.',
      'Zaman damgalı Wall Ball form geri bildirim notunu incele.',
      'Onaylanan test sonuçlarını Analitik & PR ekranında görüntüle.',
    ],
    links: [
      { label: 'Haftalık Takvim', route: 'calendar' },
      { label: 'Analitik & PR', route: 'analytics' },
    ],
  },
};

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
  info: UnifiedHelpInfo;
}

export const HelpModal: React.FC<HelpModalProps> = ({ open, onClose, info }) => {
  const { setRoute, navigate } = useHyrox();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="page-help-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-md bg-black/60 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-md border border-light-outline bg-light-surface-container-lowest text-light-on-surface shadow-xl overflow-hidden">
        <div className="bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-signal-yellow" aria-hidden="true">
              help
            </span>
            <div>
              <span className="block font-label text-label-sm text-dark-on-surface-variant">
                {info.section}
              </span>
              <h2 id="page-help-title" className="font-headline text-title-lg text-light-inverse-on-surface">
                {info.title}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yardımı Kapat"
            className="p-1 rounded hover:bg-dark-surface-container-high text-light-inverse-on-surface focus:outline-none focus:ring-2 focus:ring-signal-yellow cursor-pointer"
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="p-gutter-lg flex flex-col gap-gutter-md">
          <div className="p-gutter-md rounded bg-light-surface-container-low border border-light-outline-variant">
            <span className="block font-label text-label-sm text-light-on-surface-variant uppercase mb-1">
              Bu sayfa ne yapar?
            </span>
            <p className="font-body text-body-md text-light-on-surface">{info.summary}</p>
          </div>

          <div>
            <span className="block font-label text-label-sm text-light-on-surface-variant uppercase mb-2">
              Buradan neler yapabilirsin?
            </span>
            <ul className="flex flex-col gap-2 font-body text-body-sm text-light-on-surface">
              {info.actions.map((act) => (
                <li key={act} className="flex items-start gap-2">
                  <span
                    className="material-symbols-outlined text-[18px] text-wayfinding-green mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>

          {info.links.length > 0 && (
            <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Hızlı Geçiş:
              </span>
              <div className="flex flex-wrap gap-gutter-xs">
                {info.links.map((lnk) => (
                  <button
                    key={lnk.route || lnk.target || lnk.label}
                    type="button"
                    onClick={() => {
                      if (lnk.target) {
                        navigate(lnk.target);
                      } else if (lnk.route) {
                        setRoute(lnk.route);
                      }
                      onClose();
                    }}
                    className="inline-flex items-center gap-1 px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low hover:bg-signal-yellow hover:text-on-signal-yellow font-label text-label-sm text-light-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>{lnk.label}</span>
                    <span aria-hidden="true">→</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
