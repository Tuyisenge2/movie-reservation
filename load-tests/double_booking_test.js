import http from 'k6/http';
import { check } from 'k6';
import { Counter } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:8080';
const SHOWTIME_ID = Number(__ENV.SHOWTIME_ID || 2);
// evvery time change the seat id because after running test , the seat status  iin move seat is change to booked or helo
const SEAT_ID = Number(__ENV.SEAT_ID || 5);
const TOKEN = __ENV.TOKEN ||
  'eyJhbGciOiJIUzM4NCJ9.eyJzdWIiOiJ0ZXN0dXNlciIsInJvbGUiOiJBRE1JTiIsImlhdCI6MTc5MTQ4NDg4OCwiZXhwIjoxNzkxNTcxMjg4fQ.QbvH9TDz-HvkyGnTOt8U2tefQJoMW_IVr1J-Hg9nifxSkiH6wQIbdaXZAbeGppTO';

const bookingCreated = new Counter('booking_created');
const bookingConflict = new Counter('booking_conflict');
const unexpectedResponse = new Counter('unexpected_response');

export const options = {
  scenarios: {
    same_seat_race: {
      executor: 'per-vu-iterations',
      vus: 50,
      iterations: 1,
      maxDuration: '30s',
      gracefulStop: '0s',
    },
  },
  thresholds: {
    booking_created: ['count==1'],
    booking_conflict: ['count==49'],
    unexpected_response: ['count==0'],
    checks: ['rate==1'],
  },
};

export default function () {
  const response = http.post(
    `${BASE_URL}/api/bookings/reserve`,
    JSON.stringify({
      showtimeId: SHOWTIME_ID,
      seatIds: [SEAT_ID],
    }),
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${TOKEN}`,
      },
      tags: { endpoint: 'reserve_same_seat' },
    },
  );

  // Record every result so thresholds can verify the exact totals.
  bookingCreated.add(response.status === 201 ? 1 : 0);
  bookingConflict.add(response.status === 409 ? 1 : 0);
  unexpectedResponse.add(
    response.status !== 201 && response.status !== 409 ? 1 : 0,
  );

  check(response, {
    'request is accepted once or rejected as already reserved': (result) =>
      result.status === 201 || result.status === 409,
  });

  if (response.status !== 201 && response.status !== 409) {
    console.error(
      `Unexpected response: status=${response.status} body=${response.body}`,
    );
  }
}
4