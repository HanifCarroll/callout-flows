import {
  FlowMapViewer,
  type CommentPin,
  type CommentsAdapter,
  type FlowMapTheme,
} from '@hanifcarroll/flow-map-viewer';
import { FLOW_EDGES, JOURNEYS, LAUNCHER_VARIANTS, SCREENS, shotSrc, thumbSrc, videoSrc } from './data/flows';
import {
  addPinReplyInList,
  createPinInList,
  deletePinInList,
  hasDemoEdits,
  loadPins,
  resetDemoPins,
  togglePinResolvedInList,
} from './lib/pinsStore';

const CALLOUT_THEME: Partial<FlowMapTheme> = {
  headerBg: '#020617',
  headerBorder: '#1E293B',
  modeActiveText: '#020617',
  modeInactiveText: '#CBD5E1',
  platformActiveBg: '#FBBF24',
  platformActiveText: '#020617',
  primary: '#0F172A',
  primaryHover: '#1E293B',
  primarySoft: 'rgba(15, 23, 42, 0.08)',
  stepActiveText: '#FBBF24',
  journeyActiveDot: '#F59E0B',
  checkIcon: '#0D9488',
  mobileNavActiveText: '#020617',
  mobileNavActiveBg: 'rgba(251, 191, 36, 0.25)',
  pinActive: '#F59E0B',
  pinActiveText: '#020617',
  pinActiveHalo: 'rgba(245, 158, 11, 0.6)',
  pinActiveRing: '#FCD34D',
  pinBadgeBg: '#FEF3C7',
  pinBadgeText: '#78350F',
  pinCardActiveBg: 'rgba(255, 251, 235, 0.4)',
  pinCardActiveBorder: '#FBBF24',
  pinCardActiveRing: '#FDE68A',
  pinDefaultBg: '#0F172A',
  pinDefaultText: '#FBBF24',
  motionPlayingText: '#FBBF24',
  linkColor: '#0F172A',
  linkHoverColor: '#B45309',
  sendIconColor: '#FBBF24',
  focusBorder: '#0F172A',
};

let pinsCache: CommentPin[] | null = null;

function getPins(): CommentPin[] {
  if (!pinsCache) pinsCache = loadPins();
  return pinsCache;
}

const CALLOUT_COMMENTS: CommentsAdapter = {
  authorStorageKey: 'callout_flows_author',
  defaultAuthor: 'Guest',
  isEdited: hasDemoEdits(),
  drawerNotice: 'Public demo sandbox · pins save locally in your browser',
  loadPins: () => {
    pinsCache = loadPins();
    return pinsCache;
  },
  createPin: (input) => {
    const res = createPinInList(getPins(), input);
    pinsCache = res.pins;
    return res.created;
  },
  toggleResolved: (pin) => {
    const next = togglePinResolvedInList(getPins(), pin.id, !pin.resolved);
    pinsCache = next;
    return next.find((p) => p.id === pin.id) ?? { ...pin, resolved: !pin.resolved };
  },
  deletePin: (pinId) => {
    pinsCache = deletePinInList(getPins(), pinId);
  },
  addReply: (pinId, author, body) => {
    const res = addPinReplyInList(getPins(), pinId, author, body);
    pinsCache = res.pins;
    return res.reply;
  },
  onReset: () => {
    pinsCache = resetDemoPins();
    return pinsCache;
  },
};

const CALLOUT_ASSETS = { shotSrc, thumbSrc, videoSrc };

export default function App() {
  return (
    <FlowMapViewer
      headerBrand={
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 ring-1 ring-white/10 sm:h-9 sm:w-9">
            <img src="/callout-icon.png" alt="Callout" className="h-5 w-5 object-contain sm:h-6 sm:w-6" />
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-sm font-bold tracking-tight text-white sm:text-base">Callout</span>
            <span className="hidden rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300 ring-1 ring-amber-400/30 xl:inline-flex">
              Public Demo
            </span>
            <a
              href="https://www.hanifcarroll.com/projects/callout-flows/"
              className="hidden items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium text-slate-300 underline decoration-slate-500 underline-offset-2 transition hover:text-white hover:decoration-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 sm:inline-flex"
            >
              Case study ↗
            </a>
          </div>
        </div>
      }
      journeys={JOURNEYS}
      screens={SCREENS}
      edges={FLOW_EDGES}
      launcherVariants={LAUNCHER_VARIANTS}
      launcherIntro={
        <>
          <strong className="text-slate-900">Home Screen Comparison:</strong> Compare both Callout app icon directions
          captured live on iPhone and Android home screens, and tap either screen to pin feedback.
        </>
      }
      iconsTabLabel="App Icons"
      iconsTabShortLabel="Icons"
      assets={CALLOUT_ASSETS}
      theme={CALLOUT_THEME}
      comments={CALLOUT_COMMENTS}
    />
  );
}
