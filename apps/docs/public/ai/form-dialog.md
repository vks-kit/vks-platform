# Form dialog

> The frame for every form in a popup: sticky title and footer, only the body scrolls and never sideways. sm / md / lg widths on desktop, a sheet on a phone. Field = label + control + error or hint; FormSection = a muted group title.

- Group: Form · New
- Source: `packages/ui/src/components/form-dialog.tsx`
- Live docs: #/docs/form-dialog

```ts
import { FormDialogContent, Field, FormSection, FormActions, FoldSection, scrollToFirstError, type FormDialogSize, type FormSectionTone } from "@vks-kit/ui"
```

## When to use

- **FormDialogContent**: Use for any form inside a Dialog: sticky header + footer, only the body scrolls (never sideways), sm/md/lg widths on desktop, sheet on phone; for a yes/no question use ConfirmDialog instead.
- **Field**: Use for one labelled control in a form (label, the control, then an error or a muted hint); for a read-only value use Facts instead.
- **FormSection**: Use for a muted section title between groups of fields in a form body; with variant="card" (0.9) it is the whole section card: icon tile + title + sub line, the fields as its body (grid = 2 columns from md). For a page title use PageHeader instead.
- **FormActions**: Use for the buttons of a FormDialogContent footer: one main action, up to two secondary ones, and any rarer ones (edit, delete, block). Desktop: everything in one row. Phone: the main action full width + a "⋯" button that opens an ActionSheet with the rest, so a footer never wraps into two rows of five buttons. For a yes/no use ConfirmDialog.
- **FoldSection**: Use for a part of a long form that can fold on a phone (details that are not needed every time). The header shows what is still missing, so nobody has to open it to know; desktop shows the section open with a plain title. For a fixed section title use FormSection instead.

## Example

```tsx
<Dialog open={open} onOpenChange={setOpen}>
  <FormDialogContent size="md" title="ເພີ່ມສະຖານທີ່"
    footer={<><Button variant="outline" onClick={close}>ຍົກເລີກ</Button><Button onClick={save}>ບັນທຶກ</Button></>}>
    <div className="grid gap-4 sm:grid-cols-2">
      <FormSection className="sm:col-span-2">ຂໍ້ມູນທົ່ວໄປ</FormSection>
      <Field label="ຊື່ສະຖານທີ່" htmlFor="name" error={err.name}><Input id="name" … /></Field>
      <Field label="ລະຫັດ" htmlFor="id" hint="ເຊັ່ນ VKS26-001"><Input id="id" … /></Field>
    </div>
  </FormDialogContent>
</Dialog>
```

### Large (long forms)

lg is 64rem wide on desktop; use a 2-column grid in the body.

```tsx
<FormDialogContent size="lg" title="…" footer={…}>…</FormDialogContent>
```

### 0.9: optional tag, errors that screen readers hear, jump to the first error

Press ບັນທຶກ with an empty name: the error line has role="alert" and an id the input points at (aria-describedby), the field shakes once and scrollToFirstError() puts the cursor in it. ອີເມວ is marked ບໍ່ບັງຄັບ; required fields get no mark.

```tsx
<Field label="ຊື່" htmlFor="name" error={err.name}><Input id="name" invalid={!!err.name} … /></Field>
<Field label="ອີເມວ" htmlFor="mail" optional hint="ສຳລັບສົ່ງໃບສັນຍາ"><Input id="mail" … /></Field>

const save = () => { const e = validate(); setErr(e); if (Object.keys(e).length) requestAnimationFrame(() => scrollToFirstError(formRef.current!)) }
```

### 0.9: a choice under the title (belowTitle)

The dialog's own start choice sits in the sticky header, not in the form column (HR ຮັບເຂົ້າວຽກ: ຄົນໃໝ່ · ຮັບກັບຄືນ).

```tsx
<FormDialogContent title="ຮັບເຂົ້າວຽກ"
  belowTitle={<ToggleGroup type="single" variant="segmented" value={kind} onValueChange={(x) => x && setKind(x)} className="w-full sm:w-auto">…</ToggleGroup>}
  footer={…}>…</FormDialogContent>
```

### 0.9: FormSection variant="card" (icon tile + title + sub)

The HR section card: 36 px icon tile (tone tints the tile only), 16 px bold title, one muted line, the fields as its body. grid = 2 columns from md, 1 on a phone. right = a chip or small button in the header.

```tsx
<FormSection variant="card" icon={<User />} title="ຂໍ້ມູນສ່ວນຕົວ" sub="ຊື່ຕາມບັດປະຈຳຕົວ" grid>
  <Field label="ຊື່" htmlFor="fn"><Input id="fn" /></Field>
  <Field label="ນາມສະກຸນ" htmlFor="ln"><Input id="ln" /></Field>
</FormSection>
<FormSection variant="card" tone="warning" icon={<TriangleAlert />} title="ຄ່າປັບເມື່ອອອກ" right={<Badge variant="warning">2 ລາຍການ</Badge>}>…</FormSection>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| FormSection: variant | "title" \| "card" | "title" | 0.9: card = bordered section card with icon / title / sub; children = the body (fields). |
| FormSection: icon / title / sub / right | ReactNode |  | 0.9 card: tile icon, 16 px heading, muted line, header end slot. |
| FormSection: tone / grid / id | "primary" \| "danger" \| "warning" \| "success" / boolean / string | "primary" / false | 0.9 card: tile tint; 2-column body from md; id (the h3 gets id-title, section aria-labelledby). |
| title / description | ReactNode |  | Sticky header. Keep the description to one line. |
| footer | ReactNode |  | Sticky footer, buttons right-aligned; respects the phone safe area. |
| size | "sm" \| "md" \| "lg" | "md" | Desktop width: 36 / 48 / 64 rem. A phone always gets the full-width sheet. |
| width | string |  | 0.6: any desktop width as a CSS length ("46rem", "min(38rem, 60dvh)"); the position follows, so no left formula in the app. Wins over size. |
| bodyClassName | string |  | Extra classes on the scrolling body. |
| icon | ReactNode |  | Optional icon tile left of the title; desktop only (hidden on phone). |
| Field: label / htmlFor / error / hint | ReactNode / string |  | error (red) replaces hint (muted) when set. |
| belowTitle | ReactNode |  | 0.9: slot in the sticky header under the title (a segmented start choice). Scrolls sideways when too wide. |
| Field: optional | boolean \| string |  | 0.9: grey tag after the label: true = "ບໍ່ບັງຄັບ", or your own words. Required fields get no mark. |
| Field: errorId | string | htmlFor + "-error" | 0.9: id of the error line (role="alert"). The single child control gets aria-describedby = this id (or the hint id). Pass invalid to the control too for the red border + one shake. |
| scrollToFirstError(root?) | (root?: ParentNode) => HTMLElement \| null |  | 0.9: scrolls the first Field error / aria-invalid control into view and focuses it. |

## Notes

- Put it inside a Dialog, in place of DialogContent.
- Records open read-only first (Facts / FactGrid) with a ແກ້ໄຂ button; the form is the edit step.
- Run cleanText() on free text before saving.
- 0.6: every form popup is centred top to bottom on desktop (it used to sit at a fixed top).
- Footer: use FormActions (primary, secondary, more). Desktop keeps one row; a phone shows the primary full width and a ⋯ ActionSheet with the rest, so five buttons never wrap into two rows.
- FormActions order (0.6): lead (the read action, far left) · more (rare) · secondary · primary (the daily answer, far right). phone="row" shows primary + first secondary as two big buttons and lead + more as one small labelled row, for popups with 3–5 daily actions (appointment: came / no-show / reschedule / cancel / receipt).
- Long forms: wrap the parts not needed every time in FoldSection. On a phone they fold and their header says what is still missing; desktop shows them open.
- Save that cannot run yet: Button disabledReason + onBlockedPress. The button looks off but a tap says why and can scroll to the missing field, instead of doing nothing.
