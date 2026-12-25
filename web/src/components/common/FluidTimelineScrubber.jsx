import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'motion/react';

// Apple WWDC 2018 exact rubber-banding function (soft resistance past boundaries)
function rubberband(overshoot, dimension, constant = 0.55) {
  if (dimension <= 0) return 0;
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

// Apple WWDC 2018 exact exponential momentum projection function
function project(initialVelocityPxPerSec, decelerationRate = 0.992) {
  return ((initialVelocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

/**
 * Direct-manipulation timeline scrubber applying Apple Fluid Interfaces rules:
 * 1:1 pointer tracking respecting grab offset, interruptible spring, velocity handoff,
 * momentum projection on flick, and rubber-banding at Jan 17 / Agu 18 boundaries.
 */
export function FluidTimelineScrubber({
  count,
  value,
  onChange,
  onInteractStart,
  startLabel = 'Jan 17',
  endLabel = 'Agu 18',
  ariaLabel = 'Pilih bulan animasi',
}) {
  const trackRef = useRef(null);
  const [trackWidth, setTrackWidth] = useState(240);
  const [dragging, setDragging] = useState(false);

  const dragStateRef = useRef({
    active: false,
    pointerId: null,
    grabOffset: 0,
    history: [],
    animCtrl: null,
  });

  const thumbX = useMotionValue(0);
  const fillWidth = useTransform(thumbX, (x) => {
    const clamped = Math.max(0, Math.min(trackWidth, x));
    return `${clamped}px`;
  });

  const maxIdx = Math.max(1, count - 1);

  // Measure track width responsively
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return undefined;
    const measure = () => setTrackWidth(el.getBoundingClientRect().width || 240);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Sync thumb position when value changes externally (Play animation, Reset, keyboard)
  useEffect(() => {
    if (dragStateRef.current.active) return;
    const targetX = (value / maxIdx) * trackWidth;
    dragStateRef.current.animCtrl?.stop();
    dragStateRef.current.animCtrl = animate(thumbX, targetX, {
      type: 'spring',
      bounce: 0,
      duration: 0.34,
    });
  }, [value, maxIdx, trackWidth, thumbX]);

  const posToIndex = (px) => {
    const clamped = Math.max(0, Math.min(trackWidth, px));
    return Math.round((clamped / Math.max(1, trackWidth)) * maxIdx);
  };

  const handlePointerDown = (e) => {
    const el = trackRef.current;
    if (!el) return;
    e.preventDefault();
    el.setPointerCapture(e.pointerId);

    // Interrupt any in-flight spring cleanly from live presentation value
    dragStateRef.current.animCtrl?.stop();
    if (onInteractStart) onInteractStart();

    const rect = el.getBoundingClientRect();
    const pointerX = e.clientX - rect.left;
    const currentThumbX = thumbX.get();
    const isGrabbingThumb = Math.abs(pointerX - currentThumbX) <= 18;

    const grabOffset = isGrabbingThumb ? pointerX - currentThumbX : 0;
    const nextPos = isGrabbingThumb ? currentThumbX : Math.max(0, Math.min(trackWidth, pointerX));

    dragStateRef.current.active = true;
    dragStateRef.current.pointerId = e.pointerId;
    dragStateRef.current.grabOffset = grabOffset;
    dragStateRef.current.history = [{ x: nextPos, t: performance.now() }];
    setDragging(true);

    thumbX.set(nextPos);
    const nextIdx = posToIndex(nextPos);
    if (nextIdx !== value) onChange(nextIdx);
  };

  const handlePointerMove = (e) => {
    if (!dragStateRef.current.active) return;
    const el = trackRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const rawPos = e.clientX - rect.left - dragStateRef.current.grabOffset;

    let displayPos = rawPos;
    if (rawPos < 0) {
      displayPos = rubberband(rawPos, Math.min(trackWidth * 0.35, 72));
    } else if (rawPos > trackWidth) {
      displayPos = trackWidth + rubberband(rawPos - trackWidth, Math.min(trackWidth * 0.35, 72));
    }

    thumbX.set(displayPos);

    const now = performance.now();
    const hist = dragStateRef.current.history;
    hist.push({ x: displayPos, t: now });
    // Keep last ~70ms window for clean velocity estimate
    while (hist.length > 2 && now - hist[0].t > 70) {
      hist.shift();
    }

    const nextIdx = posToIndex(displayPos);
    if (nextIdx !== value) onChange(nextIdx);
  };

  const finishDrag = (e) => {
    if (!dragStateRef.current.active) return;
    const el = trackRef.current;
    if (el && el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }

    dragStateRef.current.active = false;
    setDragging(false);

    const hist = dragStateRef.current.history;
    let velocity = 0;
    if (hist.length >= 2) {
      const first = hist[0];
      const last = hist[hist.length - 1];
      const dt = (last.t - first.t) / 1000;
      if (dt > 0.004) {
        velocity = (last.x - first.x) / dt;
      }
    }

    const liveX = thumbX.get();
    const projectedX = liveX + project(velocity, 0.992);
    const snappedIdx = posToIndex(projectedX);
    const targetX = (snappedIdx / maxIdx) * trackWidth;

    if (snappedIdx !== value) onChange(snappedIdx);

    const hadFlick = Math.abs(velocity) > 140;
    dragStateRef.current.animCtrl = animate(thumbX, targetX, {
      type: 'spring',
      bounce: hadFlick ? 0.16 : 0,
      duration: 0.36,
      velocity,
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (onInteractStart) onInteractStart();
      onChange(Math.min(maxIdx, value + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      if (onInteractStart) onInteractStart();
      onChange(Math.max(0, value - 1));
    } else if (e.key === 'Home') {
      e.preventDefault();
      if (onInteractStart) onInteractStart();
      onChange(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      if (onInteractStart) onInteractStart();
      onChange(maxIdx);
    }
  };

  return (
    <div className="flex items-center gap-3 flex-1 sm:max-w-md select-none">
      <span className="text-[11px] font-mono text-[#6E6E73] dark:text-[#98989D] shrink-0">
        {startLabel}
      </span>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={maxIdx}
        aria-valuenow={value}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="relative flex h-8 flex-1 items-center cursor-grab active:cursor-grabbing touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-full"
      >
        {/* Rail */}
        <div className="h-[5px] w-full rounded-full bg-black/[0.1] dark:bg-white/[0.14] overflow-hidden">
          <motion.div
            style={{ width: fillWidth }}
            className="h-full rounded-full bg-[#0071E3] dark:bg-[#0A84FF]"
          />
        </div>

        {/* Thumb — 1:1 pointer tracked, subtle tactile expand while dragging */}
        <motion.div
          style={{ x: thumbX }}
          animate={{ scale: dragging ? 1.18 : 1 }}
          transition={{ type: 'spring', bounce: 0, duration: 0.2 }}
          className="absolute left-0 top-1/2 -ml-[10px] -mt-[10px] h-5 w-5 rounded-full bg-white border border-black/10 shadow-[0_2px_8px_rgba(0,0,0,0.22),0_0.5px_1px_rgba(0,0,0,0.12)] dark:bg-[#F5F5F7] dark:border-white/20"
        />
      </div>

      <span className="text-[11px] font-mono text-[#6E6E73] dark:text-[#98989D] shrink-0">
        {endLabel}
      </span>
    </div>
  );
}

