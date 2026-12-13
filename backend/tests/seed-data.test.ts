import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { sampleEvents } from '../prisma/seed-events.js';
import { createEventSchema } from '../src/modules/events/event.schema.js';

const publicDir = resolve(import.meta.dirname, '../../frontend/public');

describe('sample events', () => {
  it('each has its own image that ships with the website', () => {
    const urls = sampleEvents.map((e) => e.imageUrl);

    expect(new Set(urls).size).toBe(sampleEvents.length);
    for (const url of urls) {
      expect(url.startsWith('/events/'), `${url} should be a website path`).toBe(true);
      expect(existsSync(resolve(publicDir, url.slice(1))), `${url} should exist in frontend/public`).toBe(true);
    }
  });

  it('use image URLs the API accepts, and do not depend on temporary remote links', () => {
    for (const { imageUrl } of sampleEvents) {
      expect(createEventSchema.shape.imageUrl.safeParse(imageUrl).success).toBe(true);
      expect(imageUrl).not.toContain('googleusercontent');
    }
  });
});
