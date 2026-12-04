# Ram's Aviary: Design Guide (v2, Clean and Professional)

A toned-down direction: **light, calm and minimal**. The logo keeps the maroon and gold identity, but the app itself is mostly white and neutral grey, so it feels like a business tool rather than a poster.

Stack: React 18, TypeScript, Vite, Tailwind CSS, lucide-react.

---

## 1. Principles

1. **Quiet UI, clear data.** Numbers and tables are the focus, not decoration.
2. **Brand as an accent.** Maroon appears only on primary buttons, active tabs and the logo. Gold is a thin hairline at most.
3. **Flat and light.** White surfaces, 1px borders, almost no shadows or gradients.
4. **Fast to use.** Quick add, search, and tap-to-edit.
5. **Consistent.** One font, one radius, one spacing scale.

---

## 2. Color

Mostly neutrals. Brand colors are used sparingly.

```js
// tailwind.config.js -> theme.extend.colors
brand: {
  700: '#7A1F2B',  // primary (muted maroon, softer than the logo's #680008)
  800: '#5E1721',  // hover / pressed
  50:  '#FAF1F2',  // very light tint (selected rows, active chips)
  100: '#F1DDE0',  // tint borders
},
accent: '#B8892B',   // muted gold, hairlines and small highlights only
neutral: {
  0:   '#FFFFFF',    // cards
  50:  '#F7F6F4',    // page background
  100: '#EFEDEA',    // subtle fills
  200: '#E3E0DB',    // borders
  500: '#7A756E',    // secondary text
  700: '#3F3B37',    // body text
  900: '#1F1C1A',    // headings
}
```

### Semantic
| Meaning | Color |
|---|---|
| Income / paid | `#2F7D4F` |
| Expense | `#B54141` |
| Pending | `#B7791F` |
| Info | `#3B6EA5` |

### Where brand color is allowed
- Primary button, active nav item, focus ring, links
- Logo in the header
- A 2px gold line under the header (optional)

Everything else is white or neutral.

---

## 3. Typography

| Role | Font | Weight | Size |
|---|---|---|---|
| Everything | **Inter** | 400 / 500 / 600 | 14-16px |
| Page title | Inter | 600 | 20-24px |
| Big numbers (KPIs) | Inter, `tabular-nums` | 600 | 24-28px |
| Labels / captions | Inter | 500 | 12-13px, `neutral-500` |

- One font family only (no decorative fonts).
- Sentence case everywhere, no all-caps headings.
- Currency: `toLocaleString('en-IN')`, for example `₹1,25,000`.
- Load via `@fontsource/inter` so it works offline.

---

## 4. Surfaces and Background

- **Page:** flat `neutral-50` (`#F7F6F4`). No gradients, no patterns.
- **Card:** white, 1px `neutral-200` border, `rounded-xl`, optional `shadow-sm`.
- **Header:** white with a 1px bottom border. Small logo (32px) on the left, title in `neutral-900`.
- **Inputs:** white, 1px `neutral-200` border, focus ring `brand-700` at 2px.
- **Modal / sheet:** white, `rounded-2xl`, backdrop `bg-black/40`.

Optional touch: the logo's maroon appears as a full-bleed color only on the **splash screen** and the **PWA icon**.

---

## 5. Layout

### Mobile
```
┌──────────────────────────┐
│ [logo] Ram's Aviary   ⟳  │  Header, 56px, white
├──────────────────────────┤
│  Page content            │
│                          │
│                    [+]   │  Add button (brand-700)
├──────────────────────────┤
│ Home  Birds  Feeds  More │  Bottom nav, white
└──────────────────────────┘
```

### Desktop
- Left sidebar, 220px, white, with logo and nav.
- Content max-width 1100px.
- "New transaction" button in the top bar.

### Shape and spacing
- 4px grid. Common gaps: 8, 12, 16, 24.
- Radius: 8px (inputs, buttons), 12px (cards), pills 999px.
- Tap targets at least 44px.

---

## 6. Screens

