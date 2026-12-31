# Bottom nav & FAB

> 56 px tall tabs above the phone's home bar. The FAB sits above it on the right. New apps: use the floating Tab bar instead.

- Group: Layout & navigation · Mobile
- Source: `packages/ui/src/components/shell.tsx`
- Live docs: #/docs/bottom-nav

```ts
import { BottomNav, Fab } from "@vks-kit/ui"
```

## When to use

- **BottomNav**: Frosted tab bar. Rises in on first paint; the active icon sits on a pill that springs across; the icon bounces when tapped. 0.9.3: hideOnScroll.
- **Fab**: Create button (navy + gold ring, brand-lit). Desktop: sits in the header (use inline). Mobile: floating. Icon must say what it creates. extended = pill with label. 0.9.2: actions = 2-3 more actions that stretch out of the button like drops (goo filter on the full tier, plain slide in lite); the + turns into ×, a tap outside or Escape closes. Only when the main action really has siblings (Scan / Report / Call).

## Example

```tsx
<BottomNav items={nav} active={page} onNavigate={setPage} />
<Fab label="ສະແກນ" icon={<ScanLine />} onClick={scan} />   {/* aria-label required */}
```

### 0.9.2: Fab actions (speed dial)

Goo filter on the full tier; the lite tier slides the drops without it. Only when the main action really has siblings.

```tsx
<Fab label="ເມນູ" actions={[
  { label: "ສະແກນ", icon: <ScanLine />, onClick: scan },
  { label: "ລາຍງານເຫດ", icon: <Siren />, onClick: report },
  { label: "ໂທຫາຫົວໜ້າ", icon: <Phone />, onClick: call },
]} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| label | string |  | Fab: required, read by screen readers. |
| icon | ReactNode | <Plus /> | Fab. |
| actions | FabAction[] |  | 0.9.2: 2-3 more actions ({ label, icon, onClick }) that stretch out of the button like drops; + turns into ×; tap outside / Escape closes. onClick is then not used. |
