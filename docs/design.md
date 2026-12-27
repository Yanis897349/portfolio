# Design and interaction notes

The first screen should answer who Yanis is, what he builds and how to reach him. Keep the name and links together. The paper plane tracks reading progress, then reappears between sketches of Paris and Beijing at the end of the page.

## Reading and navigation

- [Pierre’s portfolio](https://www.pierre.software/en) and [his explanation](https://www.pierre.software/en/blog/why-this-site-is-so-simple) inspired the short introduction and the quiet index beside the text. Newsreader headings break up the Geist body copy.
- Both fonts are self-hosted and preloaded. If Geist loads late, keep the fallback for the current page so the introduction stays in place. Newsreader can swap in after first paint. This follows [web.dev’s font loading guidance](https://web.dev/articles/font-best-practices).
- The index takes its cue from [Rare UI’s rail](https://www.rareui.com/components/railtoc). Both the desktop index and the phone menu show a plane following the progress line. It turns around when scrolling up. A solid line marks sections already reached. Unvisited stops have a dashed line. Reachable headings keep their actual anchor positions even when several later headings share the bottom of the page.
- The [FAQ](https://www.rareui.com/components/faq) inspired the three questions in place of the skills table. The first covers the stack. The others link to concrete examples. Native disclosures keep replies available without scripting. Arrow keys move between questions, Home and End jump to the first and last, and Escape closes a reply.
- [Inline AI Status](https://www.rareui.com/components/aistatus) and [Streaming Response](https://www.rareui.com/components/streamingresponse) inspired the writing indicator and the pace of the introduction. The copy is written in advance in both languages. All animation happens locally.
- The first visit uses white, including on a dark OS. Restore a saved theme before paint. The active language uses a heavier weight. The theme control is a half-filled circle beside EN and FR. Land directly on a linked section when changing language, then enable smooth in-page navigation. Keep ordinary scrolling native.

## Layout and spacing

Use an 8px rhythm with 4px steps for smaller adjustments, following [Carbon’s spacing scale](https://www.carbondesignsystem.com/building-blocks/foundations/spacing/overview). In CSS, `--spacing(3)` means three of [Tailwind’s quarter-rem units](https://tailwindcss.com/docs/functions-and-directives#spacing-function). The values below are choices for this page at the default font size. Large gaps contract on phones, following the [GOV.UK responsive spacing approach](https://design-system.service.gov.uk/styles/spacing/).

| Relationship | Wide layout | Up to 36rem |
| --- | --- | --- |
| Page gutter | At least 24px | 20px, then 16px on narrow phones |
| Intro size / line height | 18 / 28px | 16 / 24px |
| Between paragraphs | 20px | 16px |
| Between sections | 64px | 48px |
| Heading group to first line or image | 20px | 16px |
| Logo to title | 16px, then 12px below 41rem | 12px, then 8px on small phones |

- Center headings in a 44px group, even without an action. The 36px desktop heading line leaves 4px below it. The 28px phone heading leaves 8px. Adding the group’s bottom gap gives the same 24px from a single-line heading to the first line or illustration in both layouts.
- Keep the column at 38rem. The English introduction fits in six balanced lines at full width, about 50–65 characters each. Use the [USWDS typography guidance](https://designsystem.digital.gov/components/typography/) to check line length and the larger break above each heading when changing the copy.
- Keep a title and its description together. Two 24px lines and 12px of padding on either side make a 72px row. Let extra lines increase its height. The list absorbs its outer padding so the heading gap matches the FAQ and contact sections. This uses [proximity](https://www.nngroup.com/articles/gestalt-proximity/) to group content without rules between rows.
- Start expanded descriptions at the title’s left edge. Reserve the same trailing column for arrows and chevrons. Stack dates below the role on phones. Center EN over the first stop on the desktop route. Line up the controls with the contact row on desktop and the index menu on phones. The contact links sit beside the name at 41rem and above. Below that width they move below the job title, with the mail glyph flush with the introduction.
- Give standalone controls a [44px target](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html) without enlarging the icons to fill it. At high zoom the toolbar scrolls away so the whole viewport is available for reading.

The Vueling illustration shows one possible implementation. [whisper.cpp](https://github.com/ggml-org/whisper.cpp) can transcribe speech on a phone, and [ML Kit](https://developers.google.com/ml-kit/language/translation) can translate the resulting text offline once the language packs are installed. The original hackathon stack is unconfirmed. Keep the example label with the illustration.

## Motion

[NN/g on animation purpose](https://www.nngroup.com/articles/animation-purpose-ux/) and [Carbon’s motion guidance](https://www.carbondesignsystem.com/building-blocks/foundations/motion/overview) distinguish routine feedback from expressive moments. The timings below are choices for this portfolio, informed by [travel distance and frequency](https://www.nngroup.com/articles/animation-duration/) and [Emil Kowalski’s examples of interruptible motion](https://emilkowal.ski/ui/great-animations).

| Interaction | Timing | What to watch for |
| --- | --- | --- |
| Button press | 90 ms | The pressed icon responds on contact and springs back on release. |
| Project preview | 145 ms fade, 220 ms travel | Keep one preview in the margin. While scrolling, follow the row without lag. |
| Role disclosure | 240 ms | Move the content below it in both directions. A closed link leaves the tab order immediately. |
| Section index | 260 ms | Keep the plane and the progress line together when changing direction. Opening a reply should leave the reading position intact. |
| Language change | 170 ms | Keep the labels in place as the page fades between languages in browsers with cross-document view transitions. The current link carries `aria-current` in the HTML. |
| Theme switch | 180 ms palette fade, 320 ms rotation | The half-filled circle turns through 180 degrees. Both transitions can reverse on a second click. The button also accepts tap, Space and Enter. |
| FAQ | 240 ms expansion, 300 ms reply | Open one answer at a time and let the avatar settle beside the reply. |
| Introduction | About 7 s, once on entry | Pause for 390 ms on the typo, backspace three times and retype the ending. The remaining words arrive in bursts with a dot moving across each one. Reveal each underline only after its link is complete. |

The final spelling sets the line breaks from the first frame and stays available to assistive technology. Completed words and their spaces become selectable as the caret advances. Dragging, double-clicking or copying text leaves the animation running and keeps future words out of the selection.

Activating the writing indicator, scrolling without a selection, pressing Escape, tapping the introduction or tabbing to its links reveals the full text. Show the full text immediately with reduced motion, forced colors, disabled scripting or a section link. If hydration takes more than 900 ms, let the text appear and skip the animation.

Prefer transforms and opacity for movement. The role panels deliberately resize the document so text keeps its place in the reading order. Read row bounds when the pointer changes rows. Avoid measuring on every pointer movement. See [web.dev on animation performance](https://web.dev/articles/animations-guide).

## Checks before changing interactions

- Try a keyboard, a mouse and a narrow touch screen. Move from a project onto its preview, dismiss it with Escape and tab to another project without moving the mouse. Check all six illustrations in both views. The Vueling row opens the gallery, while the five repository links open GitHub. Follow [WCAG guidance on hover and focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html).
- Test both languages at [320px](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), at 200% text size and with [custom text spacing](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html). Check the name, writing indicator, dates, fixed controls and [keyboard focus visibility](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).
- With [reduced motion](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), the same state changes should happen immediately. With scripts disabled, the résumé, links and native disclosures still work.
- Profile repeated input on a production build. Look for layout shifts on load and long tasks during interaction. Local timing samples help diagnose regressions. [Interaction to Next Paint](https://web.dev/articles/inp) in the field requires real visits.
