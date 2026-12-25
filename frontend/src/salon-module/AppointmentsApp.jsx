import { MemoryRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ModuleContext } from './ModuleContext';
import { setAuthToken } from './api/http';
import { moduleRoutes } from './routes';

/**
 * Drop-in screen group for an app that switches pages with state (no URL router).
 * It carries its own in-memory router, so it never touches the address bar or App.jsx routing.
 *
 *   <AppointmentsApp role="stylist" token={token} />                      stylist inbox: accept / reject / new time
 *   <AppointmentsApp role="customer" token={token} />                     customer: my orders (+ confirm a new time)
 *   <AppointmentsApp role="customer" token={token} appointmentId={id}     request status after "Proceed to Booking"
 *       onProceedToPay={(booking) => ...} onChooseStylist={() => ...} />
 *
 * token: the JWT from the login screen (stylists: see scripts/mintStylistToken.js).
 * onProceedToPay(booking): called instead of navigating, booking has _id and totalAmount.
 * onChooseStylist(), onChat(booking): optional; the buttons only appear when you pass them.
 */
export default function AppointmentsApp({ role = 'customer', token, appointmentId, onProceedToPay, onChooseStylist, onChat }) {
  setAuthToken(token); // idempotent; must be set before the screens below start fetching

  const start = appointmentId
    ? `/appointments/${appointmentId}/status`
    : role === 'stylist' ? '/stylist/requests' : '/appointments/mine';

  return (
    <ModuleContext.Provider value={{ onProceedToPay, onChooseStylist, onChat }}>
      <MemoryRouter key={start} initialEntries={[start]}>
        <Routes>
          {moduleRoutes.map((r) => <Route key={r.path} {...r} />)}
          <Route path="*" element={<Navigate to={start} replace />} />
        </Routes>
      </MemoryRouter>
    </ModuleContext.Provider>
  );
}
