import { useEffect, useState } from 'react';

/** The current time, updated every `every` ms (default a minute), for "now and next" and "minutes left". */
export default function useNow(every = 60000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), every);
    return () => clearInterval(id);
  }, [every]);
  return now;
}
