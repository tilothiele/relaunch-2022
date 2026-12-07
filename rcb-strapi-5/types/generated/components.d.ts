import type { Schema, Struct } from '@strapi/strapi';

export interface BlocksMedia extends Struct.ComponentSchema {
  collectionName: 'components_blocks_medias';
  info: {
    description: 'Image or video block';
    displayName: 'Media';
  };
  attributes: {
    alt: Schema.Attribute.String;
    caption: Schema.Attribute.String;
    media: Schema.Attribute.Media<'images' | 'videos' | 'files'>;
    mediaUrl: Schema.Attribute.String;
  };
}

export interface BlocksQuote extends Struct.ComponentSchema {
  collectionName: 'components_blocks_quotes';
  info: {
    description: 'Pull quote block';
    displayName: 'Quote';
  };
  attributes: {
    attribution: Schema.Attribute.String;
    quote: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface BlocksRichText extends Struct.ComponentSchema {
  collectionName: 'components_blocks_rich_texts';
  info: {
    description: 'Markdown or rich text block';
    displayName: 'Rich Text';
  };
  attributes: {
    body: Schema.Attribute.RichText & Schema.Attribute.Required;
  };
}

export interface SectionsArticleList extends Struct.ComponentSchema {
  collectionName: 'components_sections_article_lists';
  info: {
    description: 'Teaser list filtered by article type';
    displayName: 'Article List';
  };
  attributes: {
    anchorId: Schema.Attribute.String;
    articleType: Schema.Attribute.Enumeration<['blog', 'clubabend', 'all']> &
      Schema.Attribute.DefaultTo<'blog'>;
    intro: Schema.Attribute.Text;
    limit: Schema.Attribute.Integer &
      Schema.Attribute.SetMinMax<
        {
          max: 24;
          min: 1;
        },
        number
      > &
      Schema.Attribute.DefaultTo<8>;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    variant: Schema.Attribute.Enumeration<['section-a', 'section-b', 'plain']> &
      Schema.Attribute.DefaultTo<'section-a'>;
  };
}

export interface SectionsBoardGrid extends Struct.ComponentSchema {
  collectionName: 'components_sections_board_grids';
  info: {
    description: 'Board members grid section';
    displayName: 'Board Grid';
  };
  attributes: {
    anchorId: Schema.Attribute.String;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    variant: Schema.Attribute.Enumeration<['section-a', 'section-b', 'plain']> &
      Schema.Attribute.DefaultTo<'section-b'>;
  };
}

export interface SectionsBrandFooter extends Struct.ComponentSchema {
  collectionName: 'components_sections_brand_footers';
  info: {
    description: 'Toastmasters brand and club meta';
    displayName: 'Brand Footer';
  };
  attributes: {
    clubNumberLabel: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Toastmasters International Club-Nr. 2933296'>;
    clubUrl: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'https://www.toastmasters.org/Find-a-Club/02933296-rednerclub-bergedorf'>;
    logoUrl: Schema.Attribute.String;
    metaLine: Schema.Attribute.String &
      Schema.Attribute.DefaultTo<'Area 2 \u00B7 Division A \u00B7 District 95'>;
    variant: Schema.Attribute.Enumeration<['section-a', 'section-b', 'plain']> &
      Schema.Attribute.DefaultTo<'section-a'>;
  };
}

export interface SectionsDownloadList extends Struct.ComponentSchema {
  collectionName: 'components_sections_download_lists';
  info: {
    description: 'List downloads optionally filtered by category';
    displayName: 'Download List';
  };
  attributes: {
    anchorId: Schema.Attribute.String;
    category: Schema.Attribute.String;
    intro: Schema.Attribute.Text;
    title: Schema.Attribute.String;
    variant: Schema.Attribute.Enumeration<['section-a', 'section-b', 'plain']> &
      Schema.Attribute.DefaultTo<'plain'>;
  };
}

export interface SectionsHeroMedia extends Struct.ComponentSchema {
  collectionName: 'components_sections_hero_medias';
  info: {
    description: 'Full-bleed hero video or image';
    displayName: 'Hero Media';
  };
  attributes: {
    cta: Schema.Attribute.Component<'shared.link', false>;
    eyebrow: Schema.Attribute.String;
    headline: Schema.Attribute.String;
    poster: Schema.Attribute.Media<'images'>;
    posterUrl: Schema.Attribute.String;
    subline: Schema.Attribute.Text;
    variant: Schema.Attribute.Enumeration<['section-a', 'section-b', 'plain']> &
      Schema.Attribute.DefaultTo<'plain'>;
    videoUrl: Schema.Attribute.String;
  };
}

export interface SectionsIconList extends Struct.ComponentSchema {
  collectionName: 'components_sections_icon_lists';
  info: {
    description: 'Heading with iconed list items';
    displayName: 'Icon List';
  };
  attributes: {
    anchorId: Schema.Attribute.String;
    items: Schema.Attribute.Component<'shared.icon-item', true>;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    variant: Schema.Attribute.Enumeration<['section-a', 'section-b', 'plain']> &
      Schema.Attribute.DefaultTo<'section-a'>;
  };
}

export interface SectionsInfoGrid extends Struct.ComponentSchema {
  collectionName: 'components_sections_info_grids';
  info: {
    description: 'Grid of info cards';
    displayName: 'Info Grid';
  };
  attributes: {
    anchorId: Schema.Attribute.String;
    cards: Schema.Attribute.Component<'shared.info-card', true>;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    variant: Schema.Attribute.Enumeration<['section-a', 'section-b', 'plain']> &
      Schema.Attribute.DefaultTo<'section-b'>;
  };
}

export interface SectionsMap extends Struct.ComponentSchema {
  collectionName: 'components_sections_maps';
  info: {
    description: 'Embedded map section';
    displayName: 'Map';
  };
  attributes: {
    anchorId: Schema.Attribute.String & Schema.Attribute.DefaultTo<'maps'>;
    label: Schema.Attribute.String;
    latitude: Schema.Attribute.Decimal & Schema.Attribute.Required;
    longitude: Schema.Attribute.Decimal & Schema.Attribute.Required;
    title: Schema.Attribute.String;
    zoom: Schema.Attribute.Integer & Schema.Attribute.DefaultTo<16>;
  };
}

export interface SectionsMediaCarousel extends Struct.ComponentSchema {
  collectionName: 'components_sections_media_carousels';
  info: {
    description: 'Carousel of title/text/image slides';
    displayName: 'Media Carousel';
  };
  attributes: {
    anchorId: Schema.Attribute.String;
    slides: Schema.Attribute.Component<'shared.carousel-slide', true>;
    title: Schema.Attribute.String;
    variant: Schema.Attribute.Enumeration<['section-a', 'section-b', 'plain']> &
      Schema.Attribute.DefaultTo<'section-a'>;
  };
}

export interface SectionsRichText extends Struct.ComponentSchema {
  collectionName: 'components_sections_rich_texts';
  info: {
    description: 'Full-width rich text content section';
    displayName: 'Rich Text Section';
  };
  attributes: {
    anchorId: Schema.Attribute.String;
    body: Schema.Attribute.RichText & Schema.Attribute.Required;
    title: Schema.Attribute.String;
    variant: Schema.Attribute.Enumeration<['section-a', 'section-b', 'plain']> &
      Schema.Attribute.DefaultTo<'plain'>;
  };
}

export interface SectionsSingleContent extends Struct.ComponentSchema {
  collectionName: 'components_sections_single_contents';
  info: {
    description: 'Embed next-meeting or schedule single type';
    displayName: 'Single Content';
  };
  attributes: {
    anchorId: Schema.Attribute.String;
    source: Schema.Attribute.Enumeration<['next-meeting', 'schedule']> &
      Schema.Attribute.Required;
    title: Schema.Attribute.String;
    variant: Schema.Attribute.Enumeration<['section-a', 'section-b', 'plain']> &
      Schema.Attribute.DefaultTo<'section-a'>;
  };
}

export interface SectionsTextBlock extends Struct.ComponentSchema {
  collectionName: 'components_sections_text_blocks';
  info: {
    description: 'Simple title and body section';
    displayName: 'Text Block';
  };
  attributes: {
    anchorId: Schema.Attribute.String;
    body: Schema.Attribute.RichText & Schema.Attribute.Required;
    title: Schema.Attribute.String;
    variant: Schema.Attribute.Enumeration<['section-a', 'section-b', 'plain']> &
      Schema.Attribute.DefaultTo<'section-b'>;
  };
}

export interface SectionsVisitContact extends Struct.ComponentSchema {
  collectionName: 'components_sections_visit_contacts';
  info: {
    description: 'Visit info plus contact form settings';
    displayName: 'Visit Contact';
  };
  attributes: {
    addressHtml: Schema.Attribute.RichText;
    anchorId: Schema.Attribute.String & Schema.Attribute.DefaultTo<'kontakt'>;
    body: Schema.Attribute.RichText & Schema.Attribute.Required;
    contactEmail: Schema.Attribute.Email;
    showContactForm: Schema.Attribute.Boolean &
      Schema.Attribute.DefaultTo<true>;
    socialLinks: Schema.Attribute.Component<'shared.link', true>;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    variant: Schema.Attribute.Enumeration<['section-a', 'section-b', 'plain']> &
      Schema.Attribute.DefaultTo<'section-a'>;
  };
}

export interface SharedCarouselSlide extends Struct.ComponentSchema {
  collectionName: 'components_shared_carousel_slides';
  info: {
    description: 'Slide with title, text and image';
    displayName: 'Carousel Slide';
  };
  attributes: {
    image: Schema.Attribute.Media<'images'>;
    imageUrl: Schema.Attribute.String;
    text: Schema.Attribute.Text & Schema.Attribute.Required;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedIconItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_icon_items';
  info: {
    description: 'List item with icon name and text';
    displayName: 'Icon Item';
  };
  attributes: {
    icon: Schema.Attribute.String & Schema.Attribute.Required;
    text: Schema.Attribute.Text & Schema.Attribute.Required;
  };
}

export interface SharedInfoCard extends Struct.ComponentSchema {
  collectionName: 'components_shared_info_cards';
  info: {
    description: 'Title, text and optional icon';
    displayName: 'Info Card';
  };
  attributes: {
    icon: Schema.Attribute.String;
    text: Schema.Attribute.Text & Schema.Attribute.Required;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedLink extends Struct.ComponentSchema {
  collectionName: 'components_shared_links';
  info: {
    description: 'Internal or external link';
    displayName: 'Link';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    openInNewTab: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedSeo extends Struct.ComponentSchema {
  collectionName: 'components_shared_seos';
  info: {
    description: 'Page SEO metadata';
    displayName: 'SEO';
  };
  attributes: {
    keywords: Schema.Attribute.String;
    metaDescription: Schema.Attribute.Text &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 180;
      }>;
    metaTitle: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 70;
      }>;
    shareImage: Schema.Attribute.Media<'images'>;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'blocks.media': BlocksMedia;
      'blocks.quote': BlocksQuote;
      'blocks.rich-text': BlocksRichText;
      'sections.article-list': SectionsArticleList;
      'sections.board-grid': SectionsBoardGrid;
      'sections.brand-footer': SectionsBrandFooter;
      'sections.download-list': SectionsDownloadList;
      'sections.hero-media': SectionsHeroMedia;
      'sections.icon-list': SectionsIconList;
      'sections.info-grid': SectionsInfoGrid;
      'sections.map': SectionsMap;
      'sections.media-carousel': SectionsMediaCarousel;
      'sections.rich-text': SectionsRichText;
      'sections.single-content': SectionsSingleContent;
      'sections.text-block': SectionsTextBlock;
      'sections.visit-contact': SectionsVisitContact;
      'shared.carousel-slide': SharedCarouselSlide;
      'shared.icon-item': SharedIconItem;
      'shared.info-card': SharedInfoCard;
      'shared.link': SharedLink;
      'shared.seo': SharedSeo;
    }
  }
}
