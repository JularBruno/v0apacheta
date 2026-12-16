import { useMutation, useQueryClient } from '@tanstack/react-query'
import { putUser } from '@/lib/actions/user'
import { User } from '@/lib/schemas/user'
import { MAP_VERSION, type MapRoute } from '@/lib/trail/map-route'

/**
 * Saves where the user is on the map (in this map's ids, so with `mapVersion`), and the side of
 * the fork once they've picked one.
 */
export function useUpdateMapLevel() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: async ({ mapLevel, mapRoute }: { mapLevel: string; mapRoute?: MapRoute | null }) =>
			putUser({ mapLevel, mapVersion: MAP_VERSION, ...(mapRoute ? { mapRoute } : {}) }),
		onSuccess: (updatedUser) => {
			queryClient.setQueryData(['user-profile'], (old: User) =>
				old
					? { ...old, mapLevel: updatedUser.mapLevel, mapRoute: updatedUser.mapRoute, mapVersion: updatedUser.mapVersion }
					: updatedUser,
			)
		},
		onError: (err) => {
			console.error("[useUpdateMapLevel] error:", err)
		},
	})
}
