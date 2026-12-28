import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

const SIDEBAR_CSS = readFileSync(resolve(process.cwd(), 'src/app/chat/sidebar/portal/portal-sidebar.css'), 'utf8')
const STYLES_CSS = readFileSync(resolve(process.cwd(), 'src/styles.css'), 'utf8')

/** The declarations of one rule, found by its exact selector. */
function ruleBody(source: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const start = source.search(new RegExp(`(^|\\n)${escaped} \\{`))

  expect(start).toBeGreaterThan(-1)

  const open = source.indexOf('{', start)

  return source.slice(open + 1, source.indexOf('}', open))
}

// The redesigned sidebar's two list scrollers: the agent cards carrying the chat sessions, and the
// Group chats section beside them.
const AGENT_SCROLL = ".portal-sidebar [data-slot='agent-section'] .portal-section-scroll"
const GROUP_SCROLL = ".portal-sidebar [data-slot='group-chats-section'] .portal-section-scroll"

describe('sidebar list scroll affordance', () => {
  it('HADESK-1363: the chat sessions scroller never strips its scrollbar', () => {
    // It used to declare scrollbar-width: none, so Linux (and any classic-bar platform) never drew
    // the affordance the Group chats list right below it showed.
    const agent = ruleBody(SIDEBAR_CSS, AGENT_SCROLL)

    expect(agent).not.toMatch(/scrollbar-width:\s*none/)
    expect(agent).not.toMatch(/\bscrollbar-none\b/)
    expect(agent).not.toMatch(/::-webkit-scrollbar/)
  })

  it('leaves the chat sessions to the same scrollbar contract as Group chats', () => {
    // Neither section declares its own scrollbar width or color: both inherit the app's shared
    // thin fade from styles.css, so whatever platform the app runs on draws the same bar on both.
    expect(ruleBody(SIDEBAR_CSS, AGENT_SCROLL)).not.toMatch(/scrollbar-(width|color):/)
    expect(ruleBody(SIDEBAR_CSS, GROUP_SCROLL)).not.toMatch(/scrollbar-(width|color):/)
  })

  it('keeps that shared bar the sidebar’s hover fade, not a page’s resting bar', () => {
    expect(STYLES_CSS).toMatch(/\*\s*\{\s*scrollbar-width:\s*thin;\s*scrollbar-color:\s*transparent transparent;\s*\}/)
    expect(STYLES_CSS).toMatch(
      /\*:hover\s*\{\s*scrollbar-color:\s*color-mix\(in srgb, var\(--dt-scrollbar-thumb\) 28%, transparent\) transparent;/
    )
  })
})
