import type { MetadataRoute } from 'next'
import { site } from '@/lib/site'

/**
 * Search engines and AI assistants may read every public page. They are named one by one so the
 * welcome is explicit, even for bots that skip the catch-all rule. Only the admin and APIs are closed.
 */
const BOTS = [
  // Search engines
  'Googlebot', 'Bingbot', 'DuckDuckBot', 'Applebot', 'YandexBot', 'Baiduspider',
  // OpenAI (ChatGPT)
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User',
  // Anthropic (Claude)
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'anthropic-ai',
  // Perplexity
  'PerplexityBot', 'Perplexity-User',
  // Google Gemini and Apple Intelligence
  'Google-Extended', 'Applebot-Extended',
  // Others
  'Meta-ExternalAgent', 'Meta-ExternalFetcher', 'Amazonbot', 'DuckAssistBot', 'MistralAI-User', 'cohere-ai', 'CCBot', 'YouBot',
]

const access = { allow: '/', disallow: ['/studio', '/api/'] }

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', ...access }, { userAgent: BOTS, ...access }],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  }
}
