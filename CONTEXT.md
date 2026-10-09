# Movie Reservation

This context manages time-bound seat holds, customer bookings, and the payments that make those bookings final.

## Language

**Booking**:
A customer's request for one or more seats at a showtime. A booking is pending while its seats are held and confirmed only after payment succeeds.
_Avoid_: Order, transaction

**Seat hold**:
A temporary claim on a showtime seat while a pending booking is awaiting payment.
_Avoid_: Booking, reservation lock

**Payment attempt**:
One attempt to pay for a booking through a payment provider. A booking may have several payment attempts but at most one successful payment outcome.
_Avoid_: Stripe session, transaction

**Confirmed booking**:
A booking whose payment has been verified by the backend and whose seats are permanently assigned for the showtime.
_Avoid_: Successful session

**Payment provider**:
The external system that authorizes and processes payment; Stripe is the initial provider.
_Avoid_: Bank
