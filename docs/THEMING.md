# Theming Guide

`@shubhamnavadiya/react-native-voice-flow` provides lightweight, zero-dependency light and dark themes (`defaultLightTheme`, `defaultDarkTheme`) and `resolveTheme(baseOrScheme, override?)`.

## Default Light Palette

- Background: `#F8FAFC`
- Surface: `#FFFFFF`
- Primary: `#6D28D9`
- Primary soft: `#F3E8FF`
- Text: `#0F172A`
- Secondary text: `#64748B`
- Success: `#15803D`
- Error: `#B91C1C`
- Border: `#E2E8F0`

## Custom Overrides

```ts
const custom = resolveTheme('dark', {
  colors: { primary: '#7C3AED' },
  spacing: { md: 14 },
});
```

System typography is used by default — zero network-loaded fonts or icon packs.
