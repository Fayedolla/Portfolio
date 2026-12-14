# Ahmed Mohamed Fayed — Portfolio

React + Vite portfolio using the Skiper40 shadcn registry component for animated links.

## GitHub Pages deployment

1. Run `npm install`.
2. Run `npm run build`.
3. Deploy the generated `dist/` folder to GitHub Pages.

For local development, run `npm run dev`.

The scroll-stroke component is available at `src/components/ui/skiper-ui/skiper19.tsx`. Install its dependency with `pnpm add framer-motion` when using it in another project.

```tsx
import DemoSvgFollowScroll from "@/components/ui/skiper-ui/skiper19";

export default function Page() {
  return <DemoSvgFollowScroll />;
}
```

Before publishing, replace the TODO placeholders with verified contact details, metrics, project facts, and links. Add the real file at `assets/Ahmed_Fayed_CV.pdf`.
