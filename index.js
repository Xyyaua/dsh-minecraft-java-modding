/**
 * Host half of the Minecraft modding bundle.
 *
 * The bundle's visible behavior lives in client.js (the multi-select picker)
 * and in cordis.patch.yml (the dedicated Agent preset). This root plugin is
 * mounted so the bundle has a normal Plugin Manager row and its client module
 * is discovered; it has no host-side state or configuration.
 */
export const name = 'minecraft-modding'

export function apply() {}
