import {embeddingPage, formatDate, isLegacyHost} from './legacyEmbed';

describe('legacyEmbed', () => {
  it('recognises the Heroku host, with or without a port', () => {
    expect(isLegacyHost('icruiting-api.herokuapp.com')).toBe(true);
    expect(isLegacyHost('ICRUITING-API.herokuapp.com:443')).toBe(true);
    expect(isLegacyHost('api.icruiting.at')).toBe(false);
    expect(isLegacyHost(undefined)).toBe(false);
  });

  it('keeps host and path of the embedding page, nothing that could carry tracking ids', () => {
    expect(embeddingPage('https://icons.at/de/bewerbung?utm_source=x#form')).toBe(
      'icons.at/de/bewerbung',
    );
    expect(embeddingPage('https://talentelevator.at/')).toBe('talentelevator.at');
  });

  it('is no embedding page when the referer is missing, odd or one of our own hosts', () => {
    expect(embeddingPage(undefined)).toBeNull();
    expect(embeddingPage('not a url')).toBeNull();
    expect(embeddingPage('android-app://com.google.android.gm/')).toBeNull();
    expect(embeddingPage('https://icruiting-api.herokuapp.com/forms/x/html')).toBeNull();
    expect(embeddingPage('https://api.icruiting.at/forms/x/html')).toBeNull();
  });

  it('writes dates the way the copy does', () => {
    expect(formatDate('2027-01-31')).toBe('31.01.2027');
  });
});
