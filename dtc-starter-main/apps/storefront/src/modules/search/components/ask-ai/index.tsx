"use client"

import { openAiChat } from "@lib/util/ai-chat-events"
import { Sparkles } from "@medusajs/icons"
import StarBorder from "@modules/common/components/star-border"

export default function AskSearchAi({ query }: { query: string }) {
  return (
    <StarBorder className="relative mt-3 inline-flex rounded-lg" color="#E8A020" speed="6s">
      <button
        type="button"
        className="inline-flex items-center gap-2 rounded-lg bg-brand-navy px-3 py-2 text-sm font-semibold text-brand-orange hover:bg-brand-navy-light"
        onClick={() => openAiChat({
          scope: "catalog",
          query: `我在商城搜索「${query}」时没有找到商品。能帮我推荐合适的商品吗？`,
        })}
      >
        <Sparkles aria-hidden="true" className="h-4 w-4" />
        问问来财 AI 导购 <span aria-hidden="true">→</span>
      </button>
    </StarBorder>
  )
}
