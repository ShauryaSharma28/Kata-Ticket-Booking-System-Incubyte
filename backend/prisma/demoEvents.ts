import type { Prisma } from '@prisma/client';

/** Unsplash photo (free to use under the Unsplash licence), sized for posters. */
const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=1200&q=80&auto=format&fit=crop`;

const DAY_MS = 24 * 60 * 60 * 1000;

/** A date `days` from now at the given local hour, so demo events are always upcoming. */
function inDays(days: number, hour: number): Date {
  const date = new Date(Date.now() + days * DAY_MS);
  date.setHours(hour, 0, 0, 0);
  return date;
}

/**
 * DEMO DATA: fictional events used to show the UI, locally and on the public demo deployment.
 * Never load this into a real production system.
 * Includes one sold-out and one nearly sold-out event to display those states.
 */
export function demoEvents(): Prisma.EventCreateManyInput[] {
  return [
    { code: 'NEON-SKYLINE', name: 'Neon Skyline Live', venue: 'Aurora Arena', category: 'concert', dateTime: inDays(6, 20), ticketPrice: 2499, seatsAvailable: 420, imageUrl: photo('1470229722913-7c0e2dbbafd3') },
    { code: 'BASSLINE-27', name: 'Bassline Festival 2027', venue: 'Riverside Grounds', category: 'concert', dateTime: inDays(21, 16), ticketPrice: 3499, seatsAvailable: 1500, imageUrl: photo('1516450360452-9312f5e86fc7') },
    { code: 'MIDNIGHT-JAZZ', name: 'Midnight Jazz Sessions', venue: 'Blue Lantern Club', category: 'concert', dateTime: inDays(3, 21), ticketPrice: 1299, seatsAvailable: 3, imageUrl: photo('1514525253161-7a46d19cd819') },
    { code: 'ACOUSTIC-STARS', name: 'Acoustic Under the Stars', venue: 'Hilltop Amphitheatre', category: 'concert', dateTime: inDays(34, 19), ticketPrice: 999, seatsAvailable: 0, imageUrl: photo('1493225457124-a3eb161ffa5f') },
    { code: 'FUTURESTACK-27', name: 'FutureStack Developer Summit', venue: 'Expo Centre, Hall A', category: 'conference', dateTime: inDays(12, 9), ticketPrice: 4999, seatsAvailable: 800, imageUrl: photo('1540575467063-178a50c2df87') },
    { code: 'DESIGN-FWD', name: 'Design Forward Conference', venue: 'Lakeside Convention Centre', category: 'conference', dateTime: inDays(27, 10), ticketPrice: 3999, seatsAvailable: 350, imageUrl: photo('1505373877841-8d25f7d46678') },
    { code: 'AI-PRACTICE', name: 'AI in Practice Forum', venue: 'Tech Park Auditorium', category: 'conference', dateTime: inDays(45, 10), ticketPrice: 2999, seatsAvailable: 260, imageUrl: photo('1475721027785-f74eccf877e2') },
    { code: 'CITY-DERBY', name: 'City Derby Night', venue: 'Central Stadium', category: 'sports', dateTime: inDays(9, 19), ticketPrice: 1499, seatsAvailable: 5000, imageUrl: photo('1574629810360-7efbbe195018') },
    { code: 'MONSOON-RUN', name: 'Monsoon Marathon 2027', venue: 'Seafront Promenade', category: 'sports', dateTime: inDays(40, 6), ticketPrice: 799, seatsAvailable: 2000, imageUrl: photo('1461896836934-ffe607ba8211') },
    { code: 'HOOPS-FINAL', name: 'Champions Basketball Finals', venue: 'Indoor Sports Arena', category: 'sports', dateTime: inDays(16, 20), ticketPrice: 1999, seatsAvailable: 900, imageUrl: photo('1546519638-68e109498ffc') },
    { code: 'LAST-CURTAIN', name: 'The Last Curtain', venue: 'Royal Playhouse', category: 'theatre', dateTime: inDays(8, 19), ticketPrice: 1799, seatsAvailable: 180, imageUrl: photo('1503095396549-807759245b35') },
    { code: 'MIDSUMMER-RE', name: "A Midsummer Night's Dream: Reimagined", venue: 'Grand Opera House', category: 'theatre', dateTime: inDays(24, 19), ticketPrice: 2199, seatsAvailable: 240, imageUrl: photo('1507676184212-d03ab07a01bf') },
    { code: 'IMPROV-NIGHT', name: 'Improv Comedy Night', venue: 'The Little Stage', category: 'theatre', dateTime: inDays(5, 21), ticketPrice: 599, seatsAvailable: 90, imageUrl: null },
  ];
}
