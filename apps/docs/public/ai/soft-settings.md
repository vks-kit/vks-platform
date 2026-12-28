# SettingsSection soft rows

> Settings cards no longer draw a full-strength line under the header and between every row. Rows are split by one faint line (7%) inset to the text; borders stay for inputs, focus and selection.

- Group: Layout & navigation · New
- Source: `packages/ui/src/components/settings.tsx`
- Live docs: #/docs/soft-settings

```ts
import { SettingsSection, SettingsRow } from "@vks-kit/ui"
```

## When to use

- **SettingsSection**: Use for one titled card of rows on a settings page (icon tile, header, one muted sub line, one action on the right); for a plain panel use Card instead. 0.9.3: rows split by faint inset lines.
- **SettingsRow**: Use for one setting inside a SettingsSection: bold label (gold dot when changed), one muted help line, the control on the right and its error under it; set wide to put the control below the label. For a form field outside settings use Field / Label instead.

## Example

```tsx
<SettingsSection header="ການແຈ້ງເຕືອນ">
  <SettingsRow label="ສຽງ"><Switch … /></SettingsRow>
</SettingsSection>
```
