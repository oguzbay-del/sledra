import React, { useState } from 'react';
import { QrCode, ScanLine, Share2 } from 'lucide-react';
import { DEMO_QR_CODES, IMAGE_ASSETS } from '../data/hyroxData';
import type { QrConnection } from '../types';
import { ResilientImage } from './ResilientImage';

interface QrConnectScreenProps {
  connections: QrConnection[];
  onConnectUser: (conn: QrConnection) => void;
}

type ShareRole = 'sporcu' | 'arkadas' | 'antrenor';
type ConnRole = 'Antrenör' | 'Sporcu' | 'Arkadaş';

const SHARE_ROLE_LABELS: Record<ShareRole, string> = {
  sporcu: 'Sporcu',
  arkadas: 'Arkadaş',
  antrenor: 'Antrenör',
};

export const QrConnectScreen: React.FC<QrConnectScreenProps> = ({
  connections,
  onConnectUser,
}) => {
  const [tab, setTab] = useState<'my' | 'scan'>('my');
  const [shareRole, setShareRole] = useState<ShareRole>('sporcu');
  const [copied, setCopied] = useState(false);
  const [waShared, setWaShared] = useState(false);

  const [manualCode, setManualCode] = useState('HYX-ZEYNEP-2027');
  const [scannedUser, setScannedUser] = useState<QrConnection | null>(null);
  const [connRole, setConnRole] = useState<ConnRole>('Antrenör');
  const [connectedNow, setConnectedNow] = useState(false);

  const personalCode = 'HYX-AHMET-2027';
  const waLink = `https://hyrox.club/davet/${personalCode}?rol=${shareRole}`;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(personalCode);
    } catch {
      // Clipboard API may be restricted in iframe
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleShareWa = async () => {
    try {
      await navigator.clipboard.writeText(waLink);
    } catch {
      // Ignore clipboard restriction
    }
    setWaShared(true);
  };

  const handleLookupOrDemoScan = () => {
    const normalized = manualCode.trim().toUpperCase();
    const matched =
      DEMO_QR_CODES[normalized] ||
      ({
        code: normalized || 'HYX-ZEYNEP-2027',
        name: 'Zeynep Demir',
        subtitle: 'AMS • Baş Antrenör & Pro Sporcu',
        avatar: IMAGE_ASSETS.avatarZeynep,
        role: 'Antrenör',
        connected: false,
      } satisfies QrConnection);

    const existing = connections.find((c) => c.code === matched.code);
    setScannedUser(existing || matched);
    setConnRole((existing?.role || matched.role) as ConnRole);
    setConnectedNow(Boolean(existing?.connected));
  };

  const handleConfirmConnect = () => {
    if (!scannedUser) return;
    const finalized: QrConnection = {
      ...scannedUser,
      role: connRole,
      connected: true,
    };
    setScannedUser(finalized);
    setConnectedNow(true);
    onConnectUser(finalized);
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-4">
      {/* Mode Switcher Tabs */}
      <div
        role="tablist"
        className="grid grid-cols-2 gap-1.5 p-1.5 rounded-md bg-light-surface-container border border-light-outline-variant"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'my'}
          onClick={() => setTab('my')}
          className={`min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 rounded font-label text-sm font-bold transition-colors ${
            tab === 'my'
              ? 'bg-signal-yellow text-on-signal-yellow'
              : 'text-light-on-surface hover:bg-light-surface-container-high'
          }`}
        >
          <QrCode className="w-4 h-4" aria-hidden="true" />
          <span>QR Kodum</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'scan'}
          onClick={() => setTab('scan')}
          className={`min-h-[44px] flex items-center justify-center gap-2 px-3 py-2 rounded font-label text-sm font-bold transition-colors ${
            tab === 'scan'
              ? 'bg-signal-yellow text-on-signal-yellow'
              : 'text-light-on-surface hover:bg-light-surface-container-high'
          }`}
        >
          <ScanLine className="w-4 h-4" aria-hidden="true" />
          <span>QR Okut</span>
        </button>
      </div>

      {/* PANEL 1: MY QR CODE */}
      {tab === 'my' && (
        <section className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col items-center gap-4">
            {/* Identity Row */}
            <div className="w-full flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <ResilientImage
                  src={IMAGE_ASSETS.avatarAhmet}
                  alt="Ahmet Yılmaz"
                  className="w-12 h-12 rounded-full object-cover border-2 border-signal-yellow shrink-0"
                  fallbackTitle="AY"
                />
                <div className="min-w-0">
                  <h2 className="font-headline text-base font-bold text-light-on-surface truncate">
                    Ahmet Yılmaz
                  </h2>
                  <p className="font-body text-xs text-light-on-surface-variant">
                    Men Open · 4 sınıf aktif
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-sm bg-wayfinding-green text-on-wayfinding-green font-label text-[11px] font-bold whitespace-nowrap shrink-0">
                N:N AÇIK
              </span>
            </div>

            {/* Role Selector */}
            <div className="w-full flex flex-col gap-1.5">
              <p className="font-label text-[11px] font-bold text-light-on-surface-variant uppercase">
                Paylaşım Rolü Seç
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(['sporcu', 'arkadas', 'antrenor'] as ShareRole[]).map((role) => {
                  const active = shareRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        setShareRole(role);
                        setWaShared(false);
                      }}
                      className={`min-h-[40px] px-2.5 py-1.5 rounded font-label text-xs font-bold transition-colors ${
                        active
                          ? 'bg-light-inverse-surface text-signal-yellow'
                          : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                      }`}
                    >
                      {SHARE_ROLE_LABELS[role]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Crisp Inline SVG QR Code */}
            <div className="p-4 bg-light-surface-bright border-2 border-light-inverse-surface rounded-md flex flex-col items-center gap-2.5">
              <svg
                viewBox="0 0 210 210"
                className="w-44 h-44"
                role="img"
                aria-label="Ahmet Yılmaz Kişisel HYROX QR Kodu"
              >
                <rect width="210" height="210" fill="#FFFFFF" />
                <rect x="10" y="10" width="50" height="50" fill="#1F1B10" />
                <rect x="18" y="18" width="34" height="34" fill="#FFFFFF" />
                <rect x="26" y="26" width="18" height="18" fill="#1F1B10" />
                <rect x="150" y="10" width="50" height="50" fill="#1F1B10" />
                <rect x="158" y="18" width="34" height="34" fill="#FFFFFF" />
                <rect x="166" y="26" width="18" height="18" fill="#1F1B10" />
                <rect x="10" y="150" width="50" height="50" fill="#1F1B10" />
                <rect x="18" y="158" width="34" height="34" fill="#FFFFFF" />
                <rect x="26" y="166" width="18" height="18" fill="#1F1B10" />
                <rect x="72" y="14" width="10" height="10" fill="#1F1B10" />
                <rect x="92" y="14" width="10" height="10" fill="#1F1B10" />
                <rect x="112" y="14" width="10" height="10" fill="#1F1B10" />
                <rect x="132" y="14" width="10" height="10" fill="#1F1B10" />
                <rect x="72" y="34" width="10" height="10" fill="#1F1B10" />
                <rect x="102" y="34" width="18" height="10" fill="#1F1B10" />
                <rect x="132" y="34" width="10" height="10" fill="#1F1B10" />
                <rect x="72" y="54" width="20" height="10" fill="#1F1B10" />
                <rect x="112" y="54" width="10" height="10" fill="#1F1B10" />
                <rect x="132" y="54" width="10" height="10" fill="#1F1B10" />
                <rect x="14" y="72" width="10" height="10" fill="#1F1B10" />
                <rect x="34" y="72" width="10" height="10" fill="#1F1B10" />
                <rect x="54" y="72" width="10" height="10" fill="#1F1B10" />
                <rect x="74" y="72" width="20" height="10" fill="#1F1B10" />
                <rect x="114" y="72" width="10" height="10" fill="#1F1B10" />
                <rect x="144" y="72" width="20" height="10" fill="#1F1B10" />
                <rect x="184" y="72" width="16" height="10" fill="#1F1B10" />
                <rect x="86" y="86" width="38" height="38" rx="4" fill="#FFD100" />
                <text
                  x="105"
                  y="110"
                  textAnchor="middle"
                  fontFamily="Albert Sans, sans-serif"
                  fontWeight="800"
                  fontSize="14"
                  fill="#1F1B10"
                >
                  HYX
                </text>
                <rect x="14" y="92" width="18" height="10" fill="#1F1B10" />
                <rect x="44" y="92" width="20" height="10" fill="#1F1B10" />
                <rect x="136" y="92" width="18" height="10" fill="#1F1B10" />
                <rect x="170" y="92" width="12" height="10" fill="#1F1B10" />
                <rect x="14" y="112" width="10" height="10" fill="#1F1B10" />
                <rect x="34" y="112" width="18" height="10" fill="#1F1B10" />
                <rect x="64" y="112" width="10" height="10" fill="#1F1B10" />
                <rect x="136" y="112" width="10" height="10" fill="#1F1B10" />
                <rect x="160" y="112" width="22" height="10" fill="#1F1B10" />
                <rect x="14" y="132" width="20" height="10" fill="#1F1B10" />
                <rect x="50" y="132" width="14" height="10" fill="#1F1B10" />
                <rect x="74" y="132" width="18" height="10" fill="#1F1B10" />
                <rect x="104" y="132" width="18" height="10" fill="#1F1B10" />
                <rect x="134" y="132" width="18" height="10" fill="#1F1B10" />
                <rect x="164" y="132" width="26" height="10" fill="#1F1B10" />
                <rect x="72" y="154" width="18" height="10" fill="#1F1B10" />
                <rect x="102" y="154" width="10" height="10" fill="#1F1B10" />
                <rect x="124" y="154" width="20" height="10" fill="#1F1B10" />
                <rect x="154" y="154" width="18" height="10" fill="#1F1B10" />
                <rect x="182" y="154" width="18" height="10" fill="#1F1B10" />
                <rect x="72" y="174" width="10" height="10" fill="#1F1B10" />
                <rect x="92" y="174" width="22" height="10" fill="#1F1B10" />
                <rect x="126" y="174" width="12" height="10" fill="#1F1B10" />
                <rect x="150" y="174" width="20" height="10" fill="#1F1B10" />
                <rect x="180" y="174" width="20" height="10" fill="#1F1B10" />
                <rect x="72" y="190" width="22" height="10" fill="#1F1B10" />
                <rect x="106" y="190" width="18" height="10" fill="#1F1B10" />
                <rect x="138" y="190" width="14" height="10" fill="#1F1B10" />
                <rect x="164" y="190" width="26" height="10" fill="#1F1B10" />
              </svg>
              <p className="font-body text-xs text-light-on-surface-variant text-center">
                Diğer kullanıcılar bu kodu okutarak seni{' '}
                <strong>{SHARE_ROLE_LABELS[shareRole]}</strong> olarak ekleyebilir.
              </p>
            </div>

            {/* Personal Code + Copy */}
            <div className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded bg-light-surface-container border border-light-outline-variant">
              <div>
                <p className="font-label text-[11px] font-bold text-light-on-surface-variant">
                  DAVET KODUN
                </p>
                <p className="font-mono text-sm font-bold text-light-on-surface tabular-nums">
                  {personalCode}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="min-h-[40px] px-3 py-1.5 rounded bg-light-inverse-surface text-light-inverse-on-surface font-label text-xs font-bold hover:opacity-90 transition-opacity"
              >
                {copied ? 'Kopyalandı ✓' : 'Kopyala'}
              </button>
            </div>
          </div>

          {/* WhatsApp Share Card + Active Connections */}
          <div className="md:col-span-5 flex flex-col gap-4">
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-headline text-base font-bold text-light-on-surface">
                  WhatsApp ile Davet Et
                </h3>
                <span className="font-mono text-xs font-semibold text-light-on-surface-variant">
                  ANLIK LİNK
                </span>
              </div>
              <p className="font-mono text-xs text-light-on-surface-variant break-all bg-light-surface-container-lowest p-3 rounded border border-light-outline-variant">
                {waLink}
              </p>
              <button
                type="button"
                onClick={handleShareWa}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-wayfinding-green text-on-wayfinding-green font-label text-xs font-bold hover:opacity-90 transition-opacity"
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
                <span>WhatsApp&apos;tan Davet Linki Gönder</span>
              </button>
              {waShared && (
                <p className="font-body text-xs text-wayfinding-green font-semibold text-center">
                  WhatsApp davet bağlantısı panoya ve paylaşım penceresine aktarıldı.
                </p>
              )}
            </div>

            {connections.length > 0 && (
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-2">
                <h3 className="font-headline text-sm font-bold text-light-on-surface">
                  Bağlı Profiller
                </h3>
                {connections.map((conn) => (
                  <div
                    key={conn.code}
                    className="p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <ResilientImage
                        src={conn.avatar}
                        alt={conn.name}
                        className="w-8 h-8 rounded-full object-cover shrink-0"
                        fallbackTitle={conn.name}
                      />
                      <div className="min-w-0">
                        <p className="font-title text-xs font-bold text-light-on-surface truncate">
                          {conn.name}
                        </p>
                        <p className="font-mono text-[11px] text-light-on-surface-variant">
                          {conn.role}
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-sm bg-wayfinding-green text-on-wayfinding-green font-label text-[10px] font-bold">
                      N:N BAĞLI
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* PANEL 2: SCAN QR / ENTER CODE */}
      {tab === 'scan' && (
        <section className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-6 flex flex-col gap-4">
            {/* Camera Viewfinder */}
            <div className="bg-light-inverse-surface text-light-inverse-on-surface rounded-md p-4 flex flex-col items-center gap-4 border border-dark-outline-variant">
              <div className="w-full h-52 rounded border-2 border-dashed border-signal-yellow bg-dark-surface-container-lowest flex flex-col items-center justify-center gap-2 p-4 text-center">
                <ScanLine className="w-10 h-10 text-signal-yellow" aria-hidden="true" />
                <p className="font-label text-xs font-bold text-signal-yellow tracking-wider">
                  KAMERA HAZIR • QR ÇERÇEVEYE HİZALAYIN
                </p>
                <p className="font-body text-xs text-dark-on-surface-variant">
                  Salon arkadaşının veya antrenörünün mobil ekranındaki QR kodu okut.
                </p>
              </div>
              <button
                type="button"
                onClick={handleLookupOrDemoScan}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-signal-yellow text-on-signal-yellow font-label text-sm font-bold hover:opacity-90 transition-opacity"
              >
                <ScanLine className="w-4 h-4" aria-hidden="true" />
                <span>Kameradan QR Tara (Demo)</span>
              </button>
            </div>

            {/* Manual Code Input */}
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-4 flex flex-col gap-2.5">
              <label
                htmlFor="manual-code-input"
                className="font-label text-[11px] font-bold text-light-on-surface-variant uppercase"
              >
                Veya Davet Kodu Gir
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="manual-code-input"
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Örn: HYX-ZEYNEP-2027"
                  className="flex-1 min-h-[44px] rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-xs font-semibold text-light-on-surface"
                />
                <button
                  type="button"
                  onClick={handleLookupOrDemoScan}
                  className="min-h-[44px] px-4 py-2 rounded bg-light-inverse-surface text-light-inverse-on-surface font-label text-xs font-bold hover:opacity-90 transition-opacity"
                >
                  Bul
                </button>
              </div>
            </div>
          </div>

          {/* Verified User Card */}
          <div className="md:col-span-6">
            {scannedUser ? (
              <div className="bg-light-surface-container-lowest border-2 border-signal-yellow rounded-md p-4 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <ResilientImage
                      src={scannedUser.avatar}
                      alt={scannedUser.name}
                      className="w-12 h-12 rounded-full object-cover border border-light-outline-variant shrink-0"
                      fallbackTitle={scannedUser.name}
                    />
                    <div className="min-w-0">
                      <h3 className="font-headline text-base font-bold text-light-on-surface truncate">
                        {scannedUser.name}
                      </h3>
                      <p className="font-body text-xs text-light-on-surface-variant">
                        {scannedUser.subtitle}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-sm font-label text-[11px] font-bold whitespace-nowrap shrink-0 ${
                      connectedNow
                        ? 'bg-wayfinding-green text-on-wayfinding-green'
                        : 'bg-light-secondary-container text-light-on-secondary-container'
                    }`}
                  >
                    {connectedNow ? 'N:N BAĞLI' : 'BEKLİYOR'}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <p className="font-label text-[11px] font-bold text-light-on-surface-variant uppercase">
                    Bağlantı Rolünü Seç
                  </p>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['Antrenör', 'Sporcu', 'Arkadaş'] as ConnRole[]).map((role) => {
                      const active = connRole === role;
                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={() => setConnRole(role)}
                          className={`min-h-[40px] px-2.5 py-1.5 rounded font-label text-xs font-bold transition-colors ${
                            active
                              ? 'bg-light-inverse-surface text-signal-yellow'
                              : 'border border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                          }`}
                        >
                          {role}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmConnect}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded bg-signal-yellow text-on-signal-yellow font-label text-sm font-bold hover:opacity-90 transition-opacity"
                >
                  {connectedNow
                    ? 'Davet Gönderildi ✓'
                    : 'Karşılıklı Davet Gönder / Kabul Et'}
                </button>
                <p className="font-body text-xs text-light-on-surface-variant">
                  {connectedNow
                    ? 'Karşılıklı onay tamamlandığında sporcu/antrenör verileri ve ortak sınıflar senkronize olur.'
                    : 'Admin onayı gerekmez; karşı taraf onayladığında veri ve sınıf paylaşımı başlar.'}
                </p>
              </div>
            ) : (
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-md p-6 text-center flex flex-col items-center gap-2">
                <QrCode className="w-8 h-8 text-light-outline" aria-hidden="true" />
                <p className="font-headline text-sm font-bold text-light-on-surface">
                  Bağlantı Önizlemesi
                </p>
                <p className="font-body text-xs text-light-on-surface-variant">
                  Profili doğrulamak için &quot;Kameradan QR Tara (Demo)&quot; veya &quot;Bul&quot;
                  butonuna dokunun.
                </p>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};
