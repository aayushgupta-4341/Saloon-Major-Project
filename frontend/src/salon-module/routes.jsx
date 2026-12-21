import Scope from './Scope';
import SalonListPage from './features/salons/SalonListPage';
import SalonDetailPage from './features/salons/SalonDetailPage';
import StylistRequestsPage from './features/appointments/StylistRequestsPage';
import RescheduleOfferPage from './features/appointments/RescheduleOfferPage';
import OrderHistoryPage from './features/appointments/OrderHistoryPage';
import RequestStatusPage from './features/appointments/RequestStatusPage';

const wrap = (page) => <Scope>{page}</Scope>;

/** Use later inside the team's router: moduleRoutes.map(r => <Route key={r.path} {...r} />) */
export const moduleRoutes = [
  { path: '/salons', element: wrap(<SalonListPage />) },
  { path: '/salons/:id', element: wrap(<SalonDetailPage />) },
  { path: '/stylist/requests', element: wrap(<StylistRequestsPage />) },
  { path: '/appointments/:id/reschedule', element: wrap(<RescheduleOfferPage />) },
  { path: '/appointments/mine', element: wrap(<OrderHistoryPage />) },
  { path: '/appointments/:id/status', element: wrap(<RequestStatusPage />) },
];
