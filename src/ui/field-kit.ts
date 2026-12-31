import type {KitEntry} from './WatchKit';
import {kitIds} from './watch-gear-index';
import type {PerkId,EvolutionPerkId} from '../domain/patrol-survivors';
import {PERK_CATALOG,EVOLUTION_RECIPES} from '../engine/patrol-survivors-engine';
import words from '../../content/localization/watch-gear-ko.json';

export const fieldKit:KitEntry[]=kitIds.filter((id):id is PerkId=>id in PERK_CATALOG).map(id=>{
 const {name,description,category,maxLevel}=PERK_CATALOG[id];
 const recipe=EVOLUTION_RECIPES[id as EvolutionPerkId];
 const upgrades=(Object.keys(EVOLUTION_RECIPES) as EvolutionPerkId[]).filter(key=>{
   const pair=EVOLUTION_RECIPES[key];return pair.weapon===id||pair.support===id;
 });
 return {id,name,detail:description,group:words[category],
   note:recipe?words.recipe+'　'+PERK_CATALOG[recipe.weapon].name+' Lv.5 + '+PERK_CATALOG[recipe.support].name+' Lv.1':words.max+'　'+maxLevel,
   related:recipe?[recipe.weapon,recipe.support]:upgrades};
});
