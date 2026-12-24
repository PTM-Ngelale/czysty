export const BOOKING_ADMIN_EMAILS = ['info@czystycleaners.com', 'chairman@czystycleaners.com', 'admin@czystycleaners.com']

export const EMAIL_FOOTER_HTML = `
  <hr style="border:none;border-top:1px solid #eee;margin-top:24px;margin-bottom:24px" />
  <p style="font-size:12px;color:#6b7280">
    Czysty Cleaners Int'l Ltd, Port Harcourt<br/>
    0807 213 3343 · info.czysty@gmail.com
  </p>
`

/** Everything a customer types must go through this before it is put in an email. */
export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function getBookingAdminRecipients(): string[] {
  const configured = process.env.NOTIFICATION_EMAIL
    ?.split(',')
    .map((email) => email.trim())
    .filter(Boolean)

  const recipients = [...(configured ?? []), ...BOOKING_ADMIN_EMAILS]
  return [...new Set(recipients)]
}

export type BookingMetaFields = {
  bookingType?: string
  service?: string
  months?: string
  customerName?: string
  customerPhone?: string
  customerEmail?: string
  space?: string
  address?: string
  landmark?: string
  access?: string
  date?: string
  arrivalWindow?: string
  frequency?: string
  extraTasks?: string
  notes?: string
  additionalStaff?: string
}

const FIELD_LABELS: [keyof BookingMetaFields, string][] = [
  ['bookingType', 'Booking type'],
  ['service', 'Service'],
  ['months', 'Months paid for'],
  ['customerName', 'Customer'],
  ['customerPhone', 'Customer phone'],
  ['customerEmail', 'Customer email'],
  ['space', 'Space'],
  ['address', 'Address'],
  ['landmark', 'Landmark'],
  ['access', 'Gate'],
  ['date', 'Date'],
  ['arrivalWindow', 'Arrival window'],
  ['frequency', 'Frequency'],
  ['extraTasks', 'Extra tasks'],
  ['notes', 'Notes'],
  ['additionalStaff', 'Additional staff'],
]

export function pickBookingMetaFields(source: Record<string, unknown>): BookingMetaFields {
  const meta: BookingMetaFields = {}
  for (const [key] of FIELD_LABELS) {
    const value = source?.[key]
    if (typeof value === 'string' && value.trim()) meta[key] = value
  }
  return meta
}

export function renderBookingDetailsHtml(meta: BookingMetaFields): string {
  const rows = FIELD_LABELS.filter(([key]) => meta[key])

  if (!rows.length) return ''

  return `
    <h3 style="color:#085d33;margin-top:24px">Booking Details</h3>
    <table style="border-collapse:collapse;width:100%">
      ${rows
        .map(
          ([key, label]) =>
            `<tr><td style="padding:8px;border:1px solid #ddd"><strong>${label}</strong></td><td style="padding:8px;border:1px solid #ddd">${escapeHtml(meta[key])}</td></tr>`,
        )
        .join('')}
    </table>
  `
}
