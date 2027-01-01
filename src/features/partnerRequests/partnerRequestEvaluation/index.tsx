import {
  grabPartnerRequestById,
  insertNewShop,
  updateValidatePartnerRequestByUserId,
  updateProfileByUserId
} from '../../../api/supabase/partnerRequestSupabaseCalls';
import { usePartnerRequestsStore } from '../store';
import { useCallback, useEffect, useState } from 'react';
import PartnerRequestEvalView from './view';

export default function PartnerRequestEval() {
  const selectedPartnerRequest = usePartnerRequestsStore((s) => s.selected);
  const select = usePartnerRequestsStore((s) => s.select);
  // `reload`, not `load`: the read after a write sets the list with no check, as before the store.
  const reload = usePartnerRequestsStore((s) => s.reload);
  const [isLoading, setIsLoading] = useState(false)

  const onApprove = useCallback(async () => {
    if (selectedPartnerRequest?.id) {
      try {
        setIsLoading(true);
        const partnerRequestById = await grabPartnerRequestById(selectedPartnerRequest.id);
        await insertNewShop(partnerRequestById);
        await updateValidatePartnerRequestByUserId(partnerRequestById.userId, true);
        await updateProfileByUserId(partnerRequestById.userId, true);
        select(null);
        await reload();
      } catch (e) {
        console.log(e);
      } finally {
        setIsLoading(false);
      }
    }
  }, [selectedPartnerRequest?.id, reload, select])

  const onReject = useCallback(async () => {
    if (selectedPartnerRequest?.id) {
      try {
        setIsLoading(true);
        await updateValidatePartnerRequestByUserId(selectedPartnerRequest.userId, false);
        await updateProfileByUserId(selectedPartnerRequest.userId, false);
        select(null);
        await reload();
      } catch (e) {
        console.log(e);
      } finally {
        setIsLoading(false);
      }
    }
  }, [selectedPartnerRequest?.id, selectedPartnerRequest?.userId, reload, select])

    useEffect(() => {
        return () => {
            select(null);
        }
    }, [select]);

  return (
    <PartnerRequestEvalView
      onReject={onReject}
      isLoading={isLoading}
      onApprove={onApprove}
      partnerData={selectedPartnerRequest}
    />
  );
}
