import SummaryCardBody from './SummaryCardBody.js';

/** One figure on a card of its own, laid out as on AdminSummaryCards. It has no icon: `icon` and `color` from before are left out. */
export default function StatCard({ label, value, hint, trend, trendLabel, goodWhen, format, chart, countUp }) {
  return (
    <div className="rounded-2xl bg-surface p-6 ring-1 ring-inset ring-tone-100 transition-all hover:scale-[1.02]">
      <SummaryCardBody {...{ label, value, hint, trend, trendLabel, goodWhen, format, chart, countUp }} figure="text-3xl" />
    </div>
  );
}
