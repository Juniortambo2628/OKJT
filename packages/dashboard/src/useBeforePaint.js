import { useEffect, useLayoutEffect } from 'react';

/** An effect that runs before the browser paints. On a server there is nothing to paint (and React 18 warns). */
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default useBeforePaint;
