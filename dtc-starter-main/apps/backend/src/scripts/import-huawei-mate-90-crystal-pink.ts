import { existsSync } from "node:fs"
import { resolve } from "node:path"
import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, ProductStatus } from "@medusajs/framework/utils"
import {
  createInventoryLevelsWorkflow,
  createProductVariantsWorkflow,
  createProductsWorkflow,
  setProductProductOptionsWorkflow,
  updateProductVariantsWorkflow,
  updateProductsWorkflow,
} from "@medusajs/medusa/core-flows"

// Default is preview. Set HUAWEI_MATE90_APPLY=YES only after reviewing the preview.
const APPLY = process.env.HUAWEI_MATE90_APPLY === "YES"
const BATCH = "huawei-mate-90-crystal-pink-2026-12"
const STOCK = 30
const COLOR_OPTION_TITLE = "颜色"
const VERSION_OPTION_TITLE = "存储空间"

const COLORS = [
  {
    value: "晶格粉",
    key: "CRYSTAL-PINK",
    image: "/catalog-preview/huawei-mate-90-crystal-pink-main.webp",
  },
  {
    value: "晶格绿",
    key: "CRYSTAL-GREEN",
    image: "/catalog-preview/huawei-mate-90-crystal-green-main.webp",
  },
  {
    value: "零度白",
    key: "ZERO-WHITE",
    image: "/catalog-preview/huawei-mate-90-zero-white-main.webp",
  },
  {
    value: "曜石黑",
    key: "OBSIDIAN-BLACK",
    image: "/catalog-preview/huawei-mate-90-obsidian-black-main.webp",
  },
] as const

const VERSIONS = [
  { value: "12GB+256GB", key: "12-256", price: 5999 },
  { value: "12GB+512GB", key: "12-512", price: 6999 },
  { value: "12GB+1TB", key: "12-1TB", price: 8499 },
] as const

const EXPECTED_VARIANTS = COLORS.flatMap((color) =>
  VERSIONS.map((version) => ({
    sku: `ZX-HUAWEI-MATE-90-${version.key}-${color.key}`,
    title: `${color.value} ${version.value}`,
    color: color.value,
    version: version.value,
    price: version.price,
    image: color.image,
  }))
)

const PRODUCT = {
  handle: "huawei-mate-90",
  title: "HUAWEI Mate 90",
  description:
    "华为 Mate 90，提供晶格粉、晶格绿、零度白和曜石黑四种配色，以及 12GB+256GB、12GB+512GB、12GB+1TB 三种存储版本。搭载麒麟9030与 HarmonyOS 7.0，采用 6.75 英寸 OLED 屏幕、第三代昆仑玻璃和 6600mAh 电池，支持 66W 有线与 50W 无线超级快充。",
  thumbnail: "/catalog-preview/huawei-mate-90-obsidian-black-main.webp",
  specs: [
    ["屏幕", "6.75 英寸 OLED，1-120Hz LTPO 自适应刷新率，FHD+ 2832 × 1280 像素"],
    ["处理器", "麒麟9030"],
    ["操作系统", "HarmonyOS 7.0"],
    ["存储", "12GB RAM + 256GB / 512GB / 1TB ROM，商城提供三种版本"],
    ["颜色", "晶格粉、晶格绿、零度白、曜石黑"],
    ["后置摄像头", "5000 万像素超光变主摄、4000 万像素超广角、5000 万像素超聚光长焦、第三代红枫原色摄像头"],
    ["前置摄像头", "1300 万像素超广角摄像头、3D 深感摄像头"],
    ["电池", "6600mAh（典型值）"],
    ["充电", "66W 华为有线超级快充，50W 华为无线超级快充，支持无线反向充电"],
    ["防护", "IP68 级 6 米抗水，IP69 级抗高温高压喷水"],
  ],
} as const

const PRODUCT_FIELDS = [
  "id",
  "handle",
  "description",
  "thumbnail",
  "metadata",
  "images.id",
  "images.url",
  "images.rank",
  "options.id",
  "options.title",
  "options.values.id",
  "options.values.value",
  "variants.id",
  "variants.sku",
  "variants.options.option.title",
  "variants.options.value",
  "variants.price_set.prices.currency_code",
  "variants.price_set.prices.amount",
] as const

function getOptionValues(product: any, title: string): string[] {
  return product.options
    ?.find((option: any) => option.title === title)
    ?.values?.map((value: any) => value.value) ?? []
}

