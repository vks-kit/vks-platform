# BlurImage

> A photo that may load slowly (patrol evidence on 3G): a tiny preview, or a muted box, shows at once, softly blurred, and the real photo fades in over it. PhotoGrid uses it (LightboxImage.preview).

- Group: Data display · New
- Source: `packages/ui/src/components/lightbox.tsx`
- Live docs: #/docs/blur-image

```ts
import { BlurImage } from "@vks-kit/ui"
```

## When to use

- **BlurImage**: Use for a photo that may load slowly (patrol evidence on 3G): a tiny preview, or a muted box when there is none, shows at once, softly blurred, and the real photo fades in over it in 280 ms. Lite mode: no blur, fade only. PhotoGrid uses it. For a person's picture use Avatar instead; for a full-screen viewer use Lightbox instead.

## Example

```tsx
<BlurImage src={photo.url} preview={photo.tiny} alt="ປະຕູໜ້າ" className="aspect-square rounded-xl" />

<PhotoGrid images={photos.map((p) => ({ src: p.url, thumb: p.thumb, preview: p.tiny }))} />
```

## Props

| Prop | Type | Default | Notes |
| --- | --- | --- | --- |
| src | string |  | The real photo. Empty string = not known yet. |
| preview | string |  | Tiny preview (data URL or ~1 KB image). |
| imgClassName | string |  | Classes for the real <img>. |

## Notes

- Blur 4 px on a still placeholder, fade 280 ms. Lite mode: no blur.
