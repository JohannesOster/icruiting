import {TLegacyEmbed} from 'services';

export type LegacyEmbedNoticeProps = {
  embed: TLegacyEmbed;
  /** The form builder of the embedded form, where „iFrame kopieren“ gives the new snippet. */
  formBuilderHref: string;
  onDismiss: () => Promise<unknown>;
};
