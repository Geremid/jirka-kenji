/**
 * Internal seed and public response contracts for the Kenji catalog.
 * Keep internal fields server-only. Do not return CatalogDish directly from an API.
 */

export type Availability = boolean | null;
export type SpiceLevel = "ninguno" | "suave" | "medio" | "intenso" | null;
export type BaseDiet = "vegano_base" | "vegetariano_base" | "no_vegetariano" | null;
export type PublicBaseDiet = "vegano_base" | "vegetariano_base" | null;
export type Course = "salado" | "entrada" | "postre";
export type Serving = "dos" | "individual" | null;
export type RawOrSearedProtein = "contains_raw" | "surface_seared" | "cooked_confirmed" | null;

export interface CatalogMedia {
  cover_image: string | null;
  cover_video: string | null;
  photos: string[];
}

export interface CatalogAttributes {
  proteins: string[];
  flavors: string[];
  spice_level: SpiceLevel;
  textures: string[];
  temperature: string | null;
  methods: string[];
  raw_or_seared_protein: RawOrSearedProtein;
  diet: BaseDiet;
  serving: Serving;
  pieces: number | null;
  shareable: boolean | null;
  course: Course;
  discovery_tags: string[];
  inferred_flavors: string[];
  inferred_textures: string[];
  pieces_approximate: boolean;
  has_wasabi: boolean | null;
  style: string;
}

export interface CatalogDish {
  id: string;
  category_id: string;
  name: string;
  price_pen: number;
  description: string;
  ingredients: string[];
  attributes: CatalogAttributes;
  availability: Availability;
  is_published: boolean;
  is_new: boolean | null;
  is_featured: boolean | null;
  media: CatalogMedia;
  /** Server-only review notes. Never expose this property. */
  internal_note: string | null;
}

export interface PublicDish {
  id: string;
  category_id: string;
  name: string;
  price_pen: number;
  description: string;
  ingredients: string[];
  profile: {
    flavors: string[];
    spice_level: Exclude<SpiceLevel, null> | null;
    textures: string[];
    base_diet: PublicBaseDiet;
    course: Course;
  };
  portion: {
    serving: Serving;
    pieces: number | null;
    approximate: boolean;
  };
  availability: boolean;
  badges: {
    featured: boolean;
    new: boolean;
  };
  media: CatalogMedia;
}

export interface RecommendedDish extends PublicDish {
  reason: string;
}

/**
 * Fail closed: unpublished dishes and dishes with unknown availability are not
 * part of a public response. Published sold-out dishes may appear with a badge.
 */
export function toPublicDish(dish: CatalogDish): PublicDish | null {
  if (!dish.is_published || dish.availability === null) return null;

  const baseDiet: PublicBaseDiet =
    dish.attributes.diet === "vegano_base" || dish.attributes.diet === "vegetariano_base"
      ? dish.attributes.diet
      : null;

  return {
    id: dish.id,
    category_id: dish.category_id,
    name: dish.name,
    price_pen: dish.price_pen,
    description: dish.description,
    ingredients: [...dish.ingredients],
    profile: {
      flavors: [...dish.attributes.flavors],
      spice_level: dish.attributes.spice_level,
      textures: [...dish.attributes.textures],
      base_diet: baseDiet,
      course: dish.attributes.course,
    },
    portion: {
      serving: dish.attributes.serving,
      pieces: dish.attributes.pieces,
      approximate: dish.attributes.pieces_approximate,
    },
    availability: dish.availability,
    badges: {
      featured: dish.is_featured === true,
      new: dish.is_new === true,
    },
    media: {
      cover_image: dish.media.cover_image,
      cover_video: dish.media.cover_video,
      photos: [...dish.media.photos],
    },
  };
}

/** Recommendations require an explicitly available, published dish. */
export function toRecommendedDish(
  dish: CatalogDish,
  reason: string,
): RecommendedDish | null {
  if (!dish.is_published || dish.availability !== true) return null;
  const publicDish = toPublicDish(dish);
  if (!publicDish) return null;

  return { ...publicDish, reason };
}
