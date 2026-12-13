import { HttpTypes } from "@medusajs/types"
import { isVariantInStock } from "@lib/util/inventory"

const DEFAULT_VARIANT_COLOR: Record<string, string> = {
  "huawei-mate-90": "曜石黑",
}

export const getPreferredDefaultColor = (handle?: string | null) =>
  handle ? DEFAULT_VARIANT_COLOR[handle] : undefined

export const getVariantColor = (
  product: HttpTypes.StoreProduct,
  variant?: HttpTypes.StoreProductVariant
) => {
  const colorOption = product.options?.find((option) => option.title === "颜色")

  return variant?.options?.find(
    (option) => option.option_id === colorOption?.id
  )?.value
}

export const getDefaultVariant = (product: HttpTypes.StoreProduct) => {
  const preferredColor = getPreferredDefaultColor(product.handle)

  if (preferredColor) {
    const preferredVariants = (product.variants ?? []).filter(
      (variant) => getVariantColor(product, variant) === preferredColor
    )
    const preferredVariant =
      preferredVariants.find(isVariantInStock) ?? preferredVariants[0]

    if (preferredVariant) {
      return preferredVariant
    }
  }

  return product.variants?.find(isVariantInStock) ?? product.variants?.[0]
}
