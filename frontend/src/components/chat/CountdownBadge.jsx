import React, { useEffect, useState } from 'react';
import { FiClock, FiAlertTriangle } from 'react-icons/fi';
import { formatRemainingTime } from '../../utils/formatters.js';
import toast from 'react-hot-toast';

export const CountdownBadge = ({ remainingSeconds, chatType, isExpired, onExpire }) => {
  const [warned5Min, setWarned5Min] = useState(false);
  const [warned1Min, setWarned1Min] = useState(false);

  useEffect(() => {
    if (remainingSeconds === null || remainingSeconds === undefined || isExpired) return;

    if (remainingSeconds <= 300 && remainingSeconds > 290 && !warned5Min) {
      toast('Your chat expires in 5 minutes.', {
        icon: '⏳',
        duration: 4000,
      });
      setWarned5Min(true);
    }

    if (remainingSeconds <= 60 && remainingSeconds > 50 && !warned1Min) {
      toast.error('Your chat expires in 1 minute.', {
        duration: 5000,
      });
      setWarned1Min(true);
    }

    if (remainingSeconds <= 0 && !isExpired) {
      toast.error('This chat has expired.', {
        duration: 5000,
      });
      if (onExpire) onExpire();
    }
  }, [remainingSeconds, isExpired, warned5Min, warned1Min, onExpire]);

  if (chatType !== 'temporary') {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-base-300 text-base-content/80">
        <span className="w-2 h-2 rounded-full bg-success"></span>
        <span>Permanent Chat</span>
      </div>
    );
  }

  if (isExpired || (remainingSeconds !== null && remainingSeconds <= 0)) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-error/15 text-error border border-error/30">
        <FiAlertTriangle className="w-3.5 h-3.5" />
        <span>Chat Expired</span>
      </div>
    );
  }

  const isUrgent = remainingSeconds !== null && remainingSeconds <= 60;
  const isWarning = remainingSeconds !== null && remainingSeconds <= 300;

  return (
    <div
      className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold transition-colors ${
        isUrgent
          ? 'bg-error/20 text-error border border-error animate-pulse'
          : isWarning
          ? 'bg-warning/20 text-warning border border-warning/40'
          : 'bg-primary/10 text-primary border border-primary/30'
      }`}
      title="Temporary chat remaining duration"
    >
      <FiClock className={`w-3.5 h-3.5 ${isUrgent ? 'animate-spin' : ''}`} />
      <span>Expires in {formatRemainingTime(remainingSeconds)}</span>
    </div>
  );
};

export default CountdownBadge;
