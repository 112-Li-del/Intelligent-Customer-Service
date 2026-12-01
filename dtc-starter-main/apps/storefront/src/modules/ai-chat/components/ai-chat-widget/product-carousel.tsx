import type { AiProductRecommendation } from "../../types"
import AnimatedList from "@modules/common/components/animated-list"
import ProductCard from "./product-card"

export default function ProductCarousel({
  products,
  animate,
}: {
  products?: AiProductRecommendation[]
  animate: boolean
}) {
  if (!products?.length) return null
  return (
    <AnimatedList
      role="region"
      aria-label="推荐商品"
      tabIndex={0}
      animate={animate}
      itemClassName="min-w-0 snap-start"
      onKeyDown={(event) => {
        if (
          event.target !== event.currentTarget ||
          !["ArrowLeft", "ArrowRight"].includes(event.key)
        )
          return
        const rail = event.currentTarget
        if (rail.scrollWidth <= rail.clientWidth) return
        event.preventDefault()
        rail.scrollBy({
          left:
            (event.key === "ArrowRight" ? 1 : -1) *
            ((rail.firstElementChild?.clientWidth ?? rail.clientWidth) + 8),
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        })
      }}
      className="mt-3 grid auto-cols-[min(85%,14rem)] grid-flow-col snap-x snap-mandatory gap-2 overflow-x-auto pb-2 small:grid-flow-row small:grid-cols-2"
    >
      {products.map((product, index) => (
        <ProductCard key={product.id} product={product} primary={index === 0} />
      ))}
    </AnimatedList>
  )
}
