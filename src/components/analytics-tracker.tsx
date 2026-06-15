
'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { useFirestore } from '@/firebase';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';

/**
 * AnalyticsTracker component to track page views and time spent on page.
 */
export function AnalyticsTracker() {
  const pathname = usePathname();
  const firestore = useFirestore();
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    // Avoid tracking admin or login pages to ensure data represents actual users
    if (pathname.startsWith('/admin') || pathname.startsWith('/login')) return;

    // Set start time when page is entered
    startTimeRef.current = Date.now();

    const handleVisitEnd = () => {
      if (!firestore) return;

      const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);
      
      // Only track visits longer than 1 second to filter out bots/accidental clicks
      if (duration < 1) return;

      const now = new Date();
      const dateStr = now.toISOString().split('T')[0]; // Format: YYYY-MM-DD

      addDoc(collection(firestore, 'visits'), {
        path: pathname,
        duration: duration,
        timestamp: serverTimestamp(),
        date: dateStr,
      }).catch(err => {
        // Silent fail for analytics errors
      });
    };

    // Track on cleanup (navigation away within Next.js)
    return () => {
      handleVisitEnd();
    };
  }, [pathname, firestore]);

  return null;
}
