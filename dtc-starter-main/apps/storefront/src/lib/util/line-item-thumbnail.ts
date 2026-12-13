import { HttpTypes } from "@medusajs/types"

const COLOR_IMAGES: Record<string, Record<string, string>> = {
  "huawei-mate-90": {
    "晶格粉": "huawei-mate-90-crystal-pink-main.webp",
    "晶格绿": "huawei-mate-90-crystal-green-main.webp",
    "零度白": "huawei-mate-90-zero-white-main.webp",
    "曜石黑": "huawei-mate-90-obsidian-black-main.webp",
  },
}

type LineItem =
  | HttpTypes.StoreCartLineItem
  | HttpTypes.StoreOrderLineItem

const getStringValues = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.filter((item): item is string => typeof item === "string")
  }

  if (value && typeof value === "object") {
    return Object.values(value).filter(
      (item): item is string => typeof item === "string"
    )
  }

  return []
}

/**
 * Cart thumbnails default to the product's primary image. Resolve the selected
 * color first so a non-primary variant does not show the wrong product photo.
 */
export const getLineItemThumbnail = (item: LineItem): string | undefined => {
  const productHandle = item.product_handle || item.variant?.product?.handle
  const colorImages = productHandle ? COLOR_IMAGES[productHandle] : undefined

  if (colorImages) {
    const optionValues = [
      ...getStringValues(item.variant_option_values),
      ...((item.variant?.options ?? []).map((option) => option.value)),
    ]
    const candidates = [
      item.variant?.title,
      item.variant_title,
      item.title,
      ...optionValues,
    ].filter((value): value is string => Boolean(value))

    const color = Object.keys(colorImages).find((name) =>
      candidates.some((value) => value === name || value.includes(name))
    )

    if (color) {
      return `/catalog-preview/${colorImages[color]}`
    }
  }

  return item.variant?.thumbnail || item.variant?.images?.[0]?.url || undefined
}
