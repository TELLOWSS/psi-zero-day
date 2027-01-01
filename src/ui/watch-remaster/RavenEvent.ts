// End open play by removing raven-event.bin and redeploying. Its absence
// removes both entry buttons and restores the invitation-only deep link.
// Only the asset URL is imported. The bytes load on entry to Raven's room.
const packs=import.meta.glob<string>('./raven-*.bin',{eager:true,query:'?url',import:'default'});
export const eventPack=packs['./raven-event.bin'];
