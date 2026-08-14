import { google } from 'googleapis';

export interface CalendarEventItem {
  id: string;
  summary: string;
  description: string;
  location: string;
  start: string;
  end: string;
}

const HISTORY_START_ISO = '2000-01-01T00:00:00.000Z';

function getPrivateKey(): string {
  const key = process.env.GOOGLE_PRIVATE_KEY;

  if (!key) {
    throw new Error('Missing GOOGLE_PRIVATE_KEY environment variable.');
  }

  return key.replace(/\\n/g, '\n');
}

export async function getAllEvents(): Promise<CalendarEventItem[]> {
  const calendarId = process.env.GOOGLE_CALENDAR_ID;
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;

  if (!calendarId || !clientEmail) {
    return [];
  }

  const auth = new google.auth.JWT({
    email: clientEmail,
    key: getPrivateKey(),
    scopes: ['https://www.googleapis.com/auth/calendar.readonly'],
  });

  const calendar = google.calendar({ version: 'v3', auth });

  const response = await calendar.events.list({
    calendarId,
    singleEvents: true,
    orderBy: 'startTime',
    maxResults: 2500,
    timeMin: HISTORY_START_ISO,
  });

  return (response.data.items ?? [])
    .map((item) => ({
      id: item.id ?? crypto.randomUUID(),
      summary: item.summary ?? 'Bez názvu',
      description: item.description ?? '',
      location: item.location ?? '',
      start: item.start?.dateTime ?? item.start?.date ?? '',
      end: item.end?.dateTime ?? item.end?.date ?? '',
    }))
    .filter((item) => Boolean(item.start))
    .sort((a, b) => new Date(b.start).getTime() - new Date(a.start).getTime());
}
