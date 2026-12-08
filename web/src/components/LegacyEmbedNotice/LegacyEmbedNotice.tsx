import React, {useState} from 'react';
import Link from 'next/link';
import {Action, Actions, Banner, Dismiss, Icon, Message, Ways} from './LegacyEmbedNotice.sc';
import {LegacyEmbedNoticeProps} from './types';

// Customers whose site embeds the form with their own code (icons.at does) can't re-copy a
// snippet; they replace the host by hand. Both reach the same server (docs/embed.md).
const LEGACY_HOST = 'icruiting-api.herokuapp.com';
const CURRENT_HOST = 'api.icruiting.at';

const germanDate = (date: string) =>
  new Intl.DateTimeFormat('de-AT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Europe/Vienna',
  }).format(new Date(date));

/**
 * Across the top of a job whose application form a customer page still loads with a snippet
 * copied before JO-48, i.e. through icruiting-api.herokuapp.com. That page now gets a notice
 * instead of the form (JO-85, docs/embed.md). "Erledigt" hides this until it is seen again.
 */
export const LegacyEmbedNotice = ({embed, formBuilderHref, onDismiss}: LegacyEmbedNoticeProps) => {
  const [dismissing, setDismissing] = useState(false);
  const where = embed.seenOn ? ` auf ${embed.seenOn}` : '';

  return (
    <Banner role="note">
      <Icon aria-hidden>!</Icon>
      <Message>
        <p>
          <b>Euer Bewerbungsformular wird auf eurer Website nicht mehr angezeigt.</b> Sie bindet es
          noch über die alte Adresse ein (zuletzt gesehen am {germanDate(embed.seenAt)}
          {where}). Bitte umstellen:
        </p>
        <Ways>
          <li>
            <b>Code aus icruiting eingefügt:</b> neuen Code kopieren und den alten damit ersetzen.
          </li>
          <li>
            <b>Eigener Code:</b> überall <code>{LEGACY_HOST}</code> durch{' '}
            <code>{CURRENT_HOST}</code> ersetzen.
          </li>
        </Ways>
        <p>Ab {germanDate(embed.deadline)} wird die alte Adresse ganz abgeschaltet.</p>
      </Message>
      <Actions>
        <Link href={formBuilderHref} passHref legacyBehavior>
          <Action>Neuen Code kopieren</Action>
        </Link>
        <Dismiss
          type="button"
          title="Ausblenden, bis der alte Code wieder auftaucht"
          disabled={dismissing}
          onClick={() => {
            setDismissing(true);
            onDismiss().finally(() => setDismissing(false));
          }}
        >
          Erledigt
        </Dismiss>
      </Actions>
    </Banner>
  );
};
