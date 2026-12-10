import React from 'react';
import { AppHeader } from '../../components/AppHeader';
import { SafeImg } from '../../components/SafeImg';
import { useHyrox } from '../../context/HyroxContext';
import { IMAGES, TEMPLATE_LIBRARY_ITEMS } from '../../data/hyroxData';
import type { TemplateItem } from '../../types/hyrox';

export const TemplateLibraryScreen: React.FC = () => {
  const { navigate, saveWorkout, addExtraAssignment, showToast } = useHyrox();

  const handlePrimarySelfService = (item: TemplateItem) => {
    showToast(`"${item.title}" kişisel programına eklendi ✓`);
  };

  const handleSecondaryCoachAction = (item: TemplateItem) => {
    if (item.secondaryAction === 'load-designer') {
      saveWorkout(
        {
          folderId: 'f-root-1',
          title: item.title,
          status: 'DRAFT',
          durationMin: item.durationMin,
          rounds: item.rounds,
          stationMode: 'MULTI_STATION',
          totalWeeks: 1,
          groupId: 'open-1900',
          brandName: 'COACH CAN • SCHIPHOL CLUB',
          brandLogoUrl: IMAGES.coachCan,
          stations: item.stations,
        },
        false
      );
      navigate('workout-designer');
      showToast(`"${item.title}" Ders Tasarlayıcıya aktarıldı`);
    } else if (item.secondaryAction === 'assign-group') {
      saveWorkout(
        {
          folderId: 'f-root-1',
          title: item.title,
          status: 'PUBLISHED',
          durationMin: item.durationMin,
          rounds: item.rounds,
          stationMode: 'MULTI_STATION',
          totalWeeks: 8,
          groupId: 'open-1900',
          brandName: 'COACH CAN • SCHIPHOL CLUB',
          brandLogoUrl: IMAGES.coachCan,
          stations: item.stations,
        },
        false
      );
      showToast(`"${item.title}" Open 19:00 sınıfına atandı ✓`);
    } else {
      addExtraAssignment('Ahmet Taner', item.title);
      showToast(`"${item.title}" öğrenciye ödev olarak gönderildi ✓`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <AppHeader
        rightActions={
          <button
            type="button"
            onClick={() => navigate('workout-designer')}
            className="px-gutter-md py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-lg cursor-pointer whitespace-nowrap"
          >
            Planlayıcıya Aktar
          </button>
        }
      />

      <main className="max-w-7xl w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg">
        {TEMPLATE_LIBRARY_ITEMS.map((item) => {
          const badgeClass =
            item.badgeTone === 'yellow'
              ? 'bg-signal-yellow text-on-signal-yellow'
              : item.badgeTone === 'amber'
                ? 'bg-wayfinding-amber text-on-wayfinding-amber'
                : 'bg-wayfinding-green text-on-wayfinding-green';

          return (
            <article
              key={item.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-sm"
            >
              <SafeImg
                src={item.img}
                alt={item.title}
                className="w-full h-32 object-cover rounded border border-light-outline-variant"
              />
              <span
                className={`w-fit px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm ${badgeClass}`}
              >
                {item.badge}
              </span>
              <h2 className="font-headline text-title-md text-light-on-surface">{item.title}</h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {item.description}
              </p>
              <div className="mt-auto flex flex-col gap-gutter-xs pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => handlePrimarySelfService(item)}
                  className="text-center px-gutter-md py-gutter-sm rounded bg-signal-yellow text-on-signal-yellow font-label text-label-sm hover:bg-light-secondary-container transition-colors cursor-pointer"
                >
                  {item.primaryLabel}
                </button>
                <button
                  type="button"
                  onClick={() => handleSecondaryCoachAction(item)}
                  className="text-center px-gutter-md py-gutter-sm rounded bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-sm hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {item.secondaryLabel}
                </button>
              </div>
            </article>
          );
        })}
      </main>
    </div>
  );
};
