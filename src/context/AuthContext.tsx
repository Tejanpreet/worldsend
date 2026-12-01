/**
 * AuthContext — Shared Authentication Session State.
 *
 * Owner: Member 1 (Foundation, Navigation, Auth, Wallet & Profile)
 * Phase 2 Reference: Section 2.1
 *
 * What to build:
 * - Provide `{ session, loading, signOut }`.
 * - Restore the Supabase session from AsyncStorage on launch (`loading: true` until resolved).
 * - Subscribe to `supabase.auth.onAuthStateChange`.
 * - Wrap the whole app in `src/app/_layout.tsx`.
 */

export {};