export default async function importHuaweiMate90Variants({ container }: ExecArgs) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const loadProduct = async () => {
    const { data } = await query.graph({
      entity: "product",
      fields: [...PRODUCT_FIELDS],
      filters: { handle: PRODUCT.handle },
    })
    return data[0]
  }

  const initial = await loadProduct()
  if (initial?.metadata?.import_batch && initial.metadata.import_batch !== BATCH) {
    throw new Error(`商品 ${PRODUCT.handle} 已存在且不是本脚本创建，已停止以保护旧数据。`)
  }

  const expectedSkus = new Set(EXPECTED_VARIANTS.map((variant) => variant.sku))
  const unexpectedSkus = (initial?.variants ?? [])
    .map((variant: any) => variant.sku)
    .filter((sku: string | null) => sku && !expectedSkus.has(sku))
  if (unexpectedSkus.length) {
    throw new Error(`商品存在本脚本未定义的 SKU，已停止：${unexpectedSkus.join(", ")}`)
  }

  for (const color of COLORS) {
    const fileName = color.image.replace("/catalog-preview/", "")
    const imagePath = resolve("../storefront/public/catalog-preview", fileName)
    if (!existsSync(imagePath)) {
      throw new Error(`缺少商品图片：${imagePath}`)
    }
  }

  const currentColorValues = initial ? getOptionValues(initial, COLOR_OPTION_TITLE) : []
  const currentVersionValues = initial ? getOptionValues(initial, VERSION_OPTION_TITLE) : []
  const currentSkus = new Set((initial?.variants ?? []).map((variant: any) => variant.sku))
  const missingColors = COLORS.map((color) => color.value)
    .filter((value) => !currentColorValues.includes(value))
  const missingVersions = VERSIONS.map((version) => version.value)
    .filter((value) => !currentVersionValues.includes(value))
  const missingVariants = EXPECTED_VARIANTS.filter((variant) => !currentSkus.has(variant.sku))
  const existingImageUrls = new Set((initial?.images ?? []).map((image: any) => image.url))

  console.log(JSON.stringify({
    mode: APPLY ? "APPLY" : "PREVIEW",
    product: PRODUCT.title,
    handle: PRODUCT.handle,
    product_id: initial?.id ?? null,
    existing_product: Boolean(initial),
    current_variants: initial?.variants?.length ?? 0,
    expected_variants: EXPECTED_VARIANTS.length,
    colors: COLORS.map((color) => color.value),
    storage_versions: VERSIONS.map((version) => ({
      label: version.value,
      price_cny: version.price,
    })),
    missing_colors: missingColors,
    missing_storage_versions: missingVersions,
    missing_skus: missingVariants.map((variant) => variant.sku),
    images_to_add: COLORS.map((color) => color.image)
      .filter((url) => !existingImageUrls.has(url)),
    inventory_per_variant: STOCK,
  }, null, 2))

  if (!APPLY) {
    console.log("PREVIEW ONLY: 数据库未修改。确认后设置 HUAWEI_MATE90_APPLY=YES 再运行。")
    return
  }

  const { data: baseProducts } = await query.graph({
    entity: "product",
    fields: ["id", "categories.id"],
    filters: { handle: "huawei-pura-90-pro-max" },
  })
  const categoryId = baseProducts[0]?.categories?.[0]?.id

  const { data: stores } = await query.graph({
    entity: "store",
    fields: ["id", "default_sales_channel_id"],
  })
  const { data: profiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
    filters: { type: "default" },
  })
  const { data: warehouses } = await query.graph({
    entity: "stock_location",
    fields: ["id", "name"],
    filters: { name: "European Warehouse" },
  })
  const { data: colorOptions } = await query.graph({
    entity: "product_option",
    fields: ["id", "title", "is_exclusive", "values.id", "values.value"],
    filters: { title: COLOR_OPTION_TITLE, is_exclusive: false },
  })

  if (
    !categoryId ||
    !stores[0]?.default_sales_channel_id ||
    !profiles[0]?.id ||
    warehouses.length !== 1 ||
    colorOptions.length !== 1 ||
    colorOptions[0].is_exclusive === true
  ) {
    throw new Error("缺少商品分类、默认销售渠道、默认物流配置、European Warehouse 或共享颜色选项，已停止。")
  }

  const colorOptionId = colorOptions[0].id

  if (!initial) {
    const firstVariant = EXPECTED_VARIANTS[0]
    await createProductsWorkflow(container).run({
      input: {
        products: [{
          title: PRODUCT.title,
          handle: PRODUCT.handle,
          description: PRODUCT.description,
          status: ProductStatus.PUBLISHED,
          thumbnail: PRODUCT.thumbnail,
          images: COLORS.map((color, rank) => ({ url: color.image, rank })),
          category_ids: [categoryId],
          sales_channels: [{ id: stores[0].default_sales_channel_id }],
          shipping_profile_id: profiles[0].id,
          metadata: {
            import_batch: BATCH,
            preview_details: {
              specs: PRODUCT.specs.map(([label, value]) => [label, value]),
              reviews: [],
            },
          },
          options: [{
            title: VERSION_OPTION_TITLE,
            values: VERSIONS.map((version) => version.value),
          }],
          variants: [{
            title: firstVariant.title,
            sku: firstVariant.sku,
            manage_inventory: true,
            options: { [VERSION_OPTION_TITLE]: firstVariant.version },
            prices: [{ currency_code: "cny", amount: firstVariant.price }],
          }],
        }],
      },
    })
  }

  let product = await loadProduct()
  if (!product || product.metadata?.import_batch !== BATCH) {
    throw new Error("商品创建后校验失败。")
  }

  await updateProductsWorkflow(container).run({
    input: {
      selector: { id: product.id },
      update: {
        description: PRODUCT.description,
        thumbnail: PRODUCT.thumbnail,
        images: COLORS.map((color, rank) => ({ url: color.image, rank })),
        metadata: {
          ...(product.metadata ?? {}),
          import_batch: BATCH,
          preview_details: {
            specs: PRODUCT.specs.map(([label, value]) => [label, value]),
            reviews: [],
          },
        },
      },
    },
  })

  product = await loadProduct()
  let versionOption = product.options?.find((option: any) => option.title === VERSION_OPTION_TITLE)
  if (!versionOption) {
    throw new Error(`缺少规格选项 ${VERSION_OPTION_TITLE}。`)
  }
  const linkedVersionValues = new Set((versionOption.values ?? []).map((value: any) => value.value))
  const versionsToAdd = VERSIONS
    .filter((version) => !linkedVersionValues.has(version.value))
    .map((version) => ({ value: version.value }))
  if (versionsToAdd.length) {
    await setProductProductOptionsWorkflow(container).run({
      input: {
        product_id: product.id,
        update: [{
          product_option_id: versionOption.id,
          add: versionsToAdd,
        }],
      },
    })
  }

  product = await loadProduct()
  if (!product.options?.some((option: any) => option.title === COLOR_OPTION_TITLE)) {
    await setProductProductOptionsWorkflow(container).run({
      input: {
        product_id: product.id,
        add: [{ product_option_id: colorOptionId, product_option_value_ids: [] }],
      },
    })
  }

  product = await loadProduct()
  let colorOption = product.options?.find((option: any) => option.title === COLOR_OPTION_TITLE)
  if (colorOption?.id !== colorOptionId) {
    throw new Error("共享颜色选项关联失败。")
  }

  const linkedColors = new Set((colorOption.values ?? []).map((value: any) => value.value))
  const colorsToAdd = COLORS.map((color) => color.value)
    .filter((value) => !linkedColors.has(value))
  if (colorsToAdd.length) {
    const { data: freshColorOptions } = await query.graph({
      entity: "product_option",
      fields: ["id", "values.id", "values.value"],
      filters: { id: colorOptionId },
    })
    const allColorValues = freshColorOptions[0]?.values ?? []
    await setProductProductOptionsWorkflow(container).run({
      input: {
        product_id: product.id,
        update: [{
          product_option_id: colorOptionId,
          add: colorsToAdd.map((value) => {
            const existingValue = allColorValues.find((item: any) => item.value === value)
            return existingValue?.id ?? { value }
          }),
        }],
      },
    })
  }

  product = await loadProduct()
  const expectedBySku = new Map(EXPECTED_VARIANTS.map((variant) => [variant.sku, variant]))
  const variantOptionUpdates: Array<{
    id: string
    options: Record<string, string>
  }> = []
  for (const variant of product.variants ?? []) {
    if (!variant.sku) {
      throw new Error(`发现没有 SKU 的规格，已停止：${variant.id}`)
    }
    const expected = expectedBySku.get(variant.sku)
    if (!expected) {
      throw new Error(`发现意外 SKU，已停止：${variant.sku}`)
    }
    const optionMap = new Map(
      (variant.options ?? []).map((option: any) => [option.option?.title, option.value])
    )
    if (
      optionMap.has(VERSION_OPTION_TITLE) &&
      optionMap.get(VERSION_OPTION_TITLE) !== expected.version
    ) {
      throw new Error(`SKU ${variant.sku} 的存储版本与预期不一致。`)
    }
    if (optionMap.has(COLOR_OPTION_TITLE) && optionMap.get(COLOR_OPTION_TITLE) !== expected.color) {
      throw new Error(`SKU ${variant.sku} 的颜色与预期不一致。`)
    }
    if (!optionMap.has(COLOR_OPTION_TITLE)) {
      variantOptionUpdates.push({
        id: variant.id,
        options: {
          [VERSION_OPTION_TITLE]: expected.version,
          [COLOR_OPTION_TITLE]: expected.color,
        },
      })
    }
  }
  if (variantOptionUpdates.length) {
    await updateProductVariantsWorkflow(container).run({
      input: { product_variants: variantOptionUpdates },
    })
  }

  product = await loadProduct()
  const existingSkus = new Set((product.variants ?? []).map((variant: any) => variant.sku))
  const variantsToCreate = EXPECTED_VARIANTS.filter((variant) => !existingSkus.has(variant.sku))
  if (variantsToCreate.length) {
    await createProductVariantsWorkflow(container).run({
      input: {
        product_variants: variantsToCreate.map((variant) => ({
          product_id: product.id,
          title: variant.title,
          sku: variant.sku,
          manage_inventory: true,
          options: {
            [VERSION_OPTION_TITLE]: variant.version,
            [COLOR_OPTION_TITLE]: variant.color,
          },
          prices: [{ currency_code: "cny", amount: variant.price }],
        })),
      },
    })
  }

  const allSkus = EXPECTED_VARIANTS.map((variant) => variant.sku)
  const { data: inventory } = await query.graph({
    entity: "inventory_item",
    fields: ["id", "sku", "location_levels.location_id", "location_levels.stocked_quantity"],
    filters: { sku: allSkus },
  })
  const missingInventoryItems = allSkus
    .filter((sku) => !inventory.some((item: any) => item.sku === sku))
  if (missingInventoryItems.length) {
    throw new Error(`未找到以下 SKU 的库存项，已停止：${missingInventoryItems.join(", ")}`)
  }
  const inventoryWithoutWarehouseLevel = inventory.filter((item: any) =>
    !(item.location_levels ?? [])
      .some((level: any) => level?.location_id === warehouses[0].id)
  )
  if (inventoryWithoutWarehouseLevel.length) {
    await createInventoryLevelsWorkflow(container).run({
      input: {
        inventory_levels: inventoryWithoutWarehouseLevel.map((item: any) => ({
          inventory_item_id: item.id,
          location_id: warehouses[0].id,
          stocked_quantity: STOCK,
        })),
      },
    })
  }

  product = await loadProduct()
  const finalColors = getOptionValues(product, COLOR_OPTION_TITLE)
  const finalVersions = getOptionValues(product, VERSION_OPTION_TITLE)
  const finalSkus = new Set((product.variants ?? []).map((variant: any) => variant.sku))
  const imageUrls = new Set((product.images ?? []).map((image: any) => image.url))

  if (product.variants?.length !== EXPECTED_VARIANTS.length) {
    throw new Error(`最终 SKU 数量异常：${product.variants?.length}`)
  }
  if (!COLORS.every((color) => finalColors.includes(color.value))) {
    throw new Error(`颜色选项不完整：${finalColors.join(", ")}`)
  }
  if (!VERSIONS.every((version) => finalVersions.includes(version.value))) {
    throw new Error(`存储版本选项不完整：${finalVersions.join(", ")}`)
  }
  if (!EXPECTED_VARIANTS.every((variant) => finalSkus.has(variant.sku))) {
    throw new Error("最终 SKU 清单不完整。")
  }
  if (!COLORS.every((color) => imageUrls.has(color.image))) {
    throw new Error("商品图片未完整写入。")
  }

  for (const variant of product.variants ?? []) {
    if (!variant.sku) {
      throw new Error(`最终校验发现没有 SKU 的规格：${variant.id}`)
    }
    const expected = expectedBySku.get(variant.sku)
    if (!expected) {
      throw new Error(`最终校验发现意外 SKU：${variant.sku}`)
    }
    const optionMap = new Map(
      (variant.options ?? []).map((option: any) => [option.option?.title, option.value])
    )
    if (
      optionMap.get(VERSION_OPTION_TITLE) !== expected.version ||
      optionMap.get(COLOR_OPTION_TITLE) !== expected.color
    ) {
      throw new Error(`SKU ${variant.sku} 的颜色或存储版本不正确。`)
    }
    const cnyPrice = (variant.price_set?.prices ?? [])
      .find((price: any) => price.currency_code === "cny")
    if (Number(cnyPrice?.amount) !== expected.price) {
      throw new Error(`SKU ${variant.sku} 的价格不正确。`)
    }
  }

  console.log(`DONE: ${PRODUCT.title} 已配置 ${COLORS.length} 种颜色、${VERSIONS.length} 种存储版本，共 ${EXPECTED_VARIANTS.length} 个 SKU。`)
  console.log("请在管理后台核对价格、库存和销售渠道，并在商城前台逐个切换颜色与存储版本测试。")
}
