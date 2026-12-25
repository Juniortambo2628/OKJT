import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Photo } from '@okjt/site';
import { clipFor, isVideo, mediaUrl } from '../lib/media';

const isPhone = () => window.matchMedia('(max-width: 767px)').matches;
const savesData = () => navigator.connection?.saveData === true;

/** True once the element is within a screen of being seen (at once with `now`). */
function useNear(ref, now) {
  const [near, setNear] = useState(now);
  useEffect(() => {
    if (near || !ref.current) return undefined;
    const watch = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: '100% 0px' });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [near, ref]);
  return near;
}

/**
 * A photo or a looping clip filling its (positioned) parent: the CMS's
 * hero and section backgrounds are either. A clip further down the page loads
 * when it's nearly in view, phones get a smaller one, and people who prefer
 * reduced motion or are saving data get the still poster when there is one.
 * A clip shows its poster at once (the app's stock clips have one, see
 * clipFor), or else fades in once its first frame is ready, instead of popping in.
 */
export default function MediaFill({ src, poster, eager = false, className = '' }) {
  if (!src) return <div className={`absolute inset-0 bg-[url(/brand/placeholder.svg)] bg-cover bg-center ${className}`} />;
  if (isVideo(src)) return <Clip key={src} src={src} poster={poster} eager={eager} className={className} />;
  return <Photo image={src} width={2000} eager={eager} className={className} />;
}

function Clip({ src, poster, eager, className }) {
  const reduceMotion = useReducedMotion();
  const box = useRef(null);
  const near = useNear(box, eager);
  const [shown, setShown] = useState(false);
  const [clip] = useState(() => { const { src: full, small, poster: still } = clipFor(src); return { play: isPhone() ? small : full, still }; });
  const still = poster ? mediaUrl(poster) : clip.still;
  const stillOnly = still && (reduceMotion || savesData());
  return (
    <div ref={box} className={`absolute inset-0 overflow-hidden bg-ink-deep ${className}`}>
      {near && (
        <video
          className={`h-full w-full object-cover transition-opacity duration-1000 ${shown || still ? 'opacity-100' : 'opacity-0'}`}
          onLoadedData={() => setShown(true)}
          src={stillOnly ? undefined : clip.play}
          poster={still || undefined}
          autoPlay={!reduceMotion}
          muted
          loop
          playsInline
          preload={eager ? 'auto' : 'metadata'}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
