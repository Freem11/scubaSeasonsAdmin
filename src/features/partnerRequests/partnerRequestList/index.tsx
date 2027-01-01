import { useEffect } from 'react';
import PartnerRequestListView from './view';
import { usePartnerRequestsStore } from '../store';

export default function PartnerRequestList() {
  const partnerRequests = usePartnerRequestsStore((s) => s.items);
  const load = usePartnerRequestsStore((s) => s.load);

  useEffect(() => {
    load();
  }, [load]);

  return <PartnerRequestListView partnerRequestsList={partnerRequests} />;
}
