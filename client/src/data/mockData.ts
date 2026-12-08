// MediaItem has a single source of truth: src/types/index.ts.
// This module only re-exports that type for backward compatibility with
// older imports. The sample/mock data arrays that used to live here were
// removed — nothing imported them and they shipped external sample URLs
// in the production tree.
export type { MediaItem } from '@/types';
