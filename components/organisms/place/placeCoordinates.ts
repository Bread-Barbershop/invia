export function hasPlaceCoordinates(lng: unknown, lat: unknown) {
  return (
    typeof lng === 'number' &&
    Number.isFinite(lng) &&
    Math.abs(lng) <= 180 &&
    typeof lat === 'number' &&
    Number.isFinite(lat) &&
    Math.abs(lat) <= 90 &&
    (lng !== 0 || lat !== 0)
  );
}
