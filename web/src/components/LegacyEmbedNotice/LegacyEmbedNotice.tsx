import React, {useState} from 'react';
import Link from 'next/link';
import {Action, Actions, Banner, Dismiss, Icon, Message} from './LegacyEmbedNotice.sc';
import {LegacyEmbedNoticeProps} from './types';

const germanDate = (date: string) =>
  new Intl.DateTimeFormat('de-AT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Europe/Vienna',
  }).format(new Date(date));

/**
 * Across the top of a job whose application form a customer page still loads with a snippet
 * copied before JO-48, i.e. through icruiting-api.herokuapp.com, which is being retired (JO-85,
 * docs/embed.md). "Erledigt" hides it until the old snippet is seen again.
 */
export const LegacyEmbedNotice = ({embed, formBuilderHref, onDismiss}: LegacyEmbedNoticeProps) => {
  const [dismissing, setDismissing] = useState(false);
  const where = embed.seenOn ? ` auf ${embed.seenOn}` : '';

  return (
    <Banner role="note">
      <Icon aria-hidden>!</Icon>
      <Message>
        <b>Auf eurer Website läuft noch der alte Einbettungscode</b>, zuletzt gesehen am{' '}
        {germanDate(embed.seenAt)}
        {where}. Ersetzt ihn bis {germanDate(embed.deadline)}, sonst verschwindet das Formular dort.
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
