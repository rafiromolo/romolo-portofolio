import { createClient, type SanityClient } from "@sanity/client";
import imageUrlBuilder from "@sanity/image-url";
import type { PortableTextBlock } from "@portabletext/types";

const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || "production";

export const sanityClient: SanityClient | null = projectId
  ? createClient({
      projectId,
      dataset,
      apiVersion: "2024-01-01",
      useCdn: false,
    })
  : null;

// Builder khusus untuk convert referensi gambar jadi URL asli
const builder = sanityClient ? imageUrlBuilder(sanityClient) : null;

export function urlFor(source: any) {
  if (!builder) return "";
  return builder.image(source).width(800).auto("format").url();
}

/* SANITY STUDO: BLOGS */
export type SanityPost = {
  _id: string;
  title: string;
  slug: string;
  typeApp: string;
  typeCase: string;
  role: string;
  excerpt: string;
  publishedAt: string;
  tags: string[];
  coverImageUrl: string | null;
  body?: unknown[]; // Portable Text array, cuma diambil di halaman detail
};

const POST_LIST_FIELDS = `
  _id,
  title,
  "slug": slug.current,
  excerpt,
  publishedAt,
  tags,
  "coverImageUrl": coverImage.asset->url
`;

export async function getAllPosts(): Promise<SanityPost[]> {
  if (!sanityClient) return [];

  return sanityClient.fetch(
    `*[_type == "post" && defined(slug.current)] | order(publishedAt desc){
      ${POST_LIST_FIELDS}
    }`,
  );
}

export async function getPostBySlug(slug: string): Promise<SanityPost | null> {
  if (!sanityClient) return null;

  return sanityClient.fetch(
    `*[_type == "post" && slug.current == $slug][0]{
      ${POST_LIST_FIELDS},
      body
    }`,
    { slug },
  );
}

/* SANITY STUDIO: PROJECTS */
export type SanityImage = {
  _type: "image";
  asset: {
    _ref: string;
    _type: "reference";
  };
  crop?: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  hotspot?: {
    x: number;
    y: number;
    height: number;
    width: number;
  };
};

export type SanityProjectImage = SanityImage & {
  _key: string;
  alt: string;
  caption?: string;
};

export type SanityProject = {
  _id: string;
  title: string;
  slug: string;

  typeApp: string;
  typeCase: string;
  role: string;
  timeline: string;

  coverImage: SanityImage | null;
  excerpt?: string;

  body?: unknown[];
  images?: SanityProjectImage[];
  outcome?: unknown[];
  contribution?: unknown[];
  problem?: unknown[];

  publishedAt: string;

  tech?: string[];
  primaryStack?: string[];
  deployment?: string[];

  githubUrl?: string;
  liveUrl?: string;
};

const PROJECT_LIST_FIELDS = `
  _id,
  title,
  "slug": slug.current,

  typeApp,
  typeCase,
  role,
  timeline,

  coverImage {
    _type,
    asset,
    crop,
    hotspot
  },

  excerpt,

  body,
  images[] {
    _key,
    _type,
    alt,
    caption,
    asset,
    crop,
    hotspot
  },

  outcome,
  contribution,
  problem,

  publishedAt,

  tech,
  primaryStack,
  deployment,

  githubUrl,
  liveUrl
`;

export async function getAllProjects(): Promise<SanityProject[]> {
  if (!sanityClient) return [];

  return sanityClient.fetch(
    `*[_type == "project" && defined(slug.current)] | order(_createdAt desc) {
      ${PROJECT_LIST_FIELDS}
    }`,
  );
}

export async function getProjectBySlug(
  slug: string,
): Promise<SanityProject | null> {
  if (!sanityClient) return null;

  return sanityClient.fetch(
    `*[_type == "project" && slug.current == $slug][0] {
      ${PROJECT_LIST_FIELDS}
    }`,
    { slug },
  );
}

export async function getAllProjectTypeApps(): Promise<string[]> {
  if (!sanityClient) return [];

  const typeApps = await sanityClient.fetch<string[]>(`
    *[_type == "project" && defined(typeApp) && typeApp != ""].typeApp
  `);

  return [...new Set(typeApps)].sort();
}

/* SANITY STUDIO: CAREER */
export type SanityCareer = {
  _id: string;
  role: string;
  company: string;
  period: string;
  isCurrent: boolean;
  summary: PortableTextBlock[];
  details: PortableTextBlock[];
};

const CAREER_LIST_FIELDS = `
  _id,
  role,
  company,
  period,
  isCurrent,
  summary,
  details
`;

export async function getAllCareers(): Promise<SanityCareer[]> {
  if (!sanityClient) return [];

  return sanityClient.fetch(`
    *[_type == "career"] | order(period desc) {
      ${CAREER_LIST_FIELDS}
    }
  `);
}

/* A LITTLE MORE ABOUT US */
export type LittleMoreTopic = {
  _id: string;
  title: string;
  category: string;
  categorySlug: string;
  categoryDescription: string;
  order: number;
  isActive: boolean;
  categoryColor?: {
    background: string;
    foreground: string;
  };
};

export async function getLittleMoreTopics(): Promise<LittleMoreTopic[]> {
  if (!sanityClient) return [];

  return sanityClient.fetch(
    `*[_type == "littleMore" && isActive == true] | order(category asc, order asc){
      _id, title, category, categorySlug, categoryDescription, order, categoryColor {
        background, foreground
      }
    }`,
  );
}

/* Elza Birthday */

export type SanityBirthdayMemory = {
  _key: string;
  image: unknown;
  imageUrl: string | null;
  alt?: string;
  caption?: string;
  date?: string;
};

export type SanityBirthday = {
  _id: string;
  title: string;
  memories: SanityBirthdayMemory[];
};

const BIRTHDAY_FIELDS = `
  _id,
  title,
  memories[] {
    _key,
    image,
    alt,
    caption,
    date,
    "imageUrl": image.asset->url
  }
`;

export async function getElzaBirthday(): Promise<SanityBirthday | null> {
  if (!sanityClient) return null;

  return sanityClient.fetch(
    `*[_type == "elzaBirthday"][0] {
      ${BIRTHDAY_FIELDS}
    }`,
  );
}
