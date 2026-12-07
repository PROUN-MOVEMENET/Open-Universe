// EntityParams.tsx's CharacterParams — plain SelectField dropdowns
export const CHARACTER_EMOTIONS = [
    "спокойствие",
    "грусть",
    "радость",
    "тревога",
    "задумчивость",
] as const;
export type CharacterEmotion = (typeof CHARACTER_EMOTIONS)[number];

export const CHARACTER_STYLISTS = [
    "Без стилиста",
    "Tigran Avetisyan",
    "Anna K",
    "Народный",
] as const;
export type CharacterStylist = (typeof CHARACTER_STYLISTS)[number];

// CharacterStyling.tsx's DropdownWithPreviews option value sets (labels there
// double as the SVG-preview lookup key — this is just the value domain).
export const HAIRCUT_VALUES = ["Короткая", "Каре", "Длинная", "Косы", "С дредами"] as const;
export type Haircut = (typeof HAIRCUT_VALUES)[number];

export const TATTOO_VALUES = ["Нет", "Геометрия", "Рукав", "Минимализм"] as const;
export type Tattoo = (typeof TATTOO_VALUES)[number];

export const ACCESSORY_VALUES = ["Нет", "Очки", "Серьги", "Шарф"] as const;
export type Accessory = (typeof ACCESSORY_VALUES)[number];

// A character's worn clothing item — distinct from ClothingNodeParams (the
// `clothing` node type's own season/wear fields) and from ClothingSeason
// in clothing.ts, hence the more specific name.
export const CHARACTER_CLOTHING_ITEMS = ["Пальто", "Куртка", "Костюм", "Свитер"] as const;
export type CharacterClothingItem = (typeof CHARACTER_CLOTHING_ITEMS)[number];
