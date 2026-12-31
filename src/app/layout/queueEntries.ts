import { useContext, useMemo } from 'react';
import { StoreApi, UseBoundStore } from 'zustand';
import { ListStore } from '../../state/createListStore';
import { useSeaLifePhotosStore } from '../../features/seaLifePhotos/store';
import { PendingDiveSitesContext } from '../../state/diveSiteEvals/diveSitesContext';
import { SelectedPendingDiveSiteContext } from '../../state/diveSiteEvals/selectedDiveSiteContext';
import { UnverifiedDiveSitesContext } from '../../state/unverifieddiveSiteEvals/diveSitesContext';
import { SelectedUnverifiedDiveSiteContext } from '../../state/unverifieddiveSiteEvals/selectedDiveSiteContext';
import { SelectedPendingReviewPhotoContext } from '../../state/reviewPhotoEvals/selectedReviewPhotoContext';
import { SelectedPartnerRequestContext } from '../../state/partnerRequestEvals/selectedPartnerRequestContext';
import { SelectedTripRequestContext } from '../../state/tripRequestEvals/selectedTripRequestContext';
import { SpeciesContext } from '../../state/seaLifeHeaders/speciesContext';
import { SelectedDiveSiteWithHeadersContext } from '../../state/diveSitesWithHeaders/selectedDiveSiteWithHeadersContext';
import { SitesArrayContext } from '../../state/sitesArrayContext';

// What the shell knows about each queue. THIS FILE IS THE ONE PLACE where a queue tells the shell about its list and its record.
// The shell (view.tsx, SideMenu.tsx) reads the entries. It does not import a feature store or a feature context.

/** The keys of the queues, in the order of the side menu (the `key` of each tab in view.tsx). */
export type QueueKey = 't-1' | 't-2' | 't-3' | 't-4' | 't-5' | 't-6' | 't-7' | 't-8' | 't-9';

export type QueueEntry = {
  /** The count of rows in the list. No value = the list was not read yet. The side menu then shows no count. */
  count?:         number
  /** True when the queue holds a selected record. The record page shows only then. */
  hasSelection:   boolean
  /** Removes the selection. The shell calls it for "Back", for Escape, and when the user leaves the queue. */
  clearSelection: () => void
  /**
   * Optional. The index of the list row that holds the selected record (-1 = no such row).
   * When the user chooses that row, the shell opens the record and does not send the click to the row.
   * Give it only for a list whose row handler must not run two times for one record (see `useDiveSiteEntry`).
   */
  selectedRow?:   number
};

/** `null` = the queue has no record: it is a tool that uses the full page (Photo Bucket). */
export type QueueEntries = Record<QueueKey, QueueEntry | null>;

// ---------- The helpers

type ListStoreHook<T> = UseBoundStore<StoreApi<ListStore<T>>>;

/** A queue that keeps its list in a store of `createListStore`. It gives the count also. */
function useStoreEntry<T>(useStore: ListStoreHook<T>): QueueEntry {
  const count = useStore((s) => s.items?.length);
  const hasSelection = useStore((s) => s.selected !== null);
  const select = useStore((s) => s.select);
  return useMemo(() => ({ count, hasSelection, clearSelection: () => select(null) }), [count, hasSelection, select]);
}

/** A queue that keeps its selection in a React context of `src/state`. It gives no count. */
function contextEntry<T>(selected: T | null, setSelected: (value: T | null) => void): QueueEntry {
  return { hasSelection: selected !== null, clearSelection: () => setSelected(null) };
}

/**
 * The two dive site queues. Their row handler (`setupMap` in the list view) removes the map pin when the record
 * is in the pin list already. Each list selects its first row by itself, so a click on that row removed its pin.
 * Thus this helper adds two things to the entry of the queue (`base`): `selectedRow` (the shell does not send
 * that click to the row), and a `clearSelection` that empties the pin list also (the list then selects its
 * first row again, with its pin).
 */
function useDiveSiteEntry(base: QueueEntry, selected: { id: number } | null, list: { id: number }[] | null): QueueEntry {
  const { setSitesArray } = useContext(SitesArrayContext);
  return {
    ...base,
    selectedRow:    selected && list ? list.findIndex((record) => record.id === selected.id) : -1,
    clearSelection: () => {
      base.clearSelection();
      setSitesArray([]);
    },
  };
}

// ---------- The entries

export function useQueueEntries(): QueueEntries {
  const diveSitesOld = useContext(SelectedPendingDiveSiteContext);
  const diveSitesOldList = useContext(PendingDiveSitesContext);
  const diveSites = useContext(SelectedUnverifiedDiveSiteContext);
  const diveSitesList = useContext(UnverifiedDiveSitesContext);
  const reviewPhotos = useContext(SelectedPendingReviewPhotoContext);
  const partnerRequests = useContext(SelectedPartnerRequestContext);
  const tripRequests = useContext(SelectedTripRequestContext);
  const seaLifeHeaders = useContext(SpeciesContext);
  const diveSiteHeaders = useContext(SelectedDiveSiteWithHeadersContext);

  // ONE LINE FOR EACH QUEUE. When a feature moves its list to a store of `createListStore`,
  // replace its line with `useStoreEntry(<the store of the feature>)`. The count then shows in the side menu.
  return {
    't-1': useStoreEntry(useSeaLifePhotosStore), // Sea Life
    't-2': useDiveSiteEntry(contextEntry(diveSitesOld.selectedPendingDiveSite, diveSitesOld.setSelectedPendingDiveSite), diveSitesOld.selectedPendingDiveSite, diveSitesOldList.pendingDiveSites), // Dive Sites OLD
    't-3': useDiveSiteEntry(contextEntry(diveSites.selectedUnverifiedDiveSite, diveSites.setSelectedUnverifiedDiveSite), diveSites.selectedUnverifiedDiveSite, diveSitesList.unverifiedDiveSites),     // Dive Sites
    't-4': contextEntry(reviewPhotos.selectedReviewPhoto, reviewPhotos.setSelectedReviewPhoto), // Review Photos
    't-5': contextEntry(partnerRequests.selectedPartnerRequest, partnerRequests.setSelectedPartnerRequest), // Partner Requests
    't-6': contextEntry(tripRequests.selectedTripRequest, tripRequests.setSelectedTripRequest), // Trip Requests
    't-7': null, // Photo Bucket: a tool, no record
    't-8': contextEntry(seaLifeHeaders.species, seaLifeHeaders.setSpecies), // Sea Life Headers
    't-9': contextEntry(diveSiteHeaders.selectedDiveSiteWithHeaders, diveSiteHeaders.setSelectedDiveSiteWithHeaders), // Dive Site Headers
  };
}
