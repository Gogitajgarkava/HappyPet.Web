/*
 * Approximate city centres, so nobody has to type coordinates. A built-in list
 * on purpose: nothing a user types is sent to an outside geocoding service.
 */
export const CITIES = [
  { key: 'tbilisi', latitude: 41.7151, longitude: 44.8271 },
  { key: 'batumi', latitude: 41.6168, longitude: 41.6367 },
  { key: 'kutaisi', latitude: 42.2679, longitude: 42.6946 },
  { key: 'rustavi', latitude: 41.5495, longitude: 44.993 },
  { key: 'gori', latitude: 41.9842, longitude: 44.1158 },
  { key: 'zugdidi', latitude: 42.5088, longitude: 41.8709 },
  { key: 'poti', latitude: 42.1462, longitude: 41.672 },
  { key: 'telavi', latitude: 41.9198, longitude: 45.4731 },
  { key: 'akhaltsikhe', latitude: 41.639, longitude: 42.9826 },
  { key: 'ozurgeti', latitude: 41.9244, longitude: 42.0066 },
] as const

export type CityKey = (typeof CITIES)[number]['key']

/** Radius that covers a city and its edges. */
export const CITY_RADIUS_KM = 15
