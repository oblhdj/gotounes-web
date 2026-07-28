// Barrel: re-exports the data-access API from the domain repository modules.
// Prefer importing directly from "@/lib/repositories/*" in new code; this file
// exists so existing "@/lib/data" imports keep working during the migration.
export { getCurrentUser } from "@/lib/repositories/auth.repository";
export {
  getDestinations,
  getExploreDestinations,
  getMapDestinations,
  getFeaturedDestinations,
  getDestinationDetailById,
  getFilterOptions,
  type DestinationFilters,
  type ExploreFilters,
  type ReviewWithProfile,
} from "@/lib/repositories/destinations.repository";
export {
  getFavoritesForUser,
  getFavoriteDestinations,
} from "@/lib/repositories/favorites.repository";
export { getProfile, getProfileDashboard } from "@/lib/repositories/profiles.repository";
