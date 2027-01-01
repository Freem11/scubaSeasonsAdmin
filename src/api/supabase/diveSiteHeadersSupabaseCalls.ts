import { DiveSiteWithHeader } from "../../shared/entities/diveSiteWithHeader";
import { supabase } from "./supabase";

/**
 * One row for each dive site that has header photo candidates. The record page reads all the candidates of the site.
 * The row of a site is its selected candidate, or its first candidate when none is selected.
 */
export const getDiveSitesWithHeaders = async () => {

 const { data, error } = await supabase
  .from('diveSiteHeaderPhotos')
  .select(`
    id,
    user_id,
    dive_site_id,
    photo_path,
    selected,
    diveSites!dive_site_id (
      name
    )
  `);

  if (error) {
    console.log("couldn't do it,", error);
    return [];
  }

  if (data) {
    const rowOfSite = new Map<number, DiveSiteWithHeader>();
    for (const row of data as unknown as DiveSiteWithHeader[]) {
      const kept = rowOfSite.get(row.dive_site_id);
      if (!kept || (row.selected && !kept.selected)) rowOfSite.set(row.dive_site_id, row);
    }
    return Array.from(rowOfSite.values());
  }
};

export const getDiveSitesHeadersBySiteId = async (diveSiteId: number) => {
  const { data, error } = await supabase
  .from("diveSiteHeaderPhotos")
    .select()
    .eq("dive_site_id", diveSiteId);

  if (error) {
    console.log("couldn't do it,", error);
  }

  if (data) {
      return data;
  }
};

/** Clears the selected flag on every header row of a dive site. Returns true when the update ran. */
export const clearDiveSitesHeadersBySiteId = async (diveSiteId: number): Promise<boolean> => {
const { error } = await supabase
  .from('diveSiteHeaderPhotos')
  .update({ selected: false })
  .eq('dive_site_id', diveSiteId);

if (error) {
  console.error('Error updating photos:', error);
  return false;
}
console.log('Successfully set selected to false for dive site:', diveSiteId);
return true;
};


/** The selected header row of a dive site, or null when the site has none. */
export const getExistingHeader = async (id: number): Promise<DiveSiteWithHeader | null> => {

  const { data, error } = await supabase
    .from("diveSiteHeaderPhotos")
    .select()
    .eq("dive_site_id", id)
    .eq("selected", true)

  if (error) {
    console.log("couldn't do it,", error);
    return null;
  }

  if (data && data.length > 0) {
    return data[0] as unknown as DiveSiteWithHeader;
  }
    return null;
};


export const updateHeaderPhoto = async (id: number) => {
  const { data, error } = await supabase
    .from("diveSiteHeaderPhotos")
    .update({"selected": true})
    .eq("id", id)
    .select();

  if (error) {
    console.error("couldn't update header photo:", error);
    return null;
  }

  if (data && data.length > 0) {
    // If updating a single selected photo, return the first result
    return data[0] as unknown as DiveSiteWithHeader;
  }

  return null;
};