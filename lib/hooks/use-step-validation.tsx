import { useQuery } from "@tanstack/react-query"
import { MAP_CHECKS } from "@/lib/map-validation-registry"

/**
 * Whether the app already sees what a step asks for (`check` from the step's `confirm`). No check:
 * always valid. It asks again whenever the step is shown or the window gets focus (the person
 * usually goes to another screen to do it); `poll` also asks every few seconds while it doesn't
 * pass, for steps done right on the map (installing the app, turning on notifications).
 */
export function useStepValidation(check: string | undefined, { poll = false } = {}) {
	const validator = check ? MAP_CHECKS[check] : undefined

	const { data, isLoading } = useQuery({
		queryKey: ["map-check", check ?? "none"],
		queryFn: validator ?? (() => Promise.resolve(true)),
		staleTime: 0,
		enabled: !!validator,
		refetchInterval: (query) => (poll && query.state.data !== true ? 3000 : false),
	})

	return {
		valid: validator ? data === true : true,
		isLoading: isLoading && !!validator,
	}
}
