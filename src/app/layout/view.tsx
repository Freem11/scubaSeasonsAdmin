import { FC, lazy, LazyExoticComponent, MouseEvent, ReactNode, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import SignOutButton from './SignOutButton';
import SideMenu from './SideMenu';
import { QueueKey, useQueueEntries } from './queueEntries';
import { useRoom } from './useRoom';
import Icon from '../../shared/icons/Icon';
import screenData from '../../shared/strings.json';
import './shell.css';

type ViewModule = { default: FC };

// The text that shows in place of a view. `ss-tool` is a root class: the region then uses the tokens of the room.
const viewLoading = (
    <div className="ss-tool"><p className="ss-note" role="status">{screenData.AdminLayout.viewLoading}</p></div>
);
const ViewNotLoaded: FC = () => (
    <div className="ss-tool"><p className="ss-note" role="alert">{screenData.AdminLayout.viewNotLoaded}</p></div>
);

// The build puts each view (a list, a record or a tool) in its own file. The browser gets the file when the user opens
// the queue for the first time. `viewLoading` shows in the region until the file is there.
// When the browser cannot get the file (no network, or a new build replaced the file), `ViewNotLoaded` shows in place
// of the view. Without this, the error removes the full page.
const lazyView = (load: () => Promise<ViewModule>): LazyExoticComponent<FC> =>
    lazy(() => load().catch((error: unknown) => {
        console.log('The view was not loaded,', error);
        return { default: ViewNotLoaded };
    }));

// Sea Life is the queue that shows first after the sign-in. Its two files start to load when the tool starts,
// so that they are there when the shell shows.
const loadSeaLifePhotoList = () => import('../../features/seaLifePhotos/seaLifePhotoList');
const loadSeaLifePhotoEval = () => import('../../features/seaLifePhotos/seaLifePhotoEvaluation');
loadSeaLifePhotoList().catch(() => undefined);
loadSeaLifePhotoEval().catch(() => undefined);

const SeaLifePhotoList = lazyView(loadSeaLifePhotoList);
const SeaLifePhotoEval = lazyView(loadSeaLifePhotoEval);
const DiveSiteList = lazyView(() => import('../../features/diveSites/diveSiteList'));
const DiveSiteEval = lazyView(() => import('../../features/diveSites/diveSiteEvaluation'));
const UnverfiedDiveSiteList = lazyView(() => import('../../features/diveSites/diveSiteListNew'));
const UnverifiedDiveSiteEval = lazyView(() => import('../../features/diveSites/diveSiteEvaluationNew'));
const ReviewPhotoList = lazyView(() => import('../../features/reviewPhotos/reviewPhotoList'));
const ReviewPhotoEval = lazyView(() => import('../../features/reviewPhotos/reviewPhotoEvaluation'));
const PartnerRequestList = lazyView(() => import('../../features/partnerRequests/partnerRequestList'));
const PartnerRequestEval = lazyView(() => import('../../features/partnerRequests/partnerRequestEvaluation'));
const TripRequestList = lazyView(() => import('../../features/tripRequests/tripRequestList'));
const TripRequestEval = lazyView(() => import('../../features/tripRequests/tripRequestEvaluation'));
const PhotoAuditTool = lazyView(() => import('../../features/photoAudit/index'));
const SeaLifeHeadersList = lazyView(() => import('../../features/seaLifeHeaders/seaLifeHeadersList'));
const SeaLifeHeadersEval = lazyView(() => import('../../features/seaLifeHeaders/seaLifeHeaders'));
const DiveSiteHeadersList = lazyView(() => import('../../features/diveSiteHeaders/diveSitesWithHeadersList'));
const DiveSiteWithHeaders = lazyView(() => import('../../features/diveSiteHeaders/diveSiteWithHeaderEvaluation'));

type QueueTab = {
    key:        QueueKey
    title:      string
    /** The list of the queue, or a tool that uses the full page. */
    content:    LazyExoticComponent<FC>
    /** The record of the queue (the evaluation form). `null` = the queue has no record. */
    tabContent: ReactNode
};

// The root of each list view has these classes, and each row is a direct <div> child of the root.
// The smoke runner finds the rows with the same rule.
const LIST_ROOT = 'div.mt-4.flex-column';

/** Gives the list row that holds `target`, or null when the click was not on a row. */
function findRow(target: EventTarget, region: HTMLElement): HTMLDivElement | null {
    let node: Element | null = target instanceof Element ? target : null;
    while (node && node !== region) {
        const parent: Element | null = node.parentElement;
        if (parent && node instanceof HTMLDivElement && parent.matches(LIST_ROOT)) {
            return node;
        }
        node = parent;
    }
    return null;
}

const indexOfRow = (row: HTMLDivElement): number =>
    Array.from(row.parentElement?.children ?? []).filter((child) => child instanceof HTMLDivElement).indexOf(row);

const isTextControl = (target: EventTarget | null): boolean =>
    target instanceof HTMLElement && (target.matches('input, textarea, select') || target.isContentEditable);

// The shell of the admin tool: the side menu, the rail, the header and the page of the active queue.
//
// The page shows ONE region at a time: the list of the queue, or the record that the user chose.
// The two regions stay mounted. The region that does not show has the class `ss-region--off`:
// it is not visible, it is out of the accessibility tree, and it keeps its width (a map in it gets its size).
// So a list does not read the database again when the user goes back, and its scroll position stays.
//
// `recordOpen` = the user chose a row. A selection in the queue is not sufficient: most lists select their first row
// by themselves. The record shows when `recordOpen` is true AND the queue holds a selection (queueEntries.ts).
export default function LayoutMainView() {

    const tabs: QueueTab[] = useMemo(() => {
        return [
            { key: 't-1', title: 'Sea Life', content: SeaLifePhotoList, tabContent: <SeaLifePhotoEval /> },
            { key: 't-2', title: 'Dive Sites OLD', content: DiveSiteList, tabContent: <DiveSiteEval /> },
            { key: 't-3', title: 'Dive Sites', content: UnverfiedDiveSiteList, tabContent: <UnverifiedDiveSiteEval /> },
            { key: 't-4', title: 'Review Photos', content: ReviewPhotoList, tabContent: <ReviewPhotoEval />},
            { key: 't-5', title: 'Partner Requests', content: PartnerRequestList, tabContent: <PartnerRequestEval /> },
            { key: 't-6', title: 'Trip Requests', content: TripRequestList, tabContent: <TripRequestEval /> },
            { key: 't-7', title: 'Photo Bucket', content: PhotoAuditTool, tabContent: null},
            { key: 't-8', title: 'Sea Life Headers', content: SeaLifeHeadersList, tabContent: <SeaLifeHeadersEval/>},
            { key: 't-9', title: 'Dive Site Headers', content: DiveSiteHeadersList, tabContent: <DiveSiteWithHeaders/>}
        ]
    }, []);

    const [activeIndex, setActiveIndex] = useState(0);
    const [recordOpen, setRecordOpen] = useState(false);
    const entries = useQueueEntries();
    const { room, toggleRoom } = useRoom();

    const tab = tabs[activeIndex];
    const entry = entries[tab.key];
    const hasRecord = tab.tabContent !== null && entry !== null;
    const hasSelection = entry?.hasSelection ?? false;
    const showRecord = hasRecord && recordOpen && hasSelection;

    const mainRef = useRef<HTMLElement>(null);
    const pageRef = useRef<HTMLDivElement>(null);
    const listRef = useRef<HTMLDivElement>(null);
    const backRef = useRef<HTMLButtonElement>(null);
    // The scroll position of the list at the time when the user chose a row.
    const listScroll = useRef({ main: 0, page: 0 });
    const shown = useRef({ key: tab.key, record: false });
    const entryRef = useRef(entry);
    entryRef.current = entry;

    // A handler of the record removed the selection (for example "Reject"): the list shows again.
    useEffect(() => {
        if (recordOpen && !hasSelection) {
            setRecordOpen(false);
        }
    }, [recordOpen, hasSelection]);

    // "Back": remove the selection of the queue and show its list.
    const goBack = useCallback(() => {
        entryRef.current?.clearSelection();
        setRecordOpen(false);
    }, []);

    // A click on a row of the list (or Enter on a row that sends a click) opens the record.
    const openRecord = () => {
        listScroll.current = { main: mainRef.current?.scrollTop ?? 0, page: window.scrollY };
        setRecordOpen(true);
    };

    // After the handler of the row (the bubble phase): the selection of the row and `recordOpen` go into one render.
    // The capture phase is too early for that: React renders between the two phases.
    const onListClick = (event: MouseEvent<HTMLDivElement>) => {
        if (hasRecord && findRow(event.target, event.currentTarget)) {
            openRecord();
        }
    };

    // Before the handler of the row (the capture phase): only for a queue that gives `selectedRow` (queueEntries.ts).
    // The queue holds the record of that row already, so its row handler must not run again. The record opens here.
    const onListClickCapture = (event: MouseEvent<HTMLDivElement>) => {
        if (!hasRecord || !entry || entry.selectedRow === undefined || entry.selectedRow < 0) {
            return;
        }
        const row = findRow(event.target, event.currentTarget);
        if (row && indexOfRow(row) === entry.selectedRow) {
            event.stopPropagation();
            openRecord();
        }
    };

    // The side menu: remove the selection of the queue that the user leaves, then show the list of the new queue.
    const pickQueue = (index: number) => {
        if (index === activeIndex && !showRecord) {
            return;
        }
        entryRef.current?.clearSelection();
        setRecordOpen(false);
        setActiveIndex(index);
    };

    // Scroll and focus, after the region that shows changed.
    useLayoutEffect(() => {
        const before = shown.current;
        shown.current = { key: tab.key, record: showRecord };
        if (before.key !== tab.key) {
            mainRef.current?.scrollTo(0, 0); // a new queue: its list starts at the top
            return;
        }
        if (before.record === showRecord) {
            return;
        }
        if (showRecord) {
            mainRef.current?.scrollTo(0, 0);
            // In a narrow window the full page scrolls: bring the header into the window.
            if (pageRef.current && pageRef.current.getBoundingClientRect().top < 0) {
                pageRef.current.scrollIntoView();
            }
            backRef.current?.focus({ preventScroll: true });
        } else {
            mainRef.current?.scrollTo(0, listScroll.current.main);
            window.scrollTo(0, listScroll.current.page);
            listRef.current?.focus({ preventScroll: true });
        }
    }, [tab.key, showRecord]);

    // Escape does the same as "Back", but not while the user types in a control.
    useEffect(() => {
        if (!showRecord) {
            return;
        }
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !event.defaultPrevented && !isTextControl(event.target)) {
                goBack();
            }
        };
        document.addEventListener('keydown', onKeyDown);
        return () => document.removeEventListener('keydown', onKeyDown);
    }, [showRecord, goBack]);

    const menuQueues = tabs.map((queue) => ({ key: queue.key, title: queue.title, count: entries[queue.key]?.count }));

    return (
        <div className="ss-shell">
            <SideMenu queues={menuQueues} activeKey={tab.key} onPick={pickQueue} />

            <div className="ss-page" ref={pageRef}>
                <header className="ss-header">
                    <div className="ss-header_left">
                        {showRecord && (
                            // `data-ss="back"` is a stable hook for the browser checks.
                            <button ref={backRef} type="button" className="ss-chrome-button ss-back" data-ss="back" onClick={goBack}>
                                <Icon name="chevron-left" className="ss-back_icon" aria-hidden="true" />
                                <span>{screenData.AdminLayout.back}</span>
                                <span className="ss-back_queue">{screenData.AdminLayout.backTo} {tab.title}</span>
                            </button>
                        )}
                        <h1 className="ss-header_title">{tab.title}</h1>
                    </div>
                    <div className="ss-header_right">
                        <button type="button" className="ss-chrome-button" data-ss="room" onClick={toggleRoom}>
                            {room === 'deep' ? screenData.AdminLayout.roomToLight : screenData.AdminLayout.roomToDeep}
                        </button>
                        <SignOutButton />
                    </div>
                </header>

                <main className="ss-main" ref={mainRef}>
                    {/* The list of the queue. `ssrc-tabs_content--active` is a hook of the browser checks. */}
                    <div
                        key={`list-${tab.key}`}
                        ref={listRef}
                        className={`ss-region ss-region--list ${showRecord ? 'ss-region--off' : ''}`}
                        role="region"
                        aria-label={tab.title}
                        aria-hidden={showRecord ? true : undefined}
                        tabIndex={-1}
                        onClickCapture={onListClickCapture}
                        onClick={onListClick}
                    >
                        <div className="ssrc-tabs_content ssrc-tabs_content--active">
                            <Suspense fallback={viewLoading}>
                                <tab.content />
                            </Suspense>
                        </div>
                    </div>

                    {/* The record of the queue. `col-8` is a hook of the browser checks: they read the form there. */}
                    {tab.tabContent !== null && (
                        <div
                            key={`record-${tab.key}`}
                            className={`ss-region ss-region--record col-8 ${showRecord ? '' : 'ss-region--off'}`}
                            aria-hidden={showRecord ? undefined : true}
                        >
                            <Suspense fallback={viewLoading}>{tab.tabContent}</Suspense>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
