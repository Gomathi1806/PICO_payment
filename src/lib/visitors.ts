/**
 * Sorts paywall visits by who made them, from the user agent each visitor
 * sends. That is self-declared: honest crawlers name themselves, but
 * anyone can send any text, so treat the result as an estimate.
 */

// Stored as the referrer when the checkout page is opened without one.
// A null referrer therefore means the paywall API was called directly,
// which browsers showing an embed don't do.
export const DIRECT_VISIT = 'direct';
export const SUBSTACK_VISIT = 'substack';
export const LINKEDIN_VISIT = 'linkedin';

export type VisitorKind = 'reader' | 'ai' | 'search' | 'tool' | 'unknown';
export type Visitor = { kind: VisitorKind; name: string; detail?: string };

const TRAINING = 'Collects pages for AI models';
const AI_SEARCH = 'Finds pages for AI search';
const ASKED = 'Fetches pages when a person asks';

const AI: [RegExp, string, string][] = [
  [/GPTBot/i, 'OpenAI · GPTBot', TRAINING],
  [/OAI-SearchBot/i, 'OpenAI · OAI-SearchBot', AI_SEARCH],
  [/ChatGPT-User/i, 'OpenAI · ChatGPT-User', ASKED],
  [/Claude-SearchBot/i, 'Anthropic · Claude-SearchBot', AI_SEARCH],
  [/Claude-User/i, 'Anthropic · Claude-User', ASKED],
  [/ClaudeBot|anthropic-ai/i, 'Anthropic · ClaudeBot', TRAINING],
  [/Perplexity-User/i, 'Perplexity · Perplexity-User', ASKED],
  [/PerplexityBot/i, 'Perplexity · PerplexityBot', AI_SEARCH],
  [/meta-externalagent/i, 'Meta · meta-externalagent', TRAINING],
  [/meta-externalfetcher/i, 'Meta · meta-externalfetcher', ASKED],
  [/Amazonbot/i, 'Amazon · Amazonbot', TRAINING],
  [/Bytespider/i, 'ByteDance · Bytespider', TRAINING],
  [/CCBot/i, 'Common Crawl · CCBot', TRAINING],
  [/MistralAI-User/i, 'Mistral · MistralAI-User', ASKED],
  [/DuckAssistBot/i, 'DuckDuckGo · DuckAssistBot', AI_SEARCH],
  [/cohere-ai/i, 'Cohere · cohere-ai', TRAINING],
];

const SEARCH: [RegExp, string][] = [
  [/Googlebot|GoogleOther|Google-InspectionTool/i, 'Google'],
  [/bingbot/i, 'Bing'],
  [/Applebot/i, 'Apple'],
  [/DuckDuckBot/i, 'DuckDuckGo'],
  [/YandexBot/i, 'Yandex'],
  [/Baiduspider/i, 'Baidu'],
  [/facebookexternalhit/i, 'Facebook preview'],
  [/Twitterbot/i, 'X preview'],
  [/LinkedInBot/i, 'LinkedIn preview'],
  [/Slackbot/i, 'Slack preview'],
  [/Discordbot/i, 'Discord preview'],
  [/TelegramBot/i, 'Telegram preview'],
  [/^WhatsApp\//i, 'WhatsApp preview'],
];

// "CUBOT" is a phone brand, hence the look-behind.
const AUTOMATED = /(?<!cu)bot\b|crawl|spider|probe|monitor|headless|compatible;/i;
const BROWSER = /^Mozilla\/5\.0 \([^)]+\).*(AppleWebKit|Gecko)\//i;

export function identifyVisitor(userAgent: string | null, referrer: string | null): Visitor {
  const ua = (userAgent ?? '').trim();
  for (const [pattern, name, detail] of AI) if (pattern.test(ua)) return { kind: 'ai', name, detail };
  for (const [pattern, name] of SEARCH) if (pattern.test(ua)) return { kind: 'search', name };
  if (!ua) return { kind: 'tool', name: 'No name given' };
  if (AUTOMATED.test(ua) || !BROWSER.test(ua)) {
    return { kind: 'tool', name: ua.split(/[\s/]/)[0].slice(0, 40) };
  }
  if (!referrer) return { kind: 'unknown', name: 'Browser-like, not seen on a page' };
  return { kind: 'reader', name: 'Reader' };
}

/** Where a reader came from, without the page path or any query string. */
export function visitSource(referrer: string): string {
  if (referrer === DIRECT_VISIT) return 'Opened directly';
  if (referrer === SUBSTACK_VISIT) return 'Substack card';
  if (referrer === LINKEDIN_VISIT) return 'LinkedIn card';
  try {
    return new URL(referrer).host;
  } catch {
    return 'Other';
  }
}
