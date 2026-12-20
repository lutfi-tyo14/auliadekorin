import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Hourglass,
  LayoutGrid,
  LayoutList,
  MapPin,
} from 'lucide-react';
import {
  buildCalendarMonthGrid,
  computeSetupScheduleBadge,
  formatIndonesianDate,
  formatIndonesianDayDate,
  getOrderStatusDisplayLabel,
  normalizeClockTime,
  type LeadOrderItem,
  type OrderStatus,
} from '../utils/crmLogic';

interface CalendarSchedulerProps {
  orders: LeadOrderItem[];
  onSelectOrder: (order: LeadOrderItem) => void;
}

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const WEEKDAY_HEADERS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function getStatusColorStyle(status: OrderStatus): {
  badgeClass: string;
  label: string;
} {
  if (status === 'Leads') {
    return {
      badgeClass: 'bg-amber-50 text-amber-900 border-amber-300',
      label: getOrderStatusDisplayLabel(status),
    };
  }
  if (status === 'Confirmed Order') {
    return {
      badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-300',
      label: getOrderStatusDisplayLabel(status),
    };
  }
  return {
    badgeClass: 'bg-sky-50 text-sky-900 border-sky-300',
    label: getOrderStatusDisplayLabel(status),
  };
}

export function CalendarScheduler({ orders, onSelectOrder }: CalendarSchedulerProps) {
  const [viewMode, setViewMode] = useState<'both' | 'calendar' | 'list'>('both');
  const [cursorDate, setCursorDate] = useState(() => {
    return { year: 2026, month: 11 };
  });

  const cells = useMemo(
    () => buildCalendarMonthGrid(cursorDate.year, cursorDate.month, orders),
    [cursorDate.year, cursorDate.month, orders]
  );

  const sortedOrders = useMemo(
    () => [...orders].sort((a, b) => a.event_date.localeCompare(b.event_date)),
    [orders]
  );

  const conflictDates = useMemo(() => {
    const counts = new Map<string, number>();
    for (const order of orders) {
      counts.set(order.event_date, (counts.get(order.event_date) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .filter(([, count]) => count > 1)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [orders]);

  const goPrevMonth = () => {
    setCursorDate((prev) =>
      prev.month === 0
        ? { year: prev.year - 1, month: 11 }
        : { year: prev.year, month: prev.month - 1 }
    );
  };

  const goNextMonth = () => {
    setCursorDate((prev) =>
      prev.month === 11
        ? { year: prev.year + 1, month: 0 }
        : { year: prev.year, month: prev.month + 1 }
    );
  };

  const showCalendar = viewMode === 'both' || viewMode === 'calendar';
  const showList = viewMode === 'both' || viewMode === 'list';

  return (
    <section className="space-y-5">
      {/* Conflict Summary Banner */}
      {conflictDates.length > 0 && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-xs text-rose-900">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-600 text-white font-semibold">
              <AlertTriangle className="w-3 h-3" aria-hidden="true" />
              Bentrok
            </span>
            <span>
              Terdeteksi jadwal ganda pada:{' '}
              <strong className="font-semibold">
                {conflictDates
                  .map((c) => `${formatIndonesianDate(c.date)} (${c.count} acara)`)
                  .join(', ')}
              </strong>
              . Pastikan kesiapan tim pemasangan cadangan.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              const [y, m] = conflictDates[0].date.split('-').map(Number);
              setCursorDate({ year: y, month: m - 1 });
              setViewMode('both');
            }}
            className="text-xs font-semibold text-rose-700 hover:underline whitespace-nowrap shrink-0"
          >
            Fokus ke Tanggal Bentrok
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrevMonth}
              aria-label="Bulan sebelumnya"
              className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <h3 className="text-base font-semibold text-slate-900 min-w-[160px] text-center tabular-nums">
              {MONTH_NAMES[cursorDate.month]} {cursorDate.year}
            </h3>
            <button
              type="button"
              onClick={goNextMonth}
              aria-label="Bulan berikutnya"
              className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* View Toggle */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto max-w-full">
            <button
              type="button"
              onClick={() => setViewMode('both')}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 ${
                viewMode === 'both'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kalender &amp; Kartu</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 ${
                viewMode === 'calendar'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kisi Kalender</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-[11px] sm:text-xs font-medium whitespace-nowrap shrink-0 ${
                viewMode === 'list'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Daftar Kartu</span>
            </button>
          </div>
        </div>

        {/* Explicit Status Legend */}
        <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-sm bg-amber-400 border border-amber-500"
              aria-hidden="true"
            />
            Kuning: Calon Pelanggan (Leads)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-sm bg-emerald-500 border border-emerald-600"
              aria-hidden="true"
            />
            Hijau: Jadwal Terkunci (Confirmed)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-sm bg-sky-500 border border-sky-600"
              aria-hidden="true"
            />
            Biru: Acara Selesai
          </span>
        </div>
      </div>

      {/* Monthly Calendar Grid */}
      {showCalendar && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[640px]">
              <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50">
                {WEEKDAY_HEADERS.map((day) => (
                  <div
                    key={day}
                    className="py-2.5 px-2 text-center text-xs font-semibold text-slate-600"
                  >
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 divide-x divide-y divide-slate-200">
                {cells.map((cell) => (
                  <div
                    key={cell.isoDate}
                    className={`min-h-[118px] p-2 flex flex-col gap-1.5 ${
                      cell.hasScheduleConflict
                        ? 'bg-rose-50/40'
                        : cell.isCurrentMonth
                          ? 'bg-white'
                          : 'bg-slate-50/70 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-xs font-medium font-mono-tabular ${
                          cell.isCurrentMonth ? 'text-slate-800' : 'text-slate-400'
                        }`}
                      >
                        {cell.dayNumber}
                      </span>
                      {cell.hasScheduleConflict && (
                        <span
                          title="Lebih dari 1 acara di tanggal ini"
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-600 text-[10px] font-semibold text-white"
                        >
                          <AlertTriangle className="w-2.5 h-2.5" aria-hidden="true" />
                          Bentrok
                        </span>
                      )}
                    </div>

                    <div className="space-y-1">
                      {cell.orders.map((order) => {
                        const style = getStatusColorStyle(order.order_status);
                        const scheduleInfo = computeSetupScheduleBadge(order);
                        return (
                          <button
                            key={order.id}
                            type="button"
                            onClick={() => onSelectOrder(order)}
                            className={`w-full text-left px-2 py-1 rounded border text-[11px] leading-tight transition-opacity hover:opacity-85 ${style.badgeClass}`}
                          >
                            <div className="font-semibold truncate">{order.customer_name}</div>
                            <div className="opacity-90 truncate font-mono-tabular">
                              Setup: {scheduleInfo.setupShortLabel}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Schedule Cards */}
      {showList && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Daftar Kartu Jadwal Pemasangan ({sortedOrders.length} Jadwal)
              </h3>
              <p className="text-xs text-slate-500">
                Menampilkan hari &amp; tanggal acara, jam spesifik pemasangan (WITA), serta target
                penyelesaian lapangan.
              </p>
            </div>
          </div>

          <div
            data-testid="schedule-cards-grid"
            className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
          >
            {sortedOrders.length === 0 ? (
              <div className="col-span-full bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
                Belum ada jadwal pemasangan dekorasi yang tercatat.
              </div>
            ) : (
              sortedOrders.map((order) => {
                const style = getStatusColorStyle(order.order_status);
                const isConflictDate = conflictDates.some((c) => c.date === order.event_date);
                const scheduleInfo = computeSetupScheduleBadge(order);
                const eventTimeLabel = normalizeClockTime(order.event_time, '15:00');
                const badgeClass =
                  scheduleInfo.mode === 'H-1'
                    ? 'bg-indigo-50 text-indigo-900 border-indigo-200'
                    : scheduleInfo.mode === 'H-0'
                      ? 'bg-amber-50 text-amber-900 border-amber-300'
                      : 'bg-rose-50 text-rose-900 border-rose-200';
                return (
                  <article
                    key={order.id}
                    className={`bg-white border rounded-xl p-4 flex flex-col justify-between gap-3 ${
                      isConflictDate ? 'border-rose-300' : 'border-slate-200'
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-xs font-mono-tabular font-semibold text-[#9F4A54]">
                              Acara: {formatIndonesianDayDate(order.event_date)} · {eventTimeLabel} WITA
                            </p>
                            {isConflictDate && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-600 text-[10px] font-semibold text-white">
                                <AlertTriangle className="w-2.5 h-2.5" aria-hidden="true" />
                                Bentrok
                              </span>
                            )}
                          </div>
                          <h4 className="text-base font-semibold text-slate-900 mt-0.5 break-words">
                            {order.customer_name}
                          </h4>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded border text-xs font-medium whitespace-nowrap shrink-0 ${style.badgeClass}`}
                        >
                          {style.label}
                        </span>
                      </div>

                      <div className="rounded-lg bg-slate-50 border border-slate-200 p-2.5 space-y-2 text-xs">
                        <div className="flex items-center gap-2 text-slate-800 font-medium font-mono-tabular">
                          <Clock className="w-3.5 h-3.5 text-[#9F4A54] shrink-0" aria-hidden="true" />
                          <span>Setup: {scheduleInfo.setupDateTimeLabel}</span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-1 rounded border text-[11px] font-semibold ${badgeClass}`}
                        >
                          <Hourglass className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{scheduleInfo.badgeLabel}</span>
                        </span>
                      </div>

                      <div className="text-xs text-slate-600 flex items-start gap-1.5">
                        <MapPin
                          className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400"
                          aria-hidden="true"
                        />
                        <span className="break-words">{order.event_location}</span>
                      </div>

                      <p className="text-xs text-slate-500">
                        {order.package_name} · Pembayaran:{' '}
                        <strong className="text-slate-700">{order.payment_status}</strong>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectOrder(order)}
                      className="w-full py-2 px-3 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                    >
                      Lihat / Ubah Jadwal
                    </button>
                  </article>
                );
              })
            )}
          </div>
        </div>
      )}
    </section>
  );
}
