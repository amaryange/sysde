/**
 * Temporary geofencing fixture used until plantation polygons and the agent's
 * live position are available from the data layer.
 *
 * Two plantations are deliberately accessible so both a pending visit and a
 * validated visit can be exercised. Every other plantation simulates an agent
 * standing outside its perimeter.
 */
const SIMULATED_ACCESSIBLE_PLANTATION_IDS = new Set([
  'plantation-blonde',
  'plantation-dylan-dab',
]);

export function isAgentWithinPlantation(plantationId: string): boolean {
  return SIMULATED_ACCESSIBLE_PLANTATION_IDS.has(plantationId);
}
