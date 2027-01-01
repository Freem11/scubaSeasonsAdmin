import { useState, useEffect } from 'react';
import { fetchAllBucketKeys } from '../../api/r2/cloudflareAWSCalls';
import Button from '../../shared/ui/button';
import style from './styles.module.scss';
import { 
  getSeaLifeWaitPhotoLinks,
  getSeaLifePhotoLinks,
  getDiveSiteReviewPhotoLinks,
  getProfilePhotoLinks,
  getDiveSiteHeaderPhotoLinks
} from '../../api/supabase/cleanupCalls';

const PUBLIC_BASE_URL = 'https://pub-c089cae46f7047e498ea7f80125058d5.r2.dev/';

const PhotoAuditTool = () => {
  const [orphans, setOrphans] = useState<string[]>([]); // In Bucket, Not in DB
  const [brokenLinks, setBrokenLinks] = useState<string[]>([]); // In DB, Not in Bucket
  const [loading, setLoading] = useState(true);

  const runAudit = async () => {
    setLoading(true);
    try {
      // 1. Fetch Cloudflare Keys
      const bucketKeys = await fetchAllBucketKeys();
      const bucketKeySet = new Set(bucketKeys.map(k => k.toLowerCase().trim()));

      // 2. Fetch all DB records concurrently
      const [seaWait, seaLife, reviews, profiles, headers] = await Promise.all([
        getSeaLifeWaitPhotoLinks(),
        getSeaLifePhotoLinks(),
        getDiveSiteReviewPhotoLinks(),
        getProfilePhotoLinks(),
        getDiveSiteHeaderPhotoLinks()
      ]);

      // 3. Extract and normalize DB keys
      const rawDbResults = [...seaWait, ...seaLife, ...reviews, ...profiles, ...headers].flat(Infinity);
      
      const dbKeys = rawDbResults.map((item) => {
        const url = item.photoFile || item.photoPath || item.profilePhoto || item.diveSiteProfilePhoto || "";
        // Clean the URL to get the raw filename
        return decodeURIComponent(url)
          .split("/")
          .pop()
          ?.replace(/[^a-z0-9._-]/gi, '')
          .toLowerCase()
          .trim();
      }).filter((k): k is string => typeof k === 'string' && k !== '');

      const dbKeySet = new Set(dbKeys);

      // --- SCENARIO A: In Bucket, NOT in DB (Orphans) ---
      const orphanedFiles = bucketKeys.filter(key => !dbKeySet.has(key.toLowerCase().trim()));

      // --- SCENARIO B: In DB, NOT in Bucket (Broken Links) ---
      const missingFiles = dbKeys.filter(key => !bucketKeySet.has(key));

      setOrphans(orphanedFiles);
      setBrokenLinks(missingFiles);
    } catch (err) {
      console.error("Audit failed", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runAudit();
  }, []);

  // `ss-tool` is the root class of a tool with no record: the region then uses the tokens of the room.
  if (loading) return <div className="ss-tool"><p className="ss-note">Running deep audit on ~1,600+ records...</p></div>;

  return (
    <div className="ss-tool">
      <div className={style.top}>
        {/* The title of the page is the <h1> of the shell. The smoke runner reads each <h2> of this tool, so this title is not an <h2>. */}
        <p className="ss-title" role="heading" aria-level={2}>Data Integrity Audit</p>
        <Button variant="secondary" type="button" onClick={runAudit}>Re-run Audit</Button>
      </div>

      {/* SECTION 1: ORPHANS */}
      <section className="ss-surface ss-card">
        <h2 className="ss-heading">1. Orphaned Files ({orphans.length})</h2>
        <p className="ss-note ss-prose">These files exist in <strong>Cloudflare R2</strong> but have no reference in <strong>Supabase</strong>. (Safe to delete?)</p>
        <div className={style.grid}>
          {orphans.map((key) => (
            <div key={`orphan-${key}`} className={style.tile}>
              <div className={`ss-media ${style.photo}`}>
                <img src={`${PUBLIC_BASE_URL}${key}`} alt="orphan" loading="lazy" />
              </div>
              <p className={style.name}>{key}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2: BROKEN LINKS */}
      <section className="ss-surface ss-card">
        <h2 className="ss-heading">2. Broken Database Records ({brokenLinks.length})</h2>
        <p className="ss-note ss-prose">These filenames are in your <strong>Supabase</strong> tables, but the files are missing from <strong>Cloudflare</strong>.</p>
        <div className={style.grid}>
          {brokenLinks.map((key, index) => (
            <div key={`broken-${key}-${index}`} className={`${style.tile} ${style.tileMissing}`}>
               <div className={style.missing}>
                 File Missing in Bucket
               </div>
               <p className={style.name}>{key}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default PhotoAuditTool;
