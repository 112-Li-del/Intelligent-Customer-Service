import { HttpTypes } from "@medusajs/types"
import { ArrowRight, Check, Sparkles } from "@medusajs/icons"
import AiChatTrigger from "@modules/ai-chat/components/ai-chat-trigger"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import GlareHover from "@modules/common/components/glare-hover"
import DecryptedText from "@modules/common/components/decrypted-text"
import SpotlightCard from "@modules/common/components/spotlight-card"
import StarBorder from "@modules/common/components/star-border"
import PlaceholderImage from "@modules/common/icons/placeholder-image"
import Image from "next/image"

type DiscoveryCardsProps = {
  products: HttpTypes.StoreProduct[]
  newestProducts: HttpTypes.StoreProduct[]
  collections: HttpTypes.StoreCollection[]
}

const categoryLabels: Record<string, string> = {
  sweatshirt: "卫衣系列",
  sweatpants: "休闲长裤",
  "t-shirt": "短袖上衣",
  shorts: "休闲短裤",
}

const ProductThumb = ({ product }: { product: HttpTypes.StoreProduct }) => {
  const image = product.thumbnail || product.images?.[0]?.url
  const label = categoryLabels[product.handle] || product.title

  return (
    <LocalizedClientLink href={`/products/${product.handle}`} className="group min-w-0 rounded-lg bg-[#F7F4EF] p-2 transition-shadow hover:ring-2 hover:ring-brand-orange/40">
      <div className="relative aspect-[4/3] overflow-hidden rounded">
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          sizes="(max-width: 768px) 30vw, 140px"
          className="object-contain transition-transform duration-300 motion-safe:group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-gray-300">
          <PlaceholderImage size={28} />
        </div>
      )}
      </div>
      <p className="mt-1.5 truncate text-xs font-medium text-brand-ink">{label}</p>
    </LocalizedClientLink>
  )
}

const CardHeading = ({ title }: { title: string }) => (
  <h2 className="text-lg font-bold leading-7 text-brand-ink">{title}</h2>
)

const CardLink = ({ href, children }: { href: string; children: string }) => (
  <LocalizedClientLink
    href={href}
    className="group mt-auto flex w-fit items-center gap-1.5 pt-5 text-sm font-semibold text-[#86511B] hover:text-[#C7511F] hover:underline"
  >
    {children}
    <ArrowRight className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-1" />
  </LocalizedClientLink>
)

const DiscoveryCards = ({ products, newestProducts, collections }: DiscoveryCardsProps) => {
  const firstCollection = collections[0]

  return (
    <section
      className="content-container relative z-10 -mt-16 small:-mt-24"
      aria-label="场景导购"
    >
      <div className="grid grid-cols-1 gap-5 xsmall:grid-cols-2 xl:grid-cols-4">
        <article className="discovery-card border border-white/70 bg-gradient-to-b from-white to-[#FDFAF5] backdrop-blur-sm">
          <CardHeading title="潮流服饰精选" />
          <p className="mt-1 text-xs leading-5 text-gray-500">
            从日常基础款，到值得尝试的新搭配
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {products.slice(0, 4).map((product) => (
              <ProductThumb key={product.id} product={product} />
            ))}
          </div>
          <CardLink
            href={
              firstCollection
                ? `/collections/${firstCollection.handle}`
                : "/store"
            }
          >
            查看全部精选
          </CardLink>
        </article>

        <article className="discovery-card border border-white/70 bg-gradient-to-b from-white to-[#FDFAF5] backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <CardHeading title="新品尖货速递" />
            <span className="rounded-full bg-[#AC3529] px-1.5 py-0.5 text-[9px] font-bold tracking-widest text-white">NEW</span>
          </div>
          <p className="mt-1 text-xs leading-5 text-gray-500">
            新上架商品集中看，快速找到新鲜感
          </p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {newestProducts.slice(0, 4).map((product) => (
              <ProductThumb key={product.id} product={product} />
            ))}
          </div>
          <CardLink href="/#new-products">逛逛本周新品</CardLink>
        </article>

        <article className="discovery-card overflow-hidden border border-white/70 bg-white/95 backdrop-blur-sm">
          <CardHeading title="预算友好清单" />
          <p className="mt-1 text-xs leading-5 text-gray-500">
            先看需求，再看价格，买得清楚也买得合适
          </p>
          <GlareHover className="mt-5 flex-1 rounded-lg bg-gradient-to-br from-[#FFF8EC] to-[#FDDFA0] p-5">
            <div className="absolute -bottom-10 -right-8 h-36 w-36 rounded-full border-[22px] border-brand-orange/25" />
            <p className="relative text-xs font-semibold uppercase tracking-[0.18em] text-gradient-amber [--amber-start:#8a5214] [--amber-end:#9b5900]">
              SMART CHOICES
            </p>
            <p className="relative mt-3 max-w-[180px] text-2xl font-bold leading-9 text-brand-navy">
              好价格，
              <br />
              也不必妥协品质
            </p>
            <div className="relative mt-5 flex items-center gap-2 text-xs font-medium text-[#7A531F]">
              <Check className="h-4 w-4" />
              价格与库存信息清晰可见
            </div>
          </GlareHover>
          <CardLink href="/store">按需求挑选好物</CardLink>
        </article>

        <SpotlightCard className="discovery-card overflow-hidden bg-gradient-to-br from-[#0D1B2A] via-brand-navy to-brand-navy-light text-white [--spotlight-color:rgba(254,189,105,0.2)]">
          <div aria-hidden="true" className="discovery-corners pointer-events-none absolute inset-2 opacity-30" />
          <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-brand-orange/10 blur-2xl" />
          <div className="relative flex items-start justify-between">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-orange text-brand-navy">
              <Sparkles className="sparkle-shine h-6 w-6" />
            </span>
            <span className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] tracking-wider text-brand-orange">
              <DecryptedText text="AI SELECT" />
            </span>
          </div>
          <h2 className="relative mt-5 text-xl font-bold">来财 AI 选品助手</h2>
          <p className="relative mt-2 text-sm leading-6 text-gray-300">
            不确定该买什么？告诉 AI 你的场景、预算和偏好。
          </p>
          <ul className="relative mt-4 space-y-2 text-xs text-gray-300">
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-brand-orange" />
              梳理真实需求
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-brand-orange" />
              辅助比较商品
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-brand-orange" />
              解答尺码与服务问题
            </li>
          </ul>
          <StarBorder className="relative mt-auto block rounded-full" color="#fff1d8">
            <AiChatTrigger
              query="你好，请帮我挑选商品。先通过几个问题了解我的使用场景、预算和偏好。"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand-orange py-3 text-sm font-bold text-brand-navy shadow-[0_0_20px_rgba(254,189,105,0.35)] hover:bg-brand-orange-hover"
            >
              开始专属导购
              <ArrowRight className="h-4 w-4" />
            </AiChatTrigger>
          </StarBorder>
        </SpotlightCard>
      </div>
    </section>
  )
}

export default DiscoveryCards
