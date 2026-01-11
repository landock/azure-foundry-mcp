import { Conversation } from '../types/index.js';
import { ENV } from '../config/env.js';
import { logger } from '../utils/logger.js';

const TTL_MS = ENV.CONVERSATION_TTL_HOURS * 60 * 60 * 1000;
const CLEANUP_INTERVAL_MS = ENV.CLEANUP_INTERVAL_MINUTES * 60 * 1000;

class ConversationStore {
  private map = new Map<string, Conversation>();

  get(id: string): Conversation | undefined {
    const conv = this.map.get(id);
    if (conv) {
      conv.lastAccessedAt = new Date();
    }
    return conv;
  }

  set(id: string, conv: Conversation): void {
    this.map.set(id, conv);
  }

  delete(id: string): boolean {
    return this.map.delete(id);
  }

  entries(): IterableIterator<[string, Conversation]> {
    return this.map.entries();
  }

  size(): number {
    return this.map.size;
  }

  startEvictionLoop(): void {
    const interval = setInterval(() => {
      const now = Date.now();
      const toDelete: string[] = [];

      for (const [id, conv] of this.map) {
        if (now - conv.lastAccessedAt.getTime() > TTL_MS) {
          logger.info({ conversationId: id }, 'Evicting stale conversation');
          toDelete.push(id);
        }
      }

      for (const id of toDelete) {
        this.map.delete(id);
      }

      if (toDelete.length > 0) {
        logger.info(
          { evictedCount: toDelete.length, totalActive: this.map.size },
          'Eviction loop completed',
        );
      }
    }, CLEANUP_INTERVAL_MS);

    interval.unref();
    logger.info(
      {
        ttlHours: ENV.CONVERSATION_TTL_HOURS,
        cleanupIntervalMinutes: ENV.CLEANUP_INTERVAL_MINUTES,
      },
      'Started conversation eviction loop',
    );
  }
}

export const conversationStore = new ConversationStore();
conversationStore.startEvictionLoop();
