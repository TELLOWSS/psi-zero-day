// Stable coordinates in the 8 × 6 studio contact sheet.
export const kitIds=[
 'radio_boost','extinguisher','floodlight','cone_trap','safety_drone','grouting_gun','emp_generator',
 'steel_boots','magnet_beacon','safety_harness','quick_reflexes','data_chip',
 'satellite_broadcast','cryo_blizzard','tesla_dome','emf_barricade','hunter_swarm','hydraulic_ram','plasma_grid',
 'shift_split','shift_shield','shift_boots','shift_boost','shift_scanner','shift_capacitor',
 'kit_boost','kit_scanner','kit_capacitor','legend_split','legend_shield','legend_boots',
 'relay_split','relay_boost','relay_capacitor','relay_shield','relay_boots','relay_scanner',
 'evo_storm','evo_nova','evo_aegis','relay_storm','relay_nova','relay_aegis','relay_salvo','relay_stasis','relay_repulse'
] as const;
export type KitId=typeof kitIds[number];
export function kitStyle(id:string){
 const i=kitIds.findIndex(k=>k===id);
 return i<0?undefined:{backgroundImage:'url(/watch-remaster/field-kit-v1.webp)',backgroundSize:'800% 600%',backgroundRepeat:'no-repeat',backgroundPosition:(i%8)*100/7+'% '+Math.floor(i/8)*20+'%'};
}
