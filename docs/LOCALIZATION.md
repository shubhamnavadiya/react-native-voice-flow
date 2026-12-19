# Localization Guide

`@shubhamnavadiya/react-native-voice-flow` includes a lightweight, zero-dependency dictionary system:

- `defaultEnglishStrings`: complete English fallback dictionary (including error-code messages).
- `hindiExampleStrings`: sample Hindi UI override demonstrating fallback behavior.
- `resolveStrings(override?)`: merges partial dictionaries cleanly onto English defaults.
- `formatTemplate(template, values)`: simple `{key}` interpolation.
- `translateErrorCode(strings, code)`: safe fallback message for unknown codes.

> **Important:** UI string translation is completely separate from speech-language recognition support. Do not claim multilingual voice recognition based on localized UI labels.
