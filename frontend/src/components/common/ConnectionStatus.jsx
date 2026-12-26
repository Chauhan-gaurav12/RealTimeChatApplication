import React, { useEffect, useState } from 'react';
import { socketService } from '../../socket/socketService.js';

export const ConnectionStatus = () => {
  const [status, setStatus] = useState(socketService.connectionStatus);

  useEffect(() => {
    const unsubscribe = socketService.subscribeStatus((newStatus) => {
      setStatus(newStatus);
    });
    return () => unsubscribe();
  }, []);

  if (status === 'connected') {
    return (
      <div className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-success/10 text-success border border-success/20">
        <span className="w-2 h-2 rounded-full bg-success animate-pulse"></span>
        <span className="hidden sm:inline">Connected</span>
      </div>
    );
  }

  if (status === 'connecting') {
    return (
      <div className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-warning/10 text-warning border border-warning/20">
        <span className="w-2 h-2 rounded-full bg-warning animate-ping"></span>
        <span>Reconnecting...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-full bg-error/10 text-error border border-error/20">
      <span className="w-2 h-2 rounded-full bg-error"></span>
      <span>Disconnected</span>
    </div>
  );
};

export default ConnectionStatus;
