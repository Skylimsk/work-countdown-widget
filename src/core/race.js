// Which F1 car view the countdown shows, from the workday schedule.
//   run    – working: the car drives, its position is the shift progress
//   pit    – lunch, or a stand-up break ("BOX BOX"): the car stops in the pit box
//   finish – shift over: the car waits at the chequered flag
//   grid   – a workday before the shift starts: the car waits on the grid
//   garage – a day you don't work: the car is parked in the garage
function raceView(now, config, s, { overtime = false, breakUntil = 0 } = {}) {
  const progress = Math.max(0, Math.min(1, (s.progress || 0) / 100));
  if (overtime) return { mode: 'run', progress: 1 };
  if (s.phase === 'work') return breakUntil > now.getTime() ? { mode: 'pit', label: 'BOX BOX', progress } : { mode: 'run', progress };
  if (s.phase === 'lunch') return { mode: 'pit', label: 'PIT', progress };
  if (s.phase === 'done') return { mode: 'finish', progress: 1 };
  if (config.workDays.includes(now.getDay())) return { mode: 'grid', progress: 0 };
  return { mode: 'garage', progress: 0, next: s.target || null };
}

function untilText(ms) {
  const minutes = Math.max(0, Math.round(ms / 60000));
  const d = Math.floor(minutes / 1440), h = Math.floor(minutes % 1440 / 60), m = minutes % 60;
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : `${m}m`;
}

// "Next shift Mon 09:00" and "in 1d 14h" for the garage view.
function nextShiftText(now, next) {
  if (!next) return { when: 'No workdays set', until: '' };
  const day = next.toLocaleDateString('en-GB', { weekday: 'short' });
  const time = next.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  return { when: `Next shift ${day} ${time}`, until: 'in ' + untilText(next - now) };
}

module.exports = { raceView, nextShiftText, untilText };
