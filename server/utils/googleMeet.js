const { google } = require('googleapis');

async function createGoogleMeetEvent(user, startTime, endTime, summary, attendeeEmail) {
  const oAuth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );

  oAuth2Client.setCredentials({
    access_token: user.accessToken,
    refresh_token: user.refreshToken
  });

  const calendar = google.calendar({ version: 'v3', auth: oAuth2Client });

  const event = {
    summary,
    start: { dateTime: startTime },
    end: { dateTime: endTime },
    attendees: [{ email: attendeeEmail }],
    conferenceData: {
      createRequest: { requestId: 'meet-' + Date.now() }
    }
  };

  const res = await calendar.events.insert({
    calendarId: 'primary',
    resource: event,
    conferenceDataVersion: 1,
    sendUpdates: 'all' // ensures invitations are sent
  });

  return res.data;
}

module.exports = { createGoogleMeetEvent };
