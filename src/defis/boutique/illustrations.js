// Illustrations décoratives dessinées en SVG (aucune image téléchargée, aucun logo de marque).
// Couleurs héritées du thème via currentColor et les variables CSS du gabarit.
const ENTETE = 'xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"';

export const ILLUSTRATIONS = {
  chaussette: `<svg ${ENTETE} viewBox="0 0 160 160" class="bq-illu">
    <path d="M62 14h44v70c0 10 4 16 12 22l10 8c12 10 10 30-6 34-8 2-16 0-24-6L54 112c-10-8-14-18-14-30V14z"
      fill="var(--bq-accent-doux)" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>
    <path d="M40 14h66v14H40z" fill="var(--bq-accent)" stroke="currentColor" stroke-width="4"/>
    <path d="M40 38h66M40 48h66" stroke="currentColor" stroke-width="3" stroke-dasharray="4 5"/>
    <path d="M104 116c8 2 14 8 16 16M58 98c-6 6-6 14-2 20" stroke="currentColor" stroke-width="3" fill="none" stroke-dasharray="3 4"/>
  </svg>`,
  velo: `<svg ${ENTETE} viewBox="0 0 220 140" class="bq-illu">
    <g fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      <circle cx="50" cy="96" r="36"/><circle cx="170" cy="96" r="36"/>
      <circle cx="50" cy="96" r="30" stroke-width="2" stroke-dasharray="2 6"/>
      <circle cx="170" cy="96" r="30" stroke-width="2" stroke-dasharray="2 6"/>
      <path d="M50 96l40-52h62l-30 52H50zM90 44l32 52M152 44l18 52" stroke="var(--bq-accent)"/>
      <path d="M84 34h16M146 30c8 0 12 4 10 10l-4 4"/>
      <circle cx="122" cy="96" r="8"/>
    </g>
  </svg>`,
  planche: `<svg ${ENTETE} viewBox="0 0 220 120" class="bq-illu">
    <g stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
      <path d="M20 60c0-12 8-18 20-18h140c12 0 20 6 20 18s-8 18-20 18H40c-12 0-20-6-20-18z" fill="var(--bq-accent-doux)"/>
      <path d="M58 52h104" stroke="var(--bq-accent)" stroke-dasharray="6 6"/>
      <circle cx="62" cy="94" r="10" fill="var(--bq-surface)"/><circle cx="158" cy="94" r="10" fill="var(--bq-surface)"/>
      <path d="M110 42V14" fill="none"/><circle cx="110" cy="10" r="5" fill="var(--bq-accent)"/>
      <path d="M98 20c6-6 18-6 24 0M92 12c10-10 26-10 36 0" fill="none" stroke-width="2"/>
    </g>
  </svg>`,
};
