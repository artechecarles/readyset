import { formatDate } from '@angular/common';
import { Booking } from '../../core/models/booking';
import { isFullDayInterval } from '../../core/services/booking-rules';

/**
 * Human-readable time of a booking (Catalan locale):
 * - hourly:          "dj., 26 de nov. · 09:00 – 11:00"   (or "09:00 – 11:00" without date)
 * - one full day:    "dj., 26 de nov. · Dia complet"      (or "Dia complet")
 * - several days:    "26 de nov. – 27 de nov. · 2 dies"
 */
export function formatBookingTime(booking: Booking, locale: string, withDate = true): string {
  const format = (date: string | Date, pattern: string) => formatDate(date, pattern, locale);
  const day = withDate ? `${format(booking.startAt, 'EEE, d MMM')} · ` : '';

  if (!isFullDayInterval(booking)) {
    return `${day}${format(booking.startAt, 'HH:mm')} – ${format(booking.endAt, 'HH:mm')}`;
  }

  const lastDay = new Date(booking.endAt);
  lastDay.setDate(lastDay.getDate() - 1);
  if (lastDay.toDateString() === new Date(booking.startAt).toDateString()) {
    return `${day}Dia complet`;
  }

  const days = Math.round((new Date(booking.endAt).getTime() - new Date(booking.startAt).getTime()) / 86_400_000);
  return `${format(booking.startAt, 'd MMM')} – ${format(lastDay, 'd MMM')} · ${days} dies`;
}
