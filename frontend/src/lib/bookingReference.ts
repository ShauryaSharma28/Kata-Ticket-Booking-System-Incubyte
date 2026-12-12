/** Short, readable booking reference taken from the booking's UUID. */
export const bookingReference = (bookingId: string) => bookingId.slice(0, 8).toUpperCase();
