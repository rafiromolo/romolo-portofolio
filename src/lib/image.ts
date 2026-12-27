import { createImageUrlBuilder } from "@sanity/image-url";
import { sanityClient } from "./sanity";

const builder = sanityClient ? createImageUrlBuilder(sanityClient) : null;

export function urlFor(
  source: Parameters<NonNullable<typeof builder>["image"]>[0],
) {
  if (!builder) return null;

  return builder.image(source);
}
