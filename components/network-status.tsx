'use client';

import { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';

export default function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    // Initial check
    setIsOnline(navigator.onLine);

    const handleOnline = () => {
      setIsOnline(true);
      setShowNotification(true);
      // Hide the "Back Online" message after 3 seconds
      const timer = setTimeout(() => {
        setShowNotification(false);
      }, 3000);
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowNotification(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!showNotification && isOnline) return null;

  return (
    <div className={`fixed bottom-4 right-4 z-50 transition-all duration-500 transform ${showNotification || !isOnline ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
      {!isOnline ? (
        <div className="bg-red-600 text-white px-4 py-3 rounded-lg shadow-2xl flex items-center space-x-3 animate-pulse">
          <WifiOff className="h-5 w-5" />
          <div>
            <p className="font-bold text-sm">You are offline</p>
            <p className="text-xs opacity-90">Please check your internet connection.</p>
          </div>
        </div>
      ) : showNotification ? (
        <div className="bg-green-600 text-white px-4 py-3 rounded-lg shadow-2xl flex items-center space-x-3">
          <Wifi className="h-5 w-5" />
          <div>
            <p className="font-bold text-sm">Back Online</p>
            <p className="text-xs opacity-90">Internet connection restored.</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
