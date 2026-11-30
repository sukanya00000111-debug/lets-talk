# Let’s Talk design system

This is the design reference for new screens and future game redesigns. Start with the tokens in `src/design-tokens.css`, the shared classes in `src/styles.css`, and the components in `src/components/UI.tsx` and `src/components/AdventureNav.tsx`.

## Colour

| Role | Value |
|---|---|
| Brand | `#6941E9` |
| Brand hover and foreground | `#5730CC` |
| Selected surface | `#F0EBFF` |
| Main background | `#FFFFFF` |
| Secondary surface | `#F7F8FA` |
| Border | `#E3E5EB` |
| Primary text | `#191B26` |
| Secondary text | `#596174` |
| Success | `#237A43` |
| Error | `#B42318` |
| Warning | `#946200` |
| Disabled surface | `#EDEEF1` |

Use purple for calls to action and selection. Use green for completed or positive states and red for genuine errors and destructive actions. The stronger control border helps users identify inputs. Keep the shell white. Use additional colours in original illustrations and the Journey landscape.

## Type and spacing

Use the shared rounded sans-serif stack. It starts with Nunito Sans when installed and uses Segoe UI and platform sans-serif fallbacks, including Indic-script fonts where available. Body copy is 16px at the default browser size. Use 30–32px page headings, 20–22px section headings, 16–18px card headings, and 13–14px metadata. Use sentence case.

Use the 4px spacing scale of 4, 8, 12, 16, 24, 32, 40, 48 and 64px. Page padding starts at 32px on desktop and steps down to 16px on phones. Leave more room between sections than between controls within them.

## Components

- Use `button primary` for the principal action, `button secondary` and `voice-button` for outlined actions, `text-button` for the tertiary action, and `button destructive` for confirmed deletion. Use native buttons for actions and links for navigation.
- Use 12px control radii, 16px card radii, and a 44px minimum control height. Leave sections open where a border adds no meaning.
- Use `ActivityIcon`, `IconTile` and Lucide for functional icons. Pair status colours with visible text or a state icon.
- Use `Progress` for the shared native progress element and supply a label. Use `LanguagePicker` for locale selection and the shared native form styling for other fields.
- Use `Dialog` for modal previews and confirmations. Keep the label visible, provide a Close action, support Escape, and restore focus to the initiating control.
- Use `chip` with `aria-pressed` for togglable options. Use `tag` for passive metadata. Keep notices near the interaction they describe.

## Navigation

`AdventureNav` provides Home, Journey, Profile and Settings. The desktop sidebar defaults to 72px and expands to 216px. The user’s choice persists on this browser. Narrow screens use the same menu in a drawer. Keep Achievements and Practice History reachable through contextual links. Quick Practice lives on Home. The Journey sidebar overlays the map. Include a skip link and expose the current destination.

## Illustration and motion

`src/illustrations/Caricature.tsx` defines Pip and the original profile faces. Use flat colours, irregular silhouettes, small texture marks and expressive eyes. Use a small face in onboarding, progress feedback or empty states. Keep illustrations decorative unless they communicate relevant activity content.

Use 150ms hover, 100ms press, 200ms state transitions, 250ms sidebar expansion and an optional 500ms celebration. Respect both the reduced-motion setting and the operating-system preference. Avoid looping decoration on reading and practice screens.

## Accessibility

Target WCAG 2.2 AA. Pair normal text with at least 4.5:1 contrast and large text with at least 3:1. Use visibly distinct focus indicators, accessible names, and meaningful control boundaries. Verify keyboard operation, focus return, practical 44px targets, 200% reflow and reduced motion. Provide a structured list alongside the spatial Journey map. Preserve user-controlled recording, typing, editable transcripts and unlimited response time by default. Test a real browser alongside automated accessibility checks.
