# useEarlyUpload

> Starts uploading a photo the moment it is picked, so the wait happens while the guard types the note. Save then only waits for what is left (often nothing). Each file has progress for FileItem; removing one aborts it.

- Group: Actions · New
- Source: `packages/ui/src/components/actions.tsx`
- Live docs: #/docs/early-upload

```ts
import { useEarlyUpload } from "@vks-kit/ui"
```

## Example

```tsx
const up = useEarlyUpload((file, { onProgress, signal }) => uploadPhoto(file, { onProgress, signal }))
<Button onClick={() => pick().then(up.add)}>ຖ່າຍຮູບ</Button>
{up.items.map((u) => <FileItem key={u.id} name={u.file.name} progress={u.progress} onRemove={() => up.remove(u.id)} />)}
async function save() { const ids = await up.settle(); await rpc("saveReport", { note, photos: ids }) }
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| upload(file, { onProgress, signal }) | Promise<T> |  | Yours: report 0-100 and honour signal. |
| items | EarlyUpload<T>[] |  | id, file, progress, status (uploading · done · error), result, error. |
| add / remove / retry / reset | functions |  | remove aborts that upload; reset aborts all (use when the form is cancelled). |
| settle() | Promise<T[]> |  | Waits for the rest, results in the order added; throws if one failed. |
| busy / failed | boolean |  | Any still uploading / any failed. |
