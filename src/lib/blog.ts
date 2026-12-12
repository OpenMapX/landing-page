import { Feed } from 'feed';
import { frontmatter } from '../content/hello-openmapx.md';
import { brand } from '../site';

export const post = {
  path: '/blog/hello-openmapx',
  title: String(frontmatter.title),
  description: String(frontmatter.description),
  id: `urn:uuid:${frontmatter.id}`,
  authors: frontmatter.authors as string[],
  publishedAt: new Date(frontmatter.publishedAt).toISOString(),
  modifiedAt: new Date(frontmatter.modifiedAt).toISOString(),
};

export function blogFeed(site: URL) {
  const url = (path: string) => new URL(path, site).href;
  const feed = new Feed({
    title: `${brand.name} Blog`,
    description: `News and updates from ${brand.name}.`,
    id: url('/blog'),
    link: url('/blog'),
    language: 'en',
    copyright: `Copyright © ${new Date().getUTCFullYear()} ${brand.name}. All rights reserved.`,
    favicon: url('/favicon.ico'),
    updated: new Date(post.modifiedAt),
    feedLinks: {
      atom: url('/blog/atom.xml'),
      json: url('/blog/feed.json'),
      rss: url('/blog/feed.xml'),
    },
  });
  feed.addItem({
    id: post.id,
    title: post.title,
    link: url(post.path),
    description: post.description,
    author: post.authors.map(name => ({ name })),
    date: new Date(post.modifiedAt),
    published: new Date(post.publishedAt),
  });
  return feed;
}
