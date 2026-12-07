// types.ts's LocationNodeParams.interiorExterior
export const INTERIOR_EXTERIOR = ["Интерьер", "Экстерьер"] as const;
export type InteriorExterior = (typeof INTERIOR_EXTERIOR)[number];

// EntityParams.tsx's LocationParams
export const LOCATION_WEATHERS = ["туман", "солнце", "дождь", "снег", "пасмурно"] as const;
export type LocationWeather = (typeof LOCATION_WEATHERS)[number];

export const LOCATION_TIMES_OF_DAY = ["рассвет", "утро", "день", "закат", "ночь"] as const;
export type LocationTimeOfDay = (typeof LOCATION_TIMES_OF_DAY)[number];
