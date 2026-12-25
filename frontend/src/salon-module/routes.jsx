import Scope from './Scope';
import StylistRequestsPage from './features/appointments/StylistRequestsPage';
import RescheduleOfferPage from './features/appointments/RescheduleOfferPage';
import OrderHistoryPage from './features/appointments/OrderHistoryPage';
import RequestStatusPage from './features/appointments/RequestStatusPage';

const wrap = (page) => <Scope>{page}</Scope>;

export const moduleRoutes = [
  { path: '/stylist/requests', element: wrap(<StylistRequestsPage />) },
  { path: '/appointments/mine', element: wrap(<OrderHistoryPage />) },
  { path: '/appointments/:id/status', element: wrap(<RequestStatusPage />) },
  { path: '/appointments/:id/reschedule', element: wrap(<RescheduleOfferPage />) },
];