### Dashboard
1. **Four KPI cards:** Sales, Expenses, Profit, Pending. White cards, small grey label, large number, tiny delta vs last month (green or red text, no filled badges).
2. **Simple chart:** last 6 months, sales vs expenses. Two muted colors (`brand-700` and `neutral-200`).
3. **Pending payments:** short list with "Mark paid".
4. **Recent transactions:** last 5.
5. **Backup note:** one quiet line, "Last backup 3 days ago · Export". Turns amber after 7 days.

### Birds and Feeds
- Search bar plus filter chips: This month, Pending, Cash, UPI.
- **Table on desktop, compact rows on mobile.**
- Row: bird or item and quantity, customer and date, amount on the right, small status text.
- Tap to edit. Delete from the edit sheet, with a confirmation.
- Totals line above the bottom nav.

### Quick Add
Button opens a sheet with a simple **Sale / Purchase** segmented toggle, then one short form:
- Date (today by default)
- Customer or supplier (autocomplete from past entries)
- Bird or item (autocomplete, fills last used price)
- Quantity and price, with an auto-calculated, editable amount
- Payment method and Paid / Pending
- Save, and "Save & add another"

### More
Import and export Excel, backup status, theme (Light / Dark / Auto), about.

---

## 7. Components

| Component | Style |
|---|---|
| Primary button | `bg-brand-700 text-white`, hover `brand-800`, `h-10`, `rounded-lg`, `font-medium` |
| Secondary button | white, 1px `neutral-200` border, `text-neutral-700`, hover `neutral-50` |
| Ghost / link | `text-brand-700`, hover underline |
| Danger | `text-[#B54141]` outline, filled only in the confirm dialog |
| Status | plain colored text with a small dot (● Paid, ● Pending), no heavy pills |
| Active nav | `brand-700` icon and label, `brand-50` background |
| Table | no zebra stripes, 1px row dividers, sticky header in `neutral-50` |
| Toast | white card, 1px border, small left accent in status color |
| Empty state | small line-icon, one sentence, one button |

Icons: lucide-react, 20px, stroke 1.75.

---

## 8. Motion

Subtle only.
- Page change: 120ms fade
- Sheet: 200ms slide-up
- Button press: no scale, just a color change
- Respect `prefers-reduced-motion`

---

## 9. Dark Mode

- Page `#161413`, cards `#1F1C1A`, borders `#2E2A27`
- Text `#EDEAE6`, secondary `#9A948C`
- Brand lightens to `#C9606E` for readability on dark
- Default: Auto (follows device)

---

## 10. Brand Assets

| Asset | Path | Notes |
|---|---|---|
| Logo (header) | `src/assets/Ramslogo.png` | New badge, transparent background, shown at 32px |
| Favicon | `public/favicon.ico` | Owl crop |
| PWA icons | `public/logo192.png`, `logo512.png`, `maskable-512.png` | Full badge on maroon |
| Manifest | `manifest.json` | `theme_color: "#7A1F2B"`, `background_color: "#F7F6F4"` |

---

## 11. Accessibility

- WCAG AA contrast (body text on white is above 10:1).
- Labels on all inputs, not placeholders alone.
- Visible focus rings.
- Amounts have currency in `aria-label`.

---

## 12. Implementation Plan

| Phase | Work | Files |
|---|---|---|
| 1 | Tokens, Inter font, neutral background, new logo and icons | `tailwind.config.js`, `index.css`, `public/*` |
| 2 | Header, bottom nav, sidebar, add button | `App.tsx` |
| 3 | Dashboard cards, chart, pending list | `Dashboard.tsx` |
| 4 | Lists and tables, search, filters, edit sheet | `BirdsTable.tsx`, `FeedsTable.tsx` |
| 5 | Quick Add with autocomplete and price memory | `AddTransaction.tsx` |
| 6 | Dark mode, empty states, splash | global |
| Optional | Cloud backup | new `sync.ts` |

Cleanup: remove the duplicate `vite.config.js` and `vite.config.d.ts`, the `.tsbuildinfo` files and the unused `public/index.html`.

---

## 13. Definition of Done

- [ ] New logo in header, favicon and PWA icons
- [ ] No gradients or patterns in the app UI
- [ ] Brand color only on buttons, active states and logo
- [ ] Add-sale flow takes 15 seconds or less
- [ ] Backup status visible, one-tap export
- [ ] Lighthouse accessibility 90 or higher