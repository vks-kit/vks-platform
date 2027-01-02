# ProgressButton

> The upload button becomes its own progress bar: it fills as the file goes up, then shows a tick, or turns red and offers another try. The width never changes.

- Group: Actions · New
- Source: `packages/ui/src/components/progress-button.tsx`
- Live docs: #/docs/progress-button

```ts
import { ProgressButton, type ProgressState } from "@vks-kit/ui"
```

## When to use

- **ProgressButton**: Use for one button that sends a file or a long job and knows how far it is (photo, document, export): after the tap the button itself fills up as the progress bar, then shows a tick, or turns red and offers another try. The width never changes. Give it the real progress; without a number it shows a spinner, never a made-up bar. For saving a form use SubmitButton instead; for a list of several files use FileItem rows instead.

## Example

```tsx
const up = useEarlyUpload(uploadPhoto)
const file = up.items[0]

<ProgressButton
  state={!file ? "idle" : file.status === "uploading" ? "busy" : file.status}
  progress={file?.progress}
  onClick={() => pick().then(up.add)}
  onRetry={() => up.retry(file)}>
  <Upload />ອັບໂຫຼດເອກະສານ
</ProgressButton>
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| state | "idle" \| "busy" \| "done" \| "error" | "idle" | What the button shows. You decide when done goes back to idle. |
| progress | number |  | Real progress 0-100. Leave it out when unknown: the button then shows a spinner, never a made-up bar. |
| busyLabel / doneLabel / errorLabel | ReactNode | "ກຳລັງອັບໂຫຼດ" / "ອັບໂຫຼດແລ້ວ" / "ລອງໃໝ່" | The label in each state; the percentage is added to busyLabel. |
| onRetry | () => void |  | Tap in the error state. Default: onClick. |
| variant | "default" \| "action" | "default" | Navy or green. Size, className and the rest are the same as Button. |

## Notes

- One file or one job per button. For several files show FileItem rows instead.
- fetch() gives no upload progress: use XMLHttpRequest upload.onprogress, or useEarlyUpload with it.
- A second tap while it runs does nothing, and the button keeps the focus. Screen readers get a progressbar and hear done or failed.
