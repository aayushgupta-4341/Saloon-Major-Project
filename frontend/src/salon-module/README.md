# salon-module (Yedu): appointment requests, customer side and stylist side

Screens: stylist inbox (accept / reject / offer new time / complete), customer "My orders",
request status (accepted, rejected, waiting), customer confirms or declines a new time.

## Use it from App.jsx (no router needed)
```jsx
import AppointmentsApp from './salon-module/AppointmentsApp';

<AppointmentsApp role="stylist" token={token} />                       // stylist inbox
<AppointmentsApp role="customer" token={token} />                      // my orders
<AppointmentsApp role="customer" token={token} appointmentId={id}      // status after booking
   onProceedToPay={(booking) => openPayment(booking)}                  // booking._id, booking.totalAmount
   onChooseStylist={() => openStylistList()} />
```
`token` is the JWT from the login. It talks to `http://localhost:5000/api/appointments`
(`VITE_SALON_API_URL` overrides). All CSS is scoped under `.sm`, so it cannot change other pages.

## Create a request from the cart ("Proceed to Booking")
POST /api/appointments with the customer token:
`{ "stylistId": "...", "services": [{ "name": "Hair Cut" }], "scheduledAt": "2026-12-26T05:30:00.000Z", "serviceAddress": "..." }`
Price and duration are read from the stylist's own services on the server. The response `data._id` is the
`appointmentId` for the status screen.
