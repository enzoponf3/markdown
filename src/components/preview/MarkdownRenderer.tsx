import type { ComponentProps } from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeSanitize from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';
import { defaultSchema } from 'hast-util-sanitize';
import type { Schema } from 'hast-util-sanitize';
import { useAssetUrl } from '../../hooks/useAssetUrl';
import { useLanguage } from '../../hooks/useLanguage';
import { parse_asset_reference } from '../../services/markdown.service';

const SANITIZE_SCHEMA: Schema = {
  ...defaultSchema,
  protocols: {
    ...defaultSchema.protocols,
    src: [...(defaultSchema.protocols?.src ?? []), 'asset'],
  },
};

function MarkdownImage(props: ComponentProps<'img'> & { node?: unknown }) {
  const { node, src, alt, ...image_props } = props;
  const { t } = useLanguage();
  void node;

  const asset_src = typeof src === 'string' && src.startsWith('asset:') ? src : null;
  const asset_id = asset_src ? parse_asset_reference(asset_src) : null;
  const object_url = useAssetUrl(asset_id);

  if (asset_src && !asset_id) {
    return (
      <span className="asset-missing">
        {t('preview.imageUnavailable', { name: alt || asset_src })}
      </span>
    );
  }

  if (asset_id) {
    if (!object_url) {
      return (
        <span className="asset-missing">
          {t('preview.imageUnavailable', { name: alt || asset_id })}
        </span>
      );
    }

    return <img src={object_url} alt={alt ?? ''} {...image_props} />;
  }

  return <img src={typeof src === 'string' ? src : undefined} alt={alt ?? ''} {...image_props} />;
}

export function MarkdownRenderer({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[[rehypeSanitize, SANITIZE_SCHEMA]]}
      urlTransform={(url) => url}
      components={{ img: MarkdownImage }}
    >
      {content}
    </ReactMarkdown>
  );
}
