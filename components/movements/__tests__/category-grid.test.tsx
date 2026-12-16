import { render, screen } from "@testing-library/react"
import { CategoryGrid } from "../quick-spend-ui-pieces"
import { TxType } from "@/lib/schemas/definitions"
import type { Category } from "@/lib/schemas/category"

const cat = (id: string, name: string, icon: string): Category =>
	({ id, name, icon, color: "bg-red-500", type: TxType.EXPENSE }) as unknown as Category

describe("CategoryGrid", () => {
	it("draws each category with the Mochila's stamp, not a coloured square", () => {
		const { container } = render(
			<CategoryGrid
				items={[cat("a", "Súper", "ShoppingCart"), cat("b", "Hogar", "Home")]}
				categoryId="a"
				setCategory={() => {}}
				loading={false}
			/>,
		)
		expect(screen.getByRole("button", { name: "Súper" })).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Hogar" })).toBeInTheDocument()
		// one decorative stamp per category, inside the Mochila's palette (CSS modules map to their key in jest)
		const stamps = container.querySelectorAll(".palette .stamp")
		expect(stamps).toHaveLength(2)
		stamps.forEach((stamp) => expect(stamp).toHaveAttribute("aria-hidden", "true"))
		expect(container.querySelector(".bg-red-500")).toBeNull()
	})
})
