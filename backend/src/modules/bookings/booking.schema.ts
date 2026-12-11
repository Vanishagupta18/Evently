import { z } from 'zod';

const message = 'Tickets must be a whole number of at least 1';

export const bookSchema = z.object({
  tickets: z.number(message).int(message).min(1, message),
});
