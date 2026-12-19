import React, { Suspense, lazy, useEffect, useState } from 'react';
import { HeroPortrait3D } from './hero-portrait-3d';

// Three.js is only downloaded when a .glb avatar actually exists
const Avatar3D = lazy(() => import('./avatar-3d'));

const MODEL_URL = './models/ahmed.glb';

/**
 * Shows the rigged 3D avatar if public/models/ahmed.glb exists,
 * otherwise falls back to the animated 2D portrait.
 */
export function HeroAvatar() {
  const [hasModel, setHasModel] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(MODEL_URL, { method: 'HEAD' })
      .then((res) => {
        // Dev servers return index.html for missing files, so also check the content type
        const type = res.headers.get('content-type') ?? '';
        if (!cancelled && res.ok && !type.includes('text/html')) setHasModel(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!hasModel) return <HeroPortrait3D />;

  return (
    <Suspense fallback={<HeroPortrait3D />}>
      <Avatar3D />
    </Suspense>
  );
}
