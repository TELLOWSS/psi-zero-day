import {equipmentLight,weaponFlight} from './survivors-weapon-light';
import {resolveCharacterBrandingUri} from '../app/character-branding';
import {WatchRemaster} from './watch-remaster/WatchRemaster';
import remasterCopy from '../../content/localization/watch-remaster-ko.json';
import {recordEncounterIntel,openEncounterIntel,encounterIntelTitle} from '../app/signal-encounter-intel';
import {SurvivorsUltimateBrief,SurvivorsUltimateCoach,SurvivorsUltimateControl} from './SurvivorsUltimateControl';
import {readUltimateLesson,readUltimateLessonSeen,rememberUltimateLessonShown,rememberUltimateUse,shouldOfferUltimateLesson,ultimateReadiness} from './survivors-ultimate-learning';
import ultimateText from '../../content/localization/survivors-ultimate-ko.json';
import './survivors-ultimate-learning.css';
import type {Hazard} from '../domain/patrol-survivors';
import {safetyWalkway} from '../domain/survivors-safety-walkway';
import workerRouteText from '../../content/localization/survivors-worker-route-ko.json';
import {SurvivorsPinballUnlockPreview} from './SurvivorsPinballCustomization';
import {PINBALL_TABLE_IDS,pinballTableProgress} from '../domain/survivors-pinball-tables';
import {drawEquipmentAura} from './survivors-equipment-aura';
import {SurvivorsOperationBrief} from './SurvivorsOperationBrief';
import {SurvivorsWorksiteBrief} from './SurvivorsWorksiteBrief';
import {readRequestedSitePatrolStage,clearRequestedSitePatrolStage} from '../app/site-patrol-access';
import {SurvivorsOperationStoryResult} from './SurvivorsOperationStory';
import {operationHandoff} from '../domain/survivors-operation-handoff';
import {saveOperationHandoff} from './survivors-operation-handoff-store';
import {readOperationHandoffs} from '../app/operation-handoff-store';
import {SurvivorsBonusStage} from './SurvivorsBonusStage';
import bonusText from '../../content/localization/survivors-bonus-ko.json';
import {SurvivorsTerrainCleanup} from './SurvivorsTerrainCleanup';
import {WorkfaceThreatArt,workfaceThreatAppearance,workfaceThreatCopy} from './survivors-workface-threats';
import workfaceCopy from '../../content/localization/survivors-workface-threats-ko.json';
import {SurvivorsDisplaySettings} from './SurvivorsDisplaySettings';
import {readDisplaySettings,saveDisplaySettings,displayViewZoom,decayDisplayEffect,type DisplaySettings} from './survivors-display-settings';
import {STAGE_THREAT_ART,THREAT_ART_GRID} from './survivors-threat-appearance';
import {SurvivorsPerformanceBudget,survivorsViewportZoom} from './survivors-performance';
import threatText from '../../content/localization/survivors-stage-threats-ko.json';
import { CombatDirection, playerDamageOpacity } from './survivors-combat-direction';
import {selectCombatNotice} from './survivors-notice-priority';
import {selectFloatingFeedback,fitFeedbackToView,placeFeedbackVertically,type FeedbackRect} from './survivors-floating-feedback';
import {selectImpactAccents} from './survivors-impact-direction';
import {PleasureFeedback} from './survivors-pleasure-feedback';
import {MaterialResolutionLayer} from './survivors-material-resolution';
import {FEEL_SETTINGS_KEY,readFeelSettings} from './survivors-feel-settings';
import {SurvivorsFeelSettings} from './SurvivorsFeelSettings';
import {drawTerrain} from './survivors-terrain-renderer';
import terrainText from '../../content/localization/survivors-terrain-ko.json';
import {SurvivorsTerrainRecord} from './SurvivorsTerrainRecord';
import {getGraphicsMode,GRAPHICS_PROFILES} from './survivors-graphics-settings';
import {survivorsVisualBudget} from './survivors-visual-budget';
import graphicsText from '../../content/localization/survivors-graphics-ko.json';
import safeSupplyText from '../../content/localization/survivors-safe-supply-ko.json';
import materialFeelText from '../../content/localization/survivors-material-feel-ko.json';
import {EquipmentCheckDirection} from './survivors-equipment-check';
import pleasureText from '../../content/localization/survivors-pleasure-ko.json';
import {warningLabelLayout} from './survivors-warning-layout';
import {drawSafetyDrones} from './survivors-drone-render';
import {BossEncounterDirection} from './survivors-boss-direction';
import {INDUSTRIAL_MATERIAL_BOSS_ART,industrialHazardPlacement,type MaterialBossImages} from './survivors-industrial-art';
import { Pause, Play, Package, Shield, ShieldAlert, Trophy, ArrowUp, SkipForward, Coins, X, RadioTower, ChevronRight, MapPinned, SlidersHorizontal, ChevronDown, Music2, LogOut } from 'lucide-react';
import {SurvivorsResultSummary} from './SurvivorsResultSummary';
import { SurvivorsExtractionStatus } from './SurvivorsExtractionStatus';
import focusText from '../../content/localization/survivors-focus-ko.json';
import {CINEMATIC_VFX_ATLAS,cinematicLook,drawPremiumProtocol} from './survivors-cinematic-vfx';
import {SurvivorsPremiumArt, PREMIUM_ATLAS} from './SurvivorsPremiumArt';
import {drawPremiumGear,PREMIUM_MOUNTED_ART} from './survivors-premium-render';
import {drawEquipmentMantle} from './survivors-equipment-identity';
import {ACTOR_RIGS} from './survivors-animation-rig';
import {drawCarriedEquipment} from './survivors-carried-equipment';
import {EquipmentGroundContact} from './survivors-equipment-ground-contact';
import {prepareShockAnimation,prepareBarrierAnimation,prepareDispatchAnimation,preparePremiumPresence,type PremiumPresenceImages} from './survivors-equipment-animation';
import {drawPremiumPresence} from './survivors-premium-presence';
import {applyActorTorsoTransform} from './survivors-rig-renderer';
import {cinematicFlightSelection} from './survivors-vfx-composition';
import {prepareMaterialFragments} from './survivors-material-fragments';
import {METAL_IMPACT_ART} from './survivors-authored-metal-impact';
import {INSPECTION_DRONE_LAUNCH_ART,HUNTER_DRONE_LAUNCH_ART} from './survivors-authored-drone-launch';
import {VOICE_LENS_RELEASE_ART} from './survivors-authored-radio-launch';
import {RadioEmissionProjection,radioToolOffset} from './survivors-tool-emission';
import {groundFacingAngle} from './survivors-ground-projection';
import type {ProjectileFeedback} from '../domain/survivors-projectile-feedback';
import {DEBRIS_IMPACT_ART} from './survivors-authored-debris-impact';
import {VAPOR_IMPACT_ART} from './survivors-authored-vapor-impact';
import {DispatchTrail} from './survivors-dispatch-trail';
import {RecoveryFlow,RECOVERY_CELL_FLOW_ART} from './survivors-recovery-flow';
import {recordPatrolClear,validGrowthRecords,type PatrolClearRecord} from '../domain/survivors-growth';
import {SurvivorsGrowthRecord} from './SurvivorsGrowthRecord';
import {SurvivorsHandoffResult} from './SurvivorsHandoffResult';
import growthText from '../../content/localization/survivors-campaign50-ko.json';
import {SurvivorsEquipmentStore} from './SurvivorsEquipmentStore';
import {SurvivorsContainerShop} from './SurvivorsContainerShop';
import {usePreparedSurvivorsActor} from './use-prepared-survivors-actor';
import {isDirectionalActor,drawDirectionalLight,drawDirectionalOutline,drawDirectionalCastShadow} from './survivors-directional-art';
import {actorLocalLight} from './survivors-local-light';
import {ultimateSourceObscured} from './survivors-ultimate-release';
import {drawWearableLayer,loadWearableImages,type WearableImages} from './survivors-wearable-art';
import {STORE_ITEMS, recommendedStoreItem, sanitizeInventory, buyStoreItem, equipStoreItem,repairStoreItem,repairAllStoreItems,storeRepairCost,storeRepairTotal,buyAndEquipLoadout,wearStoreItems,itemDurability,STORE_CLEAR_WEAR, type StoreInventory} from '../domain/survivors-store';
import {applyPremiumLoadout} from '../engine/survivors-premium-gear';
import {completedPatrolStages,stageClearReward,type StageClearReward} from '../domain/survivors-recreation';
import recreationText from '../../content/localization/survivors-recreation-ko.json';
import {persistStoreWallet,readClearRewardClaims,readDifficultyClearRecords,type StoreWallet} from '../app/survivors-store-wallet';
import {awardDifficultyClear,type DifficultyClearRecords} from '../domain/survivors-difficulty-records';
import {settlePatrolCredits} from '../domain/survivors-credit-settlement';
import storeText from '../../content/localization/survivors-store-ko.json';
import resultText from '../../content/localization/survivors-result-ko.json';
import preflightText from '../../content/localization/survivors-preflight-ko.json';
import voiceVersionText from '../../content/localization/survivors-voice-version-ko.json';
import {PLAYER_VOICE_VERSION_KEY,sanitizePlayerVoiceVersion,type PlayerVoiceVersion} from '../app/survivors-player-voice';
import challengeText from '../../content/localization/survivors-challenge-ko.json';
import {PATROL_DIFFICULTIES, type PatrolDifficulty} from '../domain/survivors-challenge';
import tacticsText from '../../content/localization/survivors-field-tactics-ko.json';
import operationText from '../../content/localization/survivors-operation-ko.json';
import bossText from '../../content/localization/survivors-boss-ko.json';
import { bossPattern, bossCoreStatus } from '../engine/survivors-boss-pattern';
import {bossCombatReadout,bossCombatHint} from './survivors-boss-readout';
import {drawGangformPattern} from './survivors-gangform-render';
import { operationPlan, operationProgress, operationTiming } from '../engine/survivors-operation';
import {waveDirector,type SurvivorsWave} from '../engine/survivors-difficulty';
import {masteryStageFocus} from '../engine/survivors-mastery-focus';
import {signatureEventIdentity,signatureEventPlan,type SignatureEventId} from '../engine/survivors-signature-events';
import {signatureCounterplayProfile} from '../engine/survivors-signature-counterplay';
import { stageActorLight } from './survivors-stage-light';
import { drawSceneLighting, drawEquipmentCastShadow } from './survivors-scene-lighting';
import {drawGradedWorkfaceFloor,drawWorkfaceDepth,drawEssentialFootShadow} from './survivors-workface-depth';
import {foregroundFixtureSpec,foregroundFixtureOpacity,foregroundFixtureMotion} from './survivors-foreground-props';
import {approvedForegroundMattes,matteVisibleAlpha} from './survivors-stage-mattes';
import {sourceMatchedMatte,type ForegroundTextureEntry} from './survivors-matte-texture';
import { SurvivorsAccountabilityEvent } from './SurvivorsAccountabilityEvent';
import accountabilityText from '../../content/localization/survivors-accountability-ko.json';
import { ACCOUNTABILITY_CASES, ACCOUNTABILITY_SAVE_KEY, readAccountability, writeAccountability, accountabilityResult, accountabilityMemory } from '../app/survivors-accountability';
import { decideAccountability } from '../domain/survivors-accountability';
import { ProjectileFeedbackLayer } from './survivors-projectile-feedback';
import { drawProjectileVfx } from './survivors-projectile-vfx';
import { survivorsCamera } from './survivors-camera';
import { drawStageSpatialContext } from './survivors-spatial-context';
import { selectPatrolScore, type PatrolScoreState } from '../domain/survivors-score';
import { drawProp, drawEquipment, registerPropAtlas, registerEvolutionAtlas, registerTacticalEquipmentAtlas, equipmentAppearance, stageGroundUri, PICKUP_ART, EQUIPMENT_ART, EVOLUTION_ART, TACTICAL_EQUIPMENT_ART } from './survivors-equipment-art';
import { drawStageWorkface } from './survivors-stage-art';
import { SurvivorsEquipmentIcon } from './SurvivorsEquipmentIcon';
import { SurvivorsUpgradeStats } from './SurvivorsUpgradeStats';
import { SurvivorsEvolutionPreview } from './SurvivorsEvolutionPreview';
import { debrisElevation, suspendedLoadPose } from './survivors-animation-rig';
import { SpriteMotionTracker, registerSpriteBounds, drawGroundedSprite } from './survivors-sprite-motion';
import {projectileAttackMotion} from './survivors-attack-motion';
import { WORKFACE_HAZARD_ART, registerWorkfaceHazards, INDUSTRIAL_HAZARD_ART, INDUSTRIAL_CONTACT_ART, INDUSTRIAL_CRANE_ART, INDUSTRIAL_CRANE_BOSS_ART, INDUSTRIAL_CART_BOSS_ART, drawIndustrialHazard, industrialHazardArtwork, drawIndustrialCrane, craneArtPose, craneAttackElevation } from './survivors-industrial-art';
import { cacheStageFloor } from './survivors-stage-art';
import { GameManual, gameManualText } from './GameManual';
import combatText from '../../content/localization/survivors-combat-ko.json';
import extractionText from '../../content/localization/survivors-extraction-ko.json';
import kitText from '../../content/localization/watch-gear-ko.json';
import itemText from '../../content/localization/survivors-items-ko.json';
import { TACTICAL_ITEMS } from '../engine/survivors-items';
import { SurvivorsSupplyGuide } from './SurvivorsSupplyGuide';
import { DIRECTOR_SHOUT_VOICE, SURVIVORS_SCORE_CANDIDATES } from '../app/survivors-audio-manifest';
import { STAGE_IDS, LAST_PATROL_STAGE_KEY, nextPreparedPatrolStage, resumePatrolStage, stagesFromSave, parseSave, safeNumber, validStars, validUpgrades } from '../app/survivors-save';
import { SurvivorsSessionAudio } from './survivors-session-audio';
import { PlayerVoiceDirection } from './survivors-player-voice-direction';
import {setAudioMuted} from '../app/audio-preference';
import { restoreWatchSound, SurvivorsAudioMixer } from './SurvivorsAudioMixer';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type {
  CharacterId,
  Perk,
  PerkId,
  PermanentUpgrades,
  PatrolStageId,
  SurvivorsGameState,
} from '../domain/patrol-survivors';
import {
  CHARACTER_PROFILES,
  DEFAULT_PERMANENT_UPGRADES,
  EVOLUTION_RECIPES,
  PATROL_STAGES,
  PERK_CATALOG,
  SurvivorsEngine,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  createInitialSurvivorsState,
} from '../engine/patrol-survivors-engine';
import './patrol-survivors.css';
import './survivors-event-visibility.css';
import './tactical-ui.css';
import './survivors-boss-mobile.css';
import './psi-experience-ui.css';
import './combat-hud-clarity.css';
import './reignition-modes.css';
import './combat-action-feel.css';
import {watchBossTacticalCue} from './combat-ux-cues';
import westGateText from '../../content/localization/watch-west-gate-ko.json';
import { NIGHT_GATE } from './signal-watch-art';
import { RelayBrief, RelayTracker, RelayRecord, RelayMap } from './SurvivorsRelay';
import { RELAY_RADIUS, relayDestination } from '../engine/survivors-relay';
import { drawNightLighting, drawRelayStations, drawRelayOverlay } from './survivors-relay-render';
import relayText from '../../content/localization/survivors-relay-ko.json';
import './survivors-night.css';
import './watch-landscape-clearance.css';

interface PatrolSurvivorsGameProps {
  onExit: () => void;
  audioMuted?: boolean;
}

interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  isCrit?: boolean;
  priority?: boolean;
}

export interface ShockwaveRing {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  lineWidth: number;
  life: number;
  maxLife: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface ApprovedStamp {
  id: number;
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

export interface HelmetSnap {
  id: number;
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

const STORAGE_KEY_UPGRADES = 'psi.survivors.rd_upgrades';
const STORAGE_KEY_CREDITS = 'psi.survivors.credits';
const STORAGE_KEY_UNLOCKED_STAGES = 'psi.survivors.unlocked_stages';
const STORAGE_KEY_STAGE_STARS = 'psi.survivors.stage_stars';

export const CANONICAL_CHAR_IDS: CharacterId[] = [
  'player',
  'kang_taesik',
  'yoon_sungho',
  'lee_jaehoon',
  'lim_junho',
  'safety_monitor',
];

export const STORAGE_KEY_FG_POINTS = 'psi.fieldguide.points';

export function PatrolSurvivorsGame({ onExit, audioMuted = false }: PatrolSurvivorsGameProps) {
  const [feelSettings,setFeelSettings]=useState(()=>{try{return readFeelSettings(localStorage.getItem(FEEL_SETTINGS_KEY));}catch{return readFeelSettings(null);}});
  const feelSettingsRef=useRef(feelSettings);
  const materialResolutionRef=useRef(new MaterialResolutionLayer());
  useEffect(()=>{feelSettingsRef.current=feelSettings;try{localStorage.setItem(FEEL_SETTINGS_KEY,JSON.stringify(feelSettings));}catch{/* Settings remain active for this session. */}},[feelSettings]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const westRef=useRef<HTMLCanvasElement>(null);
  const gateModule=useRef<typeof import('./west-gate/scene')|undefined>(undefined);
  const [gateStatus,setGateStatus]=useState<'loading'|'ready'|'basic'>('loading');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SurvivorsEngine | null>(null);
  const requestRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(performance.now());
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const floatingIdRef = useRef(1);
  const particlesRef = useRef<Particle[]>([]);
  const approvedStampsRef = useRef<ApprovedStamp[]>([]);
  const helmetSnapsRef = useRef<HelmetSnap[]>([]);
  const shockwavesRef = useRef<ShockwaveRing[]>([]);

  // Keyboard input state
  const keysRef = useRef<{ [key: string]: boolean }>({});

  // Screen shake & Damage Flash
  const screenShakeRef = useRef<number>(0);
  const projectileFeedbackRef = useRef(new ProjectileFeedbackLayer());
  const radioProjectionRef=useRef(new RadioEmissionProjection());
  const impactFeedbackRef = useRef<Array<{x:number;y:number;life:number;duration:number;boss:boolean;critical:boolean;worker:boolean}>>([]);
  const pleasureRef=useRef(new PleasureFeedback());
  const equipmentCheckRef=useRef(new EquipmentCheckDirection());
  const [repairedIds,setRepairedIds]=useState<string[]>([]);
  const damageFlashRef = useRef<number>(0);

  // Authentic Construction Safety Assets Cache (including 2.5D Quarter-view standing maps)
  const spritesRef = useRef<{
    playerYoon?: HTMLImageElement;
    playerPark?: HTMLImageElement;
    playerJung?: HTMLImageElement;
    characters: Record<string, HTMLImageElement>;
    characterMaps: Record<string, HTMLImageElement>;
    mobWorker?: HTMLImageElement;
    groundV2?: HTMLImageElement;
    terrain?: HTMLImageElement;
    riskAtlasV2?: HTMLImageElement;
    itemsAtlas?: HTMLImageElement;
    equipmentAtlas?: HTMLImageElement;
    premiumAtlas?: HTMLImageElement;
    premiumMountedAtlas?: HTMLImageElement;
    cinematicAtlas?: HTMLImageElement;
    groundContactAtlas?: HTMLImageElement;
    shockContactAtlas?: HTMLCanvasElement;
    barrierContactAtlas?: HTMLCanvasElement;
    dispatchTrailAtlas?: HTMLCanvasElement;
    premiumPresence?: PremiumPresenceImages;
    industrialHazards?: HTMLImageElement;
    stageThreats?: HTMLImageElement;
    carrierBoss?: HTMLImageElement;
    industrialContacts?: HTMLImageElement;
    metalImpact?: HTMLImageElement;
    debrisImpact?: HTMLImageElement;
    vaporImpact?: HTMLImageElement;
    droneLaunch?: HTMLImageElement;
    hunterLaunch?: HTMLImageElement;
    radioLaunch?: HTMLImageElement;
    recoveryFlow?: HTMLImageElement;
    industrialCrane?: HTMLImageElement;
    craneBoss?: HTMLImageElement;
    materialBosses?:MaterialBossImages;
    wearables?: WearableImages;
    flammableDrum?: HTMLImageElement;
    distributionCabinet?: HTMLImageElement;
    stageFloors: Record<string,HTMLImageElement>;
    workerV2?: HTMLImageElement;
    groundAtlasV2?: HTMLImageElement;
    excavationGround?: HTMLImageElement;
    directorShoutArt?: HTMLImageElement;
    slingChoker?: HTMLImageElement;
    rebarBundle?: HTMLImageElement;
    fanDuct?: HTMLImageElement;
  }>({
    characters: {},
    characterMaps: {},
    stageFloors: {},
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Cache the cut-in during selection so emergency activation never waits for art.
    const directorShoutArt = new Image();
    directorShoutArt.src = '/assets/survivors/director-yoon-shout-v3.webp';
    spritesRef.current.directorShoutArt = directorShoutArt;

    // Load canonical character portraits
    CANONICAL_CHAR_IDS.forEach(cId => {
      const prof = CHARACTER_PROFILES[cId];
      if (prof?.portraitUri) {
        const img = new Image();
        img.src = resolveCharacterBrandingUri(prof.portraitUri);
        img.onload = () => {
          spritesRef.current.characters[cId] = img;
        };
      }
    });


    const pImg = new Image();
    pImg.src = '/assets/survivors/sprite_player_yoon.webp';
    pImg.onload = () => { spritesRef.current.playerYoon = pImg; };

    const parkImg = new Image();
    parkImg.src = resolveCharacterBrandingUri('/assets/episode01/characters/kang-taesik-portrait.webp');
    parkImg.onload = () => { spritesRef.current.playerPark = parkImg; };

    const jungImg = new Image();
    jungImg.src = resolveCharacterBrandingUri('/assets/episode01/characters/player-portrait.webp');
    jungImg.onload = () => { spritesRef.current.playerJung = jungImg; };

    const mImg = new Image();
    mImg.src = '/assets/survivors/sprite_mob_worker.webp';
    mImg.onload = () => { spritesRef.current.mobWorker = mImg; };

    const drum = new Image();
    drum.onload = () => { registerPropAtlas(drum,1,1);spritesRef.current.flammableDrum=drum; };
    drum.src='/assets/survivors/flammable-drum-v1.webp';
    const cabinet = new Image();
    cabinet.onload = () => { registerPropAtlas(cabinet,1,1);spritesRef.current.distributionCabinet=cabinet; };
    cabinet.src='/assets/survivors/distribution-cabinet-v1.webp';

    const ground = new Image();
    const terrainImage=new Image();terrainImage.src='/assets/survivors/terrain-workface-v1.png';terrainImage.onload=()=>{spritesRef.current.terrain=terrainImage;};
    ground.onload = () => { spritesRef.current.groundV2 = ground; };
    ground.src = stageGroundUri('stage_01');
    const workerV2 = new Image();
    workerV2.src = '/assets/survivors/worker-korean-v2.webp';
    workerV2.onload = () => { registerSpriteBounds(workerV2); spritesRef.current.workerV2 = workerV2; };
    const excavationGround = new Image();
    excavationGround.src = '/assets/survivors/excavation-ground-v3.webp';
    excavationGround.onload = () => { spritesRef.current.excavationGround = excavationGround; };
    const groundAtlasV2 = new Image();
    groundAtlasV2.src = '/assets/survivors/process-ground-atlas-v2.webp';
    groundAtlasV2.onload = () => { spritesRef.current.groundAtlasV2 = groundAtlasV2; };
    const atlas = new Image();
    atlas.onload = () => { spritesRef.current.riskAtlasV2 = atlas; };
    const items = new Image();
    items.onload = () => { registerPropAtlas(items,4,2); spritesRef.current.itemsAtlas = items; };
    items.src = PICKUP_ART;
    const equipment = new Image();
    const evolution = new Image();
    const tactical = new Image();
    tactical.onload = () => { if(equipment.naturalWidth) registerTacticalEquipmentAtlas(equipment,tactical); };
    evolution.onload = () => { if(equipment.naturalWidth) registerEvolutionAtlas(equipment,evolution); };
    equipment.onload = () => { registerPropAtlas(equipment,3,5); if(evolution.naturalWidth) registerEvolutionAtlas(equipment,evolution); if(tactical.naturalWidth) registerTacticalEquipmentAtlas(equipment,tactical); spritesRef.current.equipmentAtlas = equipment; };
    evolution.src = EVOLUTION_ART;
    tactical.src = TACTICAL_EQUIPMENT_ART;
    equipment.src = EQUIPMENT_ART;
    const premium = new Image();
    premium.onload = () => {spritesRef.current.premiumAtlas=premium;};
    premium.src = PREMIUM_ATLAS;
    const mountedPremium = new Image();
    mountedPremium.onload = () => { registerPropAtlas(mountedPremium,4,4); spritesRef.current.premiumMountedAtlas=mountedPremium; };
    mountedPremium.src=PREMIUM_MOUNTED_ART;
    const cinematic = new Image();
    cinematic.onload=()=>{spritesRef.current.cinematicAtlas=cinematic;};
    const groundContact = new Image();
    groundContact.onload=()=>{spritesRef.current.groundContactAtlas=groundContact;};
    groundContact.src='/assets/survivors/equipment-ground-contact-v1.png';
    const shockContact = new Image();
    shockContact.onload=()=>{spritesRef.current.shockContactAtlas=prepareShockAnimation(shockContact);};
    shockContact.src='/assets/survivors/shock-mantle-discharge-v1.png';
    const barrierContact = new Image();
    barrierContact.onload=()=>{spritesRef.current.barrierContactAtlas=prepareBarrierAnimation(barrierContact);};
    barrierContact.src='/assets/survivors/barrier-forge-deploy-v1.png';
    const dispatchTrail = new Image();
    dispatchTrail.onload=()=>{spritesRef.current.dispatchTrailAtlas=prepareDispatchAnimation(dispatchTrail);};
    dispatchTrail.src='/assets/survivors/dispatch-drive-wake-v1.png';
    const premiumPresence = new Image();
    premiumPresence.onload=()=>{spritesRef.current.premiumPresence=preparePremiumPresence(premiumPresence);};
    premiumPresence.src='/assets/survivors/premium-presence-v1.png';
    const stageThreats=new Image();
    stageThreats.onload=()=>{registerPropAtlas(stageThreats,THREAT_ART_GRID.columns,THREAT_ART_GRID.rows);spritesRef.current.stageThreats=stageThreats;};
    stageThreats.src=STAGE_THREAT_ART;
    const industrialHazards = new Image();

    industrialHazards.onload = () => { registerPropAtlas(industrialHazards,3,2); spritesRef.current.industrialHazards = industrialHazards; };
    const workfaceHazards=new Image();
    workfaceHazards.onload=()=>registerWorkfaceHazards(industrialHazards,workfaceHazards);
    workfaceHazards.src=WORKFACE_HAZARD_ART;
    industrialHazards.src = INDUSTRIAL_HAZARD_ART;
    const carrierBoss=new Image();carrierBoss.src=INDUSTRIAL_CART_BOSS_ART;
    carrierBoss.onload=()=>{registerPropAtlas(carrierBoss,1,1);spritesRef.current.carrierBoss=carrierBoss;};
    const industrialContacts = new Image(); industrialContacts.src = INDUSTRIAL_CONTACT_ART;
    industrialContacts.onload = () => { registerPropAtlas(industrialContacts,3,2);prepareMaterialFragments(industrialContacts); spritesRef.current.industrialContacts = industrialContacts; };
    const metalImpact=new Image();metalImpact.onload=()=>{spritesRef.current.metalImpact=metalImpact;};metalImpact.src=METAL_IMPACT_ART;
    const debrisImpact=new Image();debrisImpact.onload=()=>{spritesRef.current.debrisImpact=debrisImpact;};debrisImpact.src=DEBRIS_IMPACT_ART;
    const vaporImpact=new Image();vaporImpact.onload=()=>{spritesRef.current.vaporImpact=vaporImpact;};vaporImpact.src=VAPOR_IMPACT_ART;
    const droneLaunch=new Image();droneLaunch.onload=()=>{spritesRef.current.droneLaunch=droneLaunch;};droneLaunch.src=INSPECTION_DRONE_LAUNCH_ART;
    const hunterLaunch=new Image();hunterLaunch.onload=()=>{spritesRef.current.hunterLaunch=hunterLaunch;};hunterLaunch.src=HUNTER_DRONE_LAUNCH_ART;
    const radioLaunch=new Image();radioLaunch.onload=()=>{spritesRef.current.radioLaunch=radioLaunch;};radioLaunch.src=VOICE_LENS_RELEASE_ART;
    const recoveryFlow=new Image();recoveryFlow.onload=()=>{spritesRef.current.recoveryFlow=recoveryFlow;};recoveryFlow.src=RECOVERY_CELL_FLOW_ART;
    const industrialCrane = new Image(); industrialCrane.src = INDUSTRIAL_CRANE_ART;
    industrialCrane.onload = () => { registerPropAtlas(industrialCrane,1,1); spritesRef.current.industrialCrane = industrialCrane; };
    const craneBoss=new Image();craneBoss.src=INDUSTRIAL_CRANE_BOSS_ART;
    craneBoss.onload=()=>{registerPropAtlas(craneBoss,1,1);spritesRef.current.craneBoss=craneBoss;};
    for(const [type,url] of Object.entries(INDUSTRIAL_MATERIAL_BOSS_ART)){
      const image=new Image();image.src=url;
      image.onload=()=>{registerPropAtlas(image,1,1);(spritesRef.current.materialBosses??={})[type as keyof MaterialBossImages]=image;};
    }
    cinematic.src=CINEMATIC_VFX_ATLAS;
    atlas.src = '/assets/survivors/risk-atlas-v2.webp';

    const sImg = new Image();
    sImg.src = '/assets/episode01/scene-elements/suspended-load-round-sling-choker.webp';
    sImg.onload = () => { spritesRef.current.slingChoker = sImg; };

    const rImg = new Image();
    rImg.src = '/assets/episode01/scene-elements/rebar-lifting-bundle.webp';
    rImg.onload = () => { spritesRef.current.rebarBundle = rImg; };

    const fImg = new Image();
    fImg.src = '/assets/episode01/scene-elements/ventilation-fan-duct.webp';
    fImg.onload = () => { spritesRef.current.fanDuct = fImg; };
  }, []);

  // Meta Progression (Stored in LocalStorage)
  const [selectedChar, setSelectedChar] = useState<CharacterId>('player');
  const preparedCharacter=usePreparedSurvivorsActor(selectedChar,spritesRef.current.characterMaps);
  useEffect(() => {
    let disposed = false;
    void loadWearableImages(selectedChar).then(images => { if (!disposed) spritesRef.current.wearables = images; });
    return () => { disposed = true; };
  }, [selectedChar]);
  const [accountability,setAccountability]=useState(()=>{try{return readAccountability(localStorage.getItem(ACCOUNTABILITY_SAVE_KEY));}catch{return readAccountability(null);}});
  const [accountabilityCase,setAccountabilityCase]=useState<typeof ACCOUNTABILITY_CASES[number]|null>(null);
  const accountabilityRef=useRef(accountability);accountabilityRef.current=accountability;
  const accountabilityCaseRef=useRef(accountabilityCase);accountabilityCaseRef.current=accountabilityCase;
  const [selectedDifficulty, setSelectedDifficulty] = useState<PatrolDifficulty>('standard');
  const [selectedStage, setSelectedStage] = useState<PatrolStageId>(() => {
    try {
      if(new URLSearchParams(location.search).get('watch')==='stage01')return 'stage_01';
      return readRequestedSitePatrolStage()??resumePatrolStage(localStorage.getItem(LAST_PATROL_STAGE_KEY),
        parseSave(localStorage.getItem(STORAGE_KEY_UNLOCKED_STAGES)),
        parseSave(localStorage.getItem(STORAGE_KEY_STAGE_STARS)));
    } catch { return 'stage_01'; }
  });

  const [showBrief, setShowBrief] = useState(false);
  const readyRef = useRef<HTMLDivElement>(null);
  const groundFor = (id: PatrolStageId) => id==='stage_01' ? NIGHT_GATE : stageGroundUri(id);
  const selectedGround = groundFor(selectedStage);
  useEffect(()=>{
    if(gateStatus!=='loading')return;
    let active=true;
    const gl=westRef.current?.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
    if(!gl||typeof gl.createVertexArray!=='function'){setGateStatus('basic');return}
    import('./west-gate/scene').then(module=>{
      if(active){gateModule.current=module;setGateStatus('ready')}
    }).catch(()=>{if(active)setGateStatus('basic')});
    return ()=>{active=false};
  },[selectedStage,gateStatus]);
  const [loadedGround, setLoadedGround] = useState<string | null>(null);
  const foregroundMatteImagesRef=useRef<Record<string,ForegroundTextureEntry>>({});
  useEffect(()=>{
    // Only explicitly reviewed site cut-outs may load. No speculative masks.
    let active=true;
    foregroundMatteImagesRef.current={};
    if (selectedGround === NIGHT_GATE) return;
    for(const layer of approvedForegroundMattes(selectedStage)){
      const image=new Image(),source=new Image();
      const ready=()=>{if(active&&image.naturalWidth&&source.naturalWidth)foregroundMatteImagesRef.current[layer.id]={mask:image,source};};
      image.onload=ready;source.onload=ready;image.src=layer.imageUri;source.src=layer.sourceGround;
    }
    return ()=>{active=false;foregroundMatteImagesRef.current={};};
  },[selectedStage,selectedGround]);
  useEffect(()=>{clearRequestedSitePatrolStage(selectedStage);},[selectedStage]);
  const [failedGround, setFailedGround] = useState<string | null>(null);
  const waitingForGround=(gateStatus==='ready'||stageGroundUri(selectedStage).includes('/maps/'))&&loadedGround!==selectedGround;
  const [groundRetry, setGroundRetry] = useState(0);
  useEffect(() => {
    const uri=selectedGround;
    const cached = spritesRef.current.stageFloors[uri];
    const pinned=engineRef.current?stageGroundUri(engineRef.current.state.stageId):undefined;
    if (cached?.naturalWidth) {cacheStageFloor(spritesRef.current.stageFloors,uri,cached,pinned);setLoadedGround(uri); setFailedGround(null); return;}
    let active = true; const image = new Image();
    image.onload = () => {if (active) {setLoadedGround(uri); setFailedGround(null);}};
    image.onerror = () => {if (active) setFailedGround(uri);};
    cacheStageFloor(spritesRef.current.stageFloors,uri,image,pinned); image.src = uri;
    return () => {active = false;};
  },[selectedGround, groundRetry]);
  useEffect(() => {
    const scrollY=window.scrollY,overflow=document.body.style.overflow;
    document.body.style.overflow='hidden';window.scrollTo?.(0,0);
    return ()=>{document.body.style.overflow=overflow;window.scrollTo?.(0,scrollY);};
  },[]);

  const [unlockedStages, setUnlockedStages] = useState<PatrolStageId[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_UNLOCKED_STAGES);
      return stagesFromSave(parseSave(saved), parseSave(localStorage.getItem(STORAGE_KEY_STAGE_STARS)));
    } catch {
      return ['stage_01'];
    }
  });
  const [stageStars, setStageStars] = useState<Record<string, boolean[]>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STAGE_STARS);
      return validStars(parseSave(saved));
    } catch {
      return {};
    }
  });
  const [growthRecords,setGrowthRecords]=useState<PatrolClearRecord[]>(()=>{
    try{return validGrowthRecords(parseSave(localStorage.getItem('psi.survivors.growth_v1')));}catch{return [];}
  });
  const [clearReward,setClearReward]=useState<StageClearReward|null>(null),[settlementFailed,setSettlementFailed]=useState(false);
  const settledRuns=useRef(new WeakSet<SurvivorsEngine>());
  const completedStages=useMemo(()=>completedPatrolStages(stageStars,growthRecords,readClearRewardClaims()),[stageStars,growthRecords]);
  const growthRef=useRef(growthRecords);growthRef.current=growthRecords;
  const stageReplayRef=useRef(stageStars);stageReplayRef.current=stageStars;
  const [growthSaveFailed,setGrowthSaveFailed]=useState(false);
  const [stageChapter,setStageChapter]=useState(() => Math.floor(STAGE_IDS.indexOf(selectedStage) / 10));
  const chapterTabsRef=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const node=chapterTabsRef.current;if(!node)return;
    const reveal=()=>node.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView?.({block:'nearest',inline:'nearest'});
    reveal();
    if(typeof ResizeObserver==='undefined')return;
    const observer=new ResizeObserver(reveal);observer.observe(node);
    return ()=>observer.disconnect();
  },[stageChapter]);
  const persistGrowth=(records:PatrolClearRecord[])=>{
    try{localStorage.setItem('psi.survivors.growth_v1',JSON.stringify(records));setGrowthSaveFailed(false);}
    catch{setGrowthSaveFailed(true);}
  };
  const [permanentUpgrades, setPermanentUpgrades] = useState<PermanentUpgrades>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_UPGRADES);
      return validUpgrades(parseSave(saved));
    } catch {
      return DEFAULT_PERMANENT_UPGRADES;
    }
  });
  const [storeInventory, setStoreInventory] = useState<StoreInventory>(() => {
    try { return sanitizeInventory(JSON.parse(localStorage.getItem('psi.survivors.store_wallet') || 'null')?.inventory); } catch { return {owned:[],equipped:[]}; }
  });
  const inventoryRef = useRef(storeInventory);
  const [storeMessage, setStoreMessage] = useState('');
  const [psiCredits, setPsiCredits] = useState<number>(() => {
    try {
      const wallet = JSON.parse(localStorage.getItem('psi.survivors.store_wallet') || 'null');
      const saved = wallet && Number.isFinite(wallet.credits) ? String(Math.max(0,wallet.credits)) : localStorage.getItem(STORAGE_KEY_CREDITS);
      return safeNumber(saved);
    } catch {
      return 0;
    }
  });

  const creditsRef = useRef(psiCredits);

  // Modal Views in Ready screen
  const [showManual, setShowManual] = useState(false);
  const [showRdModal, setShowRdModal] = useState(false);
  const [showArsenalModal, setShowArsenalModal] = useState(false);
  const arsenalDialogRef = useRef<HTMLDivElement>(null);
  const upgradeDialogRef = useRef<HTMLDivElement>(null);
  const resultDialogRef = useRef<HTMLDivElement>(null);
  const groundContactRef = useRef(new EquipmentGroundContact());
  const dispatchTrailRef = useRef(new DispatchTrail());
  const recoveryFlowRef = useRef(new RecoveryFlow());
  const [phase, setPhase] = useState<'ready' | 'playing' | 'paused' | 'levelup' | 'victory' | 'defeat'>('ready');
  const [showBonusStage,setShowBonusStage]=useState(false);
  const [remaster,setRemaster]=useState(false);
  const storeOpenRef=useRef(false);
  const pendingStoreConfirmationRef=useRef(false);
  const [clearGearWear,setClearGearWear]=useState<string[]>([]);
  const storeDialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!showRdModal && !showArsenalModal) return;
    const previous = document.activeElement as HTMLElement | null;
    const dialog = showRdModal ? storeDialogRef.current : arsenalDialogRef.current; if (!dialog) return;
    dialog.querySelector<HTMLButtonElement>('button')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {event.preventDefault(); setShowRdModal(false); setShowArsenalModal(false); return;}
      if (event.key !== 'Tab') return;
      const elements = [...dialog.querySelectorAll<HTMLElement>('button:not(:disabled), select, input, summary, [tabindex="0"]')].filter(element => element.getClientRects().length > 0);
      const first = elements[0], last = elements[elements.length - 1];
      if (event.shiftKey && document.activeElement === first) {event.preventDefault(); last?.focus();}
      else if (!event.shiftKey && document.activeElement === last) {event.preventDefault(); first?.focus();}
    };
    document.addEventListener('keydown', onKey);
    return () => {document.removeEventListener('keydown', onKey); previous?.focus();};
  }, [showRdModal, showArsenalModal]);
  useEffect(() => {
    if (phase !== 'levelup') return;
    const dialog = upgradeDialogRef.current;
    if (!dialog) return;
    dialog.querySelector<HTMLButtonElement>('button')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const buttons = [...dialog.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [phase]);

  // Virtual Touch Joystick state
  useEffect(() => {
    if (phase !== 'victory' && phase !== 'defeat') return;
    const dialog = resultDialogRef.current;
    if (!dialog) return;
    const previous = document.activeElement as HTMLElement | null;
    dialog.querySelector<HTMLButtonElement>('.survivors-result-actions button')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const buttons = [...dialog.querySelectorAll<HTMLElement>('button:not(:disabled), [tabindex="0"]')];
      const first = buttons[0], last = buttons[buttons.length - 1];
      if (!dialog.contains(document.activeElement)) {
        event.preventDefault(); (event.shiftKey ? last : first)?.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); if (previous?.isConnected) previous.focus(); };
  }, [phase]);

  const touchIdRef = useRef<number | null>(null);
  const touchCenterRef = useRef<{ x: number; y: number } | null>(null);
  const touchVectorRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const joystickKnobRef = useRef<HTMLDivElement>(null);
  const [joystickVisual, setJoystickVisual] = useState<{
    visible: boolean;
    baseX: number;
    baseY: number;
    knobX: number;
    knobY: number;
  }>({
    visible: false,
    baseX: 0,
    baseY: 0,
    knobX: 0,
    knobY: 0,
  });

  // React UI Mirrors for HUD & Modals
  const [preflightTab, setPreflightTab] = useState<'brief'|'stage'|'agent'|'settings'>('brief');
  const [readyMusic, setReadyMusic] = useState(true);
  const [lastDamage, setLastDamage] = useState<SurvivorsGameState['lastDamage']>();
  const [missionProgress, setMissionProgress] = useState(PATROL_STAGES[selectedStage].starChallenges.map(goal => ({ ...goal })));
  const [level, setLevel] = useState(1);
  const [hp, setHp] = useState(100);
  const [maxHp, setMaxHp] = useState(100);
  const [exp, setExp] = useState(0);
  const [nextExp, setNextExp] = useState(10);
  const [gameTime, setGameTime] = useState(0);
  const [score, setScore] = useState(0);
  const [kills, setKills] = useState(0);
  const [combo, setCombo] = useState(0);
  const [perkOptions, setPerkOptions] = useState<Perk[]>([]);
  const [rerollsLeft, setRerollsLeft] = useState(0);
  const [activePerks, setActivePerks] = useState<Record<PerkId, number>>({
    radio_boost: 1,
    extinguisher: 0,
    floodlight: 0,
    cone_trap: 0,
    safety_drone: 0,
    grouting_gun: 0,
    emp_generator: 0,
    steel_boots: 0,
    magnet_beacon: 0,
    safety_harness: 0,
    quick_reflexes: 0,
    data_chip: 0,
    satellite_broadcast: 0,
    cryo_blizzard: 0,
    tesla_dome: 0,
    emf_barricade: 0,
    hunter_swarm: 0,
    hydraulic_ram: 0,
    plasma_grid: 0,
  });

  // Ultimate Director Roar & Boss Alert Mirrors
  const [ultimateCharge, setUltimateCharge] = useState(0);
  const [ultimateMaxCharge,setUltimateMaxCharge]=useState(100);
  const [ultimateLearned,setUltimateLearned]=useState(readUltimateLesson);
  const [ultimateCoachOpen,setUltimateCoachOpen]=useState(false);
  const ultimateCoachOfferedRef=useRef(false),ultimateReadyAnnouncedRef=useRef(false),ultimateCoachSoundRef=useRef(false);
  const [directorCutinPhase, setDirectorCutinPhase] = useState<'none' | 'cutin' | 'shout' | 'invert' | 'recovering'>('none');
  const [evolutionBanner, setEvolutionBanner] = useState<{ title: string; subtitle: string; icon: string; equipmentId?: PerkId } | null>(null);
  const [bossAlert, setBossAlert] = useState<string | null>(null);
  const [bossRisk, setBossRisk] = useState<number | null>(null);
  const [bossBeat, setBossBeat] = useState('');
  const [bossSecured,setBossSecured]=useState(false);
  const [encounterRemaining,setEncounterRemaining]=useState(0);

  // Wave Progression & Container Shop
  const [showContainerShop, setShowContainerShop] = useState(false);
  storeOpenRef.current=showRdModal || showArsenalModal || showContainerShop || ultimateCoachOpen;
  const [containerShopWave, setContainerShopWave] = useState(1);
  const [availableContainerShopWave, setAvailableContainerShopWave] = useState<number | null>(null);
  const [waveSupplyNotice, setWaveSupplyNotice] = useState<{ wave: number; credits: number } | null>(null);
  const [waveDirectorNotice,setWaveDirectorNotice]=useState<{wave:SurvivorsWave;title:string;detail:string}|null>(null);
  const [signatureEvent,setSignatureEvent]=useState<SurvivorsGameState['signatureEvent']>();
  const [signatureCounterplay,setSignatureCounterplay]=useState<SurvivorsGameState['signatureCounterplay']>();
  const [signatureCounterplayBuffs,setSignatureCounterplayBuffs]=useState<SurvivorsGameState['signatureCounterplayBuffs']>();
  const [signatureMastery,setSignatureMastery]=useState<SurvivorsGameState['signatureMastery']>();
  const signatureCinematicRef=useRef('');
  const masteryCinematicRef=useRef('');
  const signaturePressureRef=useRef(0);
  const [currentWave, setCurrentWave] = useState<SurvivorsWave>(1);
  const currentWaveRef=useRef<SurvivorsWave>(1);
  const wave1ShopTriggeredRef = useRef(false);
  const wave2ShopTriggeredRef = useRef(false);
  const transferredSessionCreditsRef = useRef(0);

  // Extraction Climax (긴급 탈출 · 인계 클라이맥스) State & Refs
  const [extractionState, setExtractionState] = useState<{
    active: boolean;
    countdown: number;
    playerInside: boolean;
    status: 'inbound' | 'active' | 'secured';
  }>({ active: false, countdown: 15, playerInside: false, status: 'inbound' });
  const extractionTimerRef = useRef(15);
  const extractionTriggeredRef = useRef(false);
  const extractionCompletedRef = useRef(false);

  // Save Meta Progress to LocalStorage
  const saveMetaProgress = (newUpgrades: PermanentUpgrades, newCredits: number, inventory:StoreInventory=inventoryRef.current,clearRewardClaims?:PatrolStageId[],difficultyClearRecords?:DifficultyClearRecords) => {
    try {persistStoreWallet({credits:newCredits,inventory,clearRewardClaims,difficultyClearRecords});}catch{setStoreMessage(storeText.failure);return false;}
    setPermanentUpgrades(newUpgrades);
    setPsiCredits(newCredits);
    creditsRef.current = newCredits;
    inventoryRef.current=inventory;setStoreInventory(inventory);
    try {
      localStorage.setItem(STORAGE_KEY_UPGRADES, JSON.stringify(newUpgrades));
    } catch {
      // LocalStorage unavailable
    }
    return true;
  };

  const settleRun=(engine:SurvivorsEngine)=>{
    if(settledRuns.current.has(engine))return true;
    const victory=engine.state.phase==='victory';const claims=readClearRewardClaims();
    const extra=victory?stageClearReward(engine.state.stageId,engine.state.difficulty??'standard',!engine.bossIntroReplay&&!claims.includes(engine.state.stageId),engine.state.starsEarned.filter(Boolean).length):null;
    const used=engine.state.premiumGear?.used??engine.state.premiumGear?.equipped??[];
    const inventory=victory?wearStoreItems(inventoryRef.current,used):inventoryRef.current;
    const marks=victory?awardDifficultyClear(readDifficultyClearRecords(),engine.state.stageId,engine.state.difficulty??'standard',engine.state.starsEarned.filter(Boolean).length):readDifficultyClearRecords();
    const ok=saveMetaProgress(permanentUpgrades,settlePatrolCredits(creditsRef.current,engine.state.psiCredits+(extra?.total??0),transferredSessionCreditsRef.current),inventory,victory?[...claims,engine.state.stageId]:claims,marks);
    setSettlementFailed(!ok);if(!ok)return false;
    settledRuns.current.add(engine);setStoreMessage('');if(extra){setClearReward(engine.applyStageClearReward(extra.first>0));setClearGearWear([...new Set(used)]);}return true;
  };
  const commitStoreChange=(result:StoreWallet|null,message:string,failureMessage=storeText.repairFirst)=>{
    setRepairedIds([]);
    if(!result){setStoreMessage(failureMessage);audioRef.current.playRecordedEffect('ui_denied');return;}
    const engine=engineRef.current;
    if(engine&&engine.state.phase!=='ready'&&engine.state.phase!=='paused'){setStoreMessage(storeText.failure);return;}
    try {
      persistStoreWallet(result);
    } catch { setStoreMessage(storeText.failure);audioRef.current.playRecordedEffect('ui_denied'); return; }
    inventoryRef.current = result.inventory;
    setRepairedIds(STORE_ITEMS.filter(item=>itemDurability(storeInventory,item.id)<100&&result.inventory.owned.includes(item.id)&&itemDurability(result.inventory,item.id)===100).map(item=>item.id));
    setStoreInventory(result.inventory);
    creditsRef.current = result.credits;
    setPsiCredits(result.credits);
    if(engine?.state.phase==='paused'){
      applyPremiumLoadout(engine.state,result.inventory);
      setHp(engine.state.player.hp);setMaxHp(engine.state.player.maxHp);
    }
    setStoreMessage(engine?.state.phase==='paused'?`${message} · ${storeText.liveApplied}`:message);
    if(engine?.state.phase==='ready')pendingStoreConfirmationRef.current=true;
    else audioRef.current.playRecordedEffect('ui_equip');
  };
  const changeStore = (id: string, purchase: boolean) => {
    const result=purchase?buyStoreItem(inventoryRef.current,creditsRef.current,id):{inventory:equipStoreItem(inventoryRef.current,id),credits:creditsRef.current};
    commitStoreChange(result,purchase?storeText.purchased:result?.inventory.equipped.includes(id)?storeText.equipSuccess:storeText.removeSuccess);
  };
  const repairStore=(id:string)=>commitStoreChange(repairStoreItem(inventoryRef.current,creditsRef.current,id),storeText.repaired,
    storeRepairCost(inventoryRef.current,id)>creditsRef.current?storeText.repairShortfall:storeText.repairComplete);
  const repairAllStore=()=>commitStoreChange(repairAllStoreItems(inventoryRef.current,creditsRef.current),storeText.repaired,
    storeRepairTotal(inventoryRef.current)>creditsRef.current?storeText.repairShortfall:storeText.maintenanceEmpty);
  const applyStore=(ids:string[])=>commitStoreChange(buyAndEquipLoadout(inventoryRef.current,creditsRef.current,ids),storeText.appliedLoadout);
  const openStore=()=>{
    setRepairedIds([]);
    void audioRef.current.preloadEquipmentRecordings();
    const engine=engineRef.current;
    if(engine?.state.bossEncounter&&engine.state.bossEncounter.phase!=='combat')return;
    if(engine?.state.phase==='playing'){engine.setPaused(true);setPhase('paused');}
    if(engine&&engine.state.phase!=='ready'&&engine.state.phase!=='paused')return;
    keysRef.current={};touchVectorRef.current={x:0,y:0};setStoreMessage('');setShowRdModal(true);
  };
  const openContainerShop=()=>{
    const engine=engineRef.current;
    if(!engine || availableContainerShopWave===null || showRdModal || showArsenalModal || accountabilityCase)return;
    if(engine.state.phase==='playing'){engine.setPaused(true);setPhase('paused');}
    if(engine.state.phase!=='paused')return;
    keysRef.current={};touchVectorRef.current={x:0,y:0};
    setContainerShopWave(availableContainerShopWave);
    setAvailableContainerShopWave(null);
    setShowContainerShop(true);
  };
  const openArsenal=()=>{
    const engine=engineRef.current;
    if(engine?.state.bossEncounter&&engine.state.bossEncounter.phase!=='combat')return;
    if (showRdModal || accountabilityCase) return;
    if(engine?.state.phase==='playing'){engine.setPaused(true);setPhase('paused');}
    if(engine&&engine.state.phase!=='ready'&&engine.state.phase!=='paused')return;
    if(engine)setActivePerks({...engine.state.activePerks});
    keysRef.current={};touchVectorRef.current={x:0,y:0};
    setShowArsenalModal(true);
  };

  const audioRef = useRef(new SurvivorsSessionAudio());
  const [playerVoiceVersion,setPlayerVoiceVersion] = useState<PlayerVoiceVersion>(()=>{
    try{return sanitizePlayerVoiceVersion(localStorage.getItem(PLAYER_VOICE_VERSION_KEY));}catch{return 'original';}
  });
  useEffect(()=>{audioRef.current.setPlayerVoiceVersion(playerVoiceVersion);},[playerVoiceVersion]);
  const changePlayerVoiceVersion=(value:string)=>{
    const version=sanitizePlayerVoiceVersion(value);
    audioRef.current.setPlayerVoiceVersion(version);setPlayerVoiceVersion(version);
    try{localStorage.setItem(PLAYER_VOICE_VERSION_KEY,version);}catch{/* Session selection remains available without storage. */}
  };
  const playerVoiceDirectionsRef = useRef(new WeakMap<SurvivorsEngine, PlayerVoiceDirection>());
  const retryVoiceRunsRef = useRef(new WeakSet<SurvivorsEngine>());
  const scoreStateRef = useRef<PatrolScoreState>('foundation');
  const scoreEncounterRef = useRef<string | undefined>(undefined);
  const scoreCheckRef = useRef(0);
  const storyRadioRef=useRef(new WeakSet<SurvivorsEngine>());
  const playScore = (name: string, seconds?: number) => {
    const asset = SURVIVORS_SCORE_CANDIDATES.find(a => a.id === `patrol.${name}`);
    if (asset) void audioRef.current.auditionScore(asset, seconds);
  };
  const [soundCheck,setSoundCheck]=useState(0);
  const [audioFailed,setAudioFailed]=useState(false);
  const listen=()=>{
    const audio=audioRef.current;
    if(audioMuted){audio.setMuted(false);setAudioMuted(false)}
    audio.getContext();
    restoreWatchSound(audio);
    setReadyMusic(true);
    setAudioFailed(false);
    setSoundCheck(n=>n+1);
  };
  const sfxTimesRef = useRef(new Map<string, number>());
  const rewardedRef = useRef(new WeakSet<SurvivorsEngine>());
  useEffect(() => () => audioRef.current.dispose(), []);
  useEffect(() => {
    // Scheduled music waits silently for browser permission, then resumes on ordinary interaction.
    const unlock = () => { audioRef.current.getContext(); };
    window.addEventListener('pointerdown', unlock, true);
    return () => {
      window.removeEventListener('pointerdown', unlock, true);
    };
  }, []);
  useEffect(() => { audioRef.current.setMuted(audioMuted); if ((phase === 'paused'&&!accountabilityCase)||phase === 'ready') audioRef.current.silence(); }, [audioMuted, phase, accountabilityCase]);

  // Supplied event recordings replace their synth cues; remaining equipment effects are procedural.
  const playSfx = useCallback((type: 'impact' | 'control' | 'control_heavy' | 'shoot' | 'spray' | 'hit' | 'pickup' | 'levelup' | 'defeat' | 'win' | 'laser' | 'boss_alarm' | 'shout' | 'evolution' | 'mastery' | 'ultimate_ready' | 'dash' | 'support' | 'control_line', position?: { x: number; y: number }) => {
    if (audioMuted) return;
    try {
      const ctx = audioRef.current.getContext();
      if (!ctx) return;
      if(type==='ultimate_ready'){
        [659.25,987.77].forEach((frequency,index)=>{
          const osc=ctx.createOscillator(),gain=ctx.createGain(),time=ctx.currentTime+index*.12;
          osc.type='sine';osc.frequency.setValueAtTime(frequency,time);
          gain.gain.setValueAtTime(.001,time);gain.gain.linearRampToValueAtTime(.16,time+.02);gain.gain.exponentialRampToValueAtTime(.001,time+.3);
          if(!audioRef.current.track(osc,gain,3))return;
          osc.connect(gain);audioRef.current.connectSfx(osc,gain,position,engineRef.current?.state.player);osc.start(time);osc.stop(time+.31);
        });return;
      }
      if (type === 'evolution') {
        const cue=SURVIVORS_SCORE_CANDIDATES.find(a=>a.id==='patrol.evolution');
        if(cue)void audioRef.current.auditionCue(cue,3);
        return;
      }
      if(type==='mastery'){
        const now=ctx.currentTime;
        audioRef.current.duckMusic(1.1);
        [261.63,392,523.25,783.99].forEach((freq,idx)=>{
          const osc=ctx.createOscillator(),gain=ctx.createGain(),t=now+idx*.055;
          osc.type=idx<2?'triangle':'sine';
          osc.frequency.setValueAtTime(freq,t);
          gain.gain.setValueAtTime(.001,t);
          gain.gain.linearRampToValueAtTime(idx===3?.34:.24,t+.018);
          gain.gain.exponentialRampToValueAtTime(.001,t+.34);
          if(!audioRef.current.track(osc,gain,4))return;
          osc.connect(gain);audioRef.current.connectSfx(osc,gain,position,engineRef.current?.state.player);
          osc.start(t);osc.stop(t+.35);
        });
        return;
      }
      if(type==='win'||type==='defeat')return;
      if(type==='boss_alarm'&&audioRef.current.playRecordedEffect('boss_alert',position,engineRef.current?.state.player)){audioRef.current.duckMusic(1.5);return;}
      if(type==='shout'||type==='boss_alarm'){
        const cue=SURVIVORS_SCORE_CANDIDATES.find(a=>a.id===`patrol.${type==='shout'?'intervention':'boss_alert'}`);
        if(cue)void audioRef.current.auditionCue(cue);
        if(type==='shout')void audioRef.current.playApproved([DIRECTOR_SHOUT_VOICE]);
        return;
      }
      const now = ctx.currentTime;
      const interval = type === 'impact' ? .06 : type === 'control_heavy' ? .5 : type === 'pickup' || type === 'control' || type === 'dash' || type === 'support' || type === 'control_line' ? 0.12 : type === 'shoot' || type === 'spray' || type === 'laser' ? 0.08 : 0;
      const previous = sfxTimesRef.current.get(type);
      if (interval && previous !== undefined && now >= previous && now - previous < interval) return;
      sfxTimesRef.current.set(type, now);
      const priority = type === 'control_heavy' || type === 'hit' ? 3 : type === 'pickup' || type === 'levelup' ? 2 : 1;
      const listener = engineRef.current?.state.player;
      if(type==='pickup'&&audioRef.current.playRecordedEffect('pickup',position,listener))return;
      if(type==='hit'&&audioRef.current.playRecordedEffect('player_hit',position,listener))return;

      if (type === 'impact') {
        const osc=ctx.createOscillator(), gain=ctx.createGain();osc.type='triangle';osc.frequency.setValueAtTime(260,now);osc.frequency.exponentialRampToValueAtTime(70,now+.085);gain.gain.setValueAtTime(.12,now);gain.gain.exponentialRampToValueAtTime(.005,now+.1);
        if(!audioRef.current.track(osc,gain,priority))return;osc.connect(gain);audioRef.current.connectSfx(osc,gain,position,listener);osc.start(now);osc.stop(now+.1);
      } else if (type === 'shoot') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.1);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
        if (!audioRef.current.track(osc, gain, priority)) return;
        osc.connect(gain);
        audioRef.current.connectSfx(osc, gain, position, listener);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === 'laser') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1400, now);
        osc.frequency.exponentialRampToValueAtTime(350, now + 0.09);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.09);
        if (!audioRef.current.track(osc, gain, priority)) return;
        osc.connect(gain);
        audioRef.current.connectSfx(osc, gain, position, listener);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (type === 'spray') {
        const buffer = audioRef.current.noiseBuffer(ctx);
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.15);
        if (!audioRef.current.track(noise, gain, priority)) return;
        noise.connect(gain);
        audioRef.current.connectSfx(noise, gain, position, listener);
        noise.start(now);
      } else if(type==='dash'||type==='support'||type==='control_line'){
        // Acknowledgements are emitted only after a field tactic succeeds.
        // Short, distinct signatures share the existing SFX mixer, mute state,
        // listener position and polyphony budget; no extra music/voice layer.
        const signature=type==='dash'
          ? {start:640,end:240,length:.105,gain:.14,wave:'sine' as const}
          : type==='support'
          ? {start:510,end:820,length:.155,gain:.15,wave:'sine' as const}
          : {start:430,end:175,length:.135,gain:.17,wave:'triangle' as const};
        const osc=ctx.createOscillator(),gain=ctx.createGain();
        osc.type=signature.wave;
        osc.frequency.setValueAtTime(signature.start,now);
        osc.frequency.exponentialRampToValueAtTime(signature.end,now+signature.length);
        gain.gain.setValueAtTime(.001,now);
        gain.gain.linearRampToValueAtTime(signature.gain,now+.012);
        gain.gain.exponentialRampToValueAtTime(.001,now+signature.length);
        if(!audioRef.current.track(osc,gain,2))return;
        osc.connect(gain);
        audioRef.current.connectSfx(osc,gain,position,listener);
        osc.start(now);osc.stop(now+signature.length+.01);
      } else if (type === 'pickup' || type === 'control') {
        [659.25, 1046.5].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + i * 0.04;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.18, t);
          gain.gain.exponentialRampToValueAtTime(0.005, t + 0.14);
          if (!audioRef.current.track(osc, gain, priority)) return;
        osc.connect(gain);
          audioRef.current.connectSfx(osc, gain, position, listener);
          osc.start(t);
          osc.stop(t + 0.14);
        });
      } else if (type === 'control_heavy' || type === 'levelup') {
        const notes = type === 'control_heavy' ? [220,330,440] : [440, 554.37, 659.25, 880, 1108.73];
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const t = now + idx * 0.07;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.28, t);
          gain.gain.linearRampToValueAtTime(0.01, t + 0.28);
          if (!audioRef.current.track(osc, gain, priority)) return;
        osc.connect(gain);
          audioRef.current.connectSfx(osc, gain, position, listener);
          osc.start(t);
          osc.stop(t + 0.28);
        });
      } else if (type === 'hit') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.14);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.14);
        if (!audioRef.current.track(osc, gain, priority)) return;
        osc.connect(gain);
        audioRef.current.connectSfx(osc, gain, position, listener);
        osc.start(now);
        osc.stop(now + 0.14);
      }
    } catch (err) {
      audioRef.current.reportFailure(String(err));
    }
  }, [audioMuted]);

  // Floating text & particle helpers
  const spawnFloating = (x: number, y: number, text: string, color = '#fbbf24', isCrit = false, priority = false) => {
    floatingTextsRef.current = floatingTextsRef.current.slice(-12);
    floatingTextsRef.current.push({
      id: floatingIdRef.current++,
      x,
      y,
      text,
      color,
      life: isCrit ? 1.0 : 0.75,
      maxLife: isCrit ? 1.0 : 0.75,
      isCrit,
      priority,
    });
  };

  const spawnShockwave = (x: number, y: number, color = '#38bdf8', maxRadius = 60, lineWidth = 3.5, life = 0.35) => {
    shockwavesRef.current.push({
      id: Date.now() + Math.random(),
      x,
      y,
      radius: 8,
      maxRadius,
      color,
      lineWidth,
      life,
      maxLife: life,
    });
    if (shockwavesRef.current.length > 25) shockwavesRef.current.shift();
  };

  const spawnParticles = (x: number, y: number, color: string, count = 8, speed = 60, size = 3) => {
    const budget=performanceBudgetRef.current;
    const limit=budget?.particleLimit??240;
    const available=Math.max(0,limit-particlesRef.current.length);
    const visibleCount=Math.min(available,Math.ceil(count*(budget?.particleFraction??1)*GRAPHICS_PROFILES[getGraphicsMode()].particles));

    for (let i = 0; i < visibleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.2 + Math.random() * 0.8) * speed;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        color,
        size: Math.max(1.5, (0.6 + Math.random() * 0.8) * size),
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
      });
    }
  };

  const spawnHelmetSnap = (x: number, y: number) => {
    helmetSnapsRef.current.push({
      id: Date.now() + Math.random(),
      x,
      y,
      life: 0.65,
      maxLife: 0.65,
    });
  };

  const spawnApprovedStamp = (x: number, y: number) => {
    approvedStampsRef.current.push({
      id: Date.now() + Math.random(),
      x,
      y,
      life: 1.8,
      maxLife: 1.8,
    });
  };

  // Initialize Game Engine with selected character, permanent upgrades & stage
  const initGame = useCallback((charId: CharacterId = selectedChar, stageId: PatrolStageId = selectedStage, difficulty:PatrolDifficulty=selectedDifficulty) => {
    setClearReward(null);setSettlementFailed(false);
    const replay=Boolean(stageReplayRef.current[stageId]?.[0])||growthRef.current.some(record=>record.stageId===stageId);
    const engine = new SurvivorsEngine(createInitialSurvivorsState(charId, permanentUpgrades, stageId, difficulty, storeInventory, readOperationHandoffs()), crypto.getRandomValues(new Uint32Array(1))[0],replay);
    audioRef.current.silence();
    floatingTextsRef.current = [];
    particlesRef.current = [];
    shockwavesRef.current = [];
    extractionTriggeredRef.current = false;
    extractionCompletedRef.current = false;
    extractionTimerRef.current = 15;
    setExtractionState({ active: false, countdown: 15, playerInside: false, status: 'inbound' });
    helmetSnapsRef.current = [];
    approvedStampsRef.current = [];
    setCombo(0);
    setClearGearWear([]);
    setLastDamage(undefined);
    setMissionProgress(engine.state.stage.starChallenges.map(goal => ({ ...goal })));
    setEvolutionBanner(null);
    setBossAlert(null);
    setBossSecured(false);
    impactFeedbackRef.current=[];
    pleasureRef.current.reset();
    equipmentCheckRef.current.reset();
    projectileFeedbackRef.current.clear();
    keysRef.current = {};
    engineRef.current = engine;
    touchVectorRef.current = { x: 0, y: 0 };
    touchIdRef.current = null;
    touchCenterRef.current = null;
    setJoystickVisual({ visible: false, baseX: 0, baseY: 0, knobX: 0, knobY: 0 });
    setPhase('ready');
    setLevel(1);
    setHp(engine.state.player.hp);
    setMaxHp(engine.state.player.maxHp);
    setExp(0);
    setNextExp(10);
    setGameTime(0);
    setScore(0);
    setKills(0);
    setUltimateCharge(0);
    setUltimateMaxCharge(engine.state.maxUltimateCharge);
    setUltimateCoachOpen(false);ultimateReadyAnnouncedRef.current=false;
    setDirectorCutinPhase('none');
    setRerollsLeft(engine.state.rerollsLeft);
    setActivePerks({ ...engine.state.activePerks });
    wave1ShopTriggeredRef.current = false;
    wave2ShopTriggeredRef.current = false;
    transferredSessionCreditsRef.current = 0;
    setShowContainerShop(false);
    setAvailableContainerShopWave(null);
    setWaveSupplyNotice(null);
    setWaveDirectorNotice(null);
    setSignatureEvent(undefined);
    setSignatureCounterplay(undefined);
    setSignatureCounterplayBuffs(undefined);
    setSignatureMastery(undefined);
    signatureCinematicRef.current='';
    masteryCinematicRef.current='';
    signaturePressureRef.current=0;
    currentWaveRef.current=1;
    setCurrentWave(1);
    setContainerShopWave(1);
  }, [selectedChar, selectedStage, permanentUpgrades, selectedDifficulty, storeInventory]);

  useEffect(() => {
    if (!engineRef.current || engineRef.current.state.phase === 'ready') initGame(selectedChar, selectedStage);
    if(pendingStoreConfirmationRef.current){pendingStoreConfirmationRef.current=false;audioRef.current.playRecordedEffect('ui_equip');}
  }, [initGame, selectedChar, selectedStage]);

  useEffect(() => {
    if (!waveSupplyNotice) return;
    const timer = window.setTimeout(() => setWaveSupplyNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [waveSupplyNotice]);

  useEffect(() => {
    if (!waveDirectorNotice) return;
    const timer=window.setTimeout(()=>setWaveDirectorNotice(null),3000);
    return ()=>window.clearTimeout(timer);
  },[waveDirectorNotice]);

  // Initialization cancels the old session's audio; schedule its replacement afterwards.
  useEffect(() => {
    if(showBonusStage||remaster){audioRef.current.silence();audioRef.current.stopScore();return;}
    if(accountabilityCase&&!audioMuted){playScore('pressure');audioRef.current.setDialogueFocus(true);return;}
    if (audioMuted || phase === 'paused' || phase === 'levelup' || (phase === 'ready'&&!readyMusic)) { audioRef.current.stopScore(); return; }
    if (phase === 'ready') playScore('ready');
    if (phase === 'playing') playScore(scoreStateRef.current);
    if (phase === 'victory') playScore('success', 12);
    if (phase === 'defeat') playScore('failure', 10);
  }, [phase, audioMuted, accountabilityCase, readyMusic, initGame, selectedChar, selectedStage, showBonusStage, remaster]);

  useEffect(()=>{
    if(!soundCheck||phase!=='ready'||audioMuted)return;
    let active=true;
    const audio=audioRef.current;
    audio.cancelPlayerVoice();
    playScore('ready');
    void audio.playPlayerVoice('START',40,8,0).then(ok=>{if(active)setAudioFailed(!ok)});
    return ()=>{active=false};
  },[soundCheck]);
  const beginPatrol = () => {
    if (!engineRef.current) return;
    setShowBrief(false);
    setPreflightTab('brief');
    // Browsing another map must not replace the last actually played operation.
    try { localStorage.setItem(LAST_PATROL_STAGE_KEY, engineRef.current.state.stageId); } catch { /* Play remains available without storage. */ }
    audioRef.current.getContext();
    audioRef.current.cancelPlayerVoice();
    void audioRef.current.preloadApproved([DIRECTOR_SHOUT_VOICE]);
    void audioRef.current.preloadPlayerVoice();
    void audioRef.current.preloadCandidates(SURVIVORS_SCORE_CANDIDATES.filter(asset=>!asset.loop));
    void audioRef.current.preloadEquipmentRecordings();
    scoreStateRef.current = 'foundation'; scoreCheckRef.current = 0;scoreEncounterRef.current=undefined;
    const opening=waveDirector(0,engineRef.current.state.maxTime);
    currentWaveRef.current=1;setCurrentWave(1);
    setWaveDirectorNotice({wave:1,title:opening.title,detail:opening.detail});
    engineRef.current.start();
    setPhase('playing');
    lastTimeRef.current = performance.now();
  };

  const startGame = () => beginPatrol();

  // Trigger Director Roaring Shout Ultimate
  const handleTriggerDirectorShout = (fromCoach=false) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.state.ultimateCharge < engine.state.maxUltimateCharge) return;
    if(fromCoach&&ultimateCoachOpen&&engine.state.phase==='paused')engine.setPaused(false);
    const ok = engine.triggerDirectorShout();
    if (ok) {
      rememberUltimateUse();setUltimateLearned(true);setUltimateCoachOpen(false);
      setUltimateCharge(0);setDirectorCutinPhase(engine.state.directorCutinPhase);setPhase('playing');
      screenShakeRef.current = 24;
      spawnParticles(engine.state.player.x, engine.state.player.y, '#f59e0b', 40, 160, 5);
      spawnFloating(engine.state.player.x, engine.state.player.y - 40, combatText.shout_activated, '#f59e0b', true);
    }else if(fromCoach){
      engine.setPaused(true);setPhase('paused');
    }
  };
  const skipUltimateCoach=()=>{
    setUltimateCoachOpen(false);keysRef.current={};touchVectorRef.current={x:0,y:0};
    engineRef.current?.setPaused(false);setPhase('playing');lastTimeRef.current=performance.now();
  };
  useEffect(()=>{
    const engine=engineRef.current;
    if(!ultimateReadiness(ultimateCharge,ultimateMaxCharge).ready){ultimateReadyAnnouncedRef.current=false;return;}
    if(!engine||phase!=='playing'||engine.state.phase!=='playing'||storeOpenRef.current||accountabilityCaseRef.current||directorCutinPhase!=='none'||engine.state.bossAlertTimer>0||(engine.state.bossEncounter&&engine.state.bossEncounter.phase!=='combat'))return;
    if(ultimateReadyAnnouncedRef.current)return;
    ultimateReadyAnnouncedRef.current=true;
    if(shouldOfferUltimateLesson(engine.state.stageId,ultimateLearned||readUltimateLesson(),ultimateCoachOfferedRef.current||readUltimateLessonSeen())){
      ultimateCoachOfferedRef.current=true;rememberUltimateLessonShown();keysRef.current={};touchVectorRef.current={x:0,y:0};touchIdRef.current=null;touchCenterRef.current=null;
      setJoystickVisual(previous=>({...previous,visible:false}));engine.setPaused(true);setPhase('paused');setUltimateCoachOpen(true);
    }else playSfx('ultimate_ready');
  },[ultimateCharge,ultimateMaxCharge,phase,directorCutinPhase,gameTime,ultimateLearned,playSfx]);
  useEffect(()=>{
    if(!ultimateCoachOpen){ultimateCoachSoundRef.current=false;return;}
    if(!ultimateCoachSoundRef.current){ultimateCoachSoundRef.current=true;playSfx('ultimate_ready');}
  },[ultimateCoachOpen,playSfx]);

  // Perk Selection handler
  const handleSelectPerk = (perkId: PerkId) => {
    const engine = engineRef.current;
    if (!engine) return;
    keysRef.current = {};
    touchVectorRef.current = { x: 0, y: 0 };

    const meta = PERK_CATALOG[perkId];
    engine.applyPerk(perkId);
    setLevel(engine.state.level);
    setExp(engine.state.currentExp);
    setNextExp(engine.state.nextLevelExp);
    if (engine.state.phase === 'levelup') setPerkOptions([...engine.state.perkOptions]);

    if (meta.category === 'evolution') {
      playSfx('evolution');
      screenShakeRef.current = 18;
      spawnParticles(engine.state.player.x, engine.state.player.y, '#fbbf24', 35, 140, 4);
    } else {
      playSfx('levelup');
      spawnParticles(engine.state.player.x, engine.state.player.y, '#38bdf8', 16, 90, 3);
    }

    setActivePerks({ ...engine.state.activePerks });
    setPhase(engine.state.phase);
    lastTimeRef.current = performance.now();
  };

  // Reroll handler in Level Up Modal
  const handleRerollPerks = () => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.rerollPerks()) {
      playSfx('pickup');
      setRerollsLeft(engine.state.rerollsLeft);
      setPerkOptions([...engine.state.perkOptions]);
    }
  };

  const inputActionsRef = useRef({shout: handleTriggerDirectorShout, reroll: handleRerollPerks, select: handleSelectPerk});
  useEffect(() => {
    inputActionsRef.current = {shout: handleTriggerDirectorShout, reroll: handleRerollPerks, select: handleSelectPerk};
  });

  // Install once; actions read current engine state instead of render snapshots.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      audioRef.current.getContext();
      if(storeOpenRef.current)return;
      if (e.defaultPrevented || (e.target instanceof HTMLElement && e.target.closest('input, textarea, select'))) return;
      if (e.target instanceof HTMLElement && e.target.closest('button, summary') && (e.code === 'Space' || e.code === 'Enter')) return;
      const engine = engineRef.current;
      if (engine?.state.phase === 'levelup' && !e.repeat) {
        if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code) && e.target instanceof HTMLElement && e.target.closest('.survivors-perk-card')) {
          const cards = Array.from(upgradeDialogRef.current?.querySelectorAll<HTMLButtonElement>('.survivors-perk-card') ?? []);
          const i = cards.findIndex(card=>card===document.activeElement);
          const delta=e.code==='ArrowLeft'||e.code==='ArrowUp'?-1:1;
          e.preventDefault();cards[(i+delta+cards.length)%cards.length]?.focus();return;
        }
        const match = /^(?:Digit|Numpad)([123])$/.exec(e.code);
        const option = match ? engine.state.perkOptions[Number(match[1]) - 1] : undefined;
        if (option) { e.preventDefault(); inputActionsRef.current.select(option.id); return; }
        if (e.code === 'KeyR') { e.preventDefault(); inputActionsRef.current.reroll(); return; }
      }
      if (e.target instanceof HTMLElement && e.target.closest('[role="dialog"]')) return;
      if(accountabilityCaseRef.current)return;
      if(engine?.state.phase==='playing'&&!e.repeat) {
        if(e.code==='KeyQ'){e.preventDefault();engine.requestSupport();return;}
        if(e.code==='KeyT'){e.preventDefault();engine.clearTerrain();return;}
        if(e.code==='KeyE'){e.preventDefault();engine.deployControlLine();return;}
        if(e.code==='KeyX'){e.preventDefault();if(engine.state.fieldTactics?.handoff)engine.cancelHandoff();else engine.requestHandoff();return;}
        if(e.code==='ShiftLeft'||e.code==='ShiftRight'||e.code==='KeyC'){e.preventDefault();engine.triggerPlayerDash();return;}
      }
      keysRef.current[e.code] = true;
      if (engine?.state.phase === 'playing' && ['Space', 'ShiftLeft', 'ShiftRight', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
        const engine = engineRef.current;
        if (engine && (engine.state.phase === 'playing' || engine.state.phase === 'paused')) {
          const next = engine.state.phase === 'playing' ? 'paused' : 'playing';
          engine.setPaused(next === 'paused');
          setPhase(next);
        }
      }
      if ((e.code === 'Space' || e.code === 'KeyF') && !e.repeat) {
        const engine = engineRef.current;
        if (engine && engine.state.phase === 'playing') {
          if (e.code === 'KeyF') {
            e.preventDefault();
            inputActionsRef.current.shout();
          } else if (e.code === 'Space') {
            engine.triggerPlayerDash();
          }
        }
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const interruptSession = useCallback(() => {
    keysRef.current = {};
    touchIdRef.current = null;
    touchCenterRef.current = null;
    touchVectorRef.current = { x: 0, y: 0 };
    setJoystickVisual(prev => ({ ...prev, visible: false }));
    audioRef.current.silence();
    const engine = engineRef.current;
    if (engine?.state.phase === 'playing') { engine.setPaused(true); setPhase('paused'); }
    lastTimeRef.current = performance.now();
  }, []);
  useEffect(() => {
    const hidden = () => { if (document.hidden) interruptSession(); };
    const focus=()=>{if(phase==='ready'&&readyMusic&&!audioMuted&&!remaster&&!showBonusStage)playScore('ready')};
    window.addEventListener('focus',focus);
    window.addEventListener('blur', interruptSession);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      window.removeEventListener('focus',focus);
      window.removeEventListener('blur', interruptSession);
      document.removeEventListener('visibilitychange', hidden);
    };
  }, [interruptSession,phase,readyMusic,audioMuted,remaster,showBonusStage]);

  // Touch Event Handlers for Mobile Virtual Joystick
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (phase !== 'playing') return;
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('.survivors-modal-content')) return;

    if (touchIdRef.current === null && e.changedTouches.length > 0) {
      const touch = e.changedTouches[0];
      if (!touch) return;
      touchIdRef.current = touch.identifier;
      const x = touch.clientX;
      const y = touch.clientY;
      touchCenterRef.current = { x, y };
      touchVectorRef.current = { x: 0, y: 0 };
      setJoystickVisual({
        visible: true,
        baseX: x,
        baseY: y,
        knobX: x,
        knobY: y,
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchIdRef.current === null || !touchCenterRef.current) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch && touch.identifier === touchIdRef.current) {
        const dx = touch.clientX - touchCenterRef.current.x;
        const dy = touch.clientY - touchCenterRef.current.y;
        const dist = Math.hypot(dx, dy);
        const maxRadius = 55;
        const deadzone = 4;

        let knobX = touch.clientX;
        let knobY = touch.clientY;
        if (dist > maxRadius) {
          const angle = Math.atan2(dy, dx);
          knobX = touchCenterRef.current.x + Math.cos(angle) * maxRadius;
          knobY = touchCenterRef.current.y + Math.sin(angle) * maxRadius;
        }

        // Touch input stays synchronous; moving the knob must not rerender the full game UI.
        if(joystickKnobRef.current)joystickKnobRef.current.style.transform=`translate3d(${knobX-touchCenterRef.current.x}px,${knobY-touchCenterRef.current.y}px,0)`;

        if (dist > deadzone) {
          const angle = Math.atan2(dy, dx);
          const factor = Math.min(1, (dist - deadzone) / (maxRadius - deadzone));
          touchVectorRef.current = {
            x: Math.cos(angle) * factor,
            y: Math.sin(angle) * factor,
          };
        } else {
          touchVectorRef.current = { x: 0, y: 0 };
        }
        break;
      }
    }
  };

  const handleTouchEndOrCancel = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchIdRef.current === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch && touch.identifier === touchIdRef.current) {
        touchIdRef.current = null;
        touchCenterRef.current = null;
        touchVectorRef.current = { x: 0, y: 0 };
        setJoystickVisual(prev => ({ ...prev, visible: false }));
        break;
      }
    }
  };

  const [displaySettings,setDisplaySettings]=useState(readDisplaySettings);
  const [automaticQuality,setAutomaticQuality]=useState<'high'|'balanced'|'low'>('high');
  const [displaySaved,setDisplaySaved]=useState(true);
  const displaySettingsRef=useRef(displaySettings);
  const changeDisplaySettings=(next:DisplaySettings)=>{displaySettingsRef.current=next;performanceBudgetRef.current?.configure(next);setDisplaySettings(next);setDisplaySaved(saveDisplaySettings(next));};
  const workfaceArtRef=useRef<WorkfaceThreatArt|null>(null);
  if(!workfaceArtRef.current)workfaceArtRef.current=new WorkfaceThreatArt();
  useEffect(()=>{workfaceArtRef.current?.get(PATROL_STAGES[selectedStage].stageNumber);},[selectedStage]);
  const performanceBudgetRef = useRef<SurvivorsPerformanceBudget | null>(null);
  if(!performanceBudgetRef.current)performanceBudgetRef.current=new SurvivorsPerformanceBudget(window.matchMedia?.('(pointer:coarse)').matches??false);
  useEffect(()=>{performanceBudgetRef.current?.configure(displaySettingsRef.current);},[]);
  const systemReducedMotionRef=useRef(false);
  const viewportRef = useRef({width:0,height:0});
  const reducedMotionRef = useRef(false);
  const hudBottomRef = useRef(0);
  useEffect(() => {
    const query = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const update = () => { systemReducedMotionRef.current = query?.matches ?? false; };
    update(); query?.addEventListener('change', update);
    const header = containerRef.current?.querySelector('header');
    const measureViewport = () => {
      const container=containerRef.current;
      if(container)viewportRef.current={width:container.clientWidth,height:container.clientHeight};
    };
    const reserveHud = () => {
      measureViewport();
      if (header && containerRef.current) {
        const bottom = header.getBoundingClientRect().bottom - containerRef.current.getBoundingClientRect().top;
        hudBottomRef.current=Math.ceil(bottom+8);
        containerRef.current.style.setProperty('--survivors-hud-bottom', `${Math.ceil(bottom + 8)}px`);
      }
    };
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(reserveHud) : null;
    if (header) observer?.observe(header);
    if(containerRef.current)observer?.observe(containerRef.current);
    window.addEventListener('resize', reserveHud); reserveHud();
    return () => { observer?.disconnect(); window.removeEventListener('resize', reserveHud); query?.removeEventListener('change', update); };
  }, []);

  // Main Render & Physics Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let motions = new SpriteMotionTracker();
    let direction = new CombatDirection();
    let bossDirection=new BossEncounterDirection();
    let lastHudTime = -Infinity;
    let previousEngine: SurvivorsEngine | null = null;
    let playerVoice = new PlayerVoiceDirection();
    let prevNeutralized = 0;
    let prevHp = 100;
    let prevLevel = 1;
    let facingAngle = 0;
    let directorWasObscured=false;
    const west=westRef.current!;
    let gate:ReturnType<typeof import('./west-gate/scene').createGate>;
    const releaseGate=()=>{
      gate?.dispose();gate=undefined;
      west.hidden=true;
      canvas.style.backgroundColor='';canvas.style.transform='';
      canvas.dataset.renderer='canvas';delete canvas.dataset.worldStage;delete canvas.dataset.worldGround;
    };
    function useBasicView(){
      releaseGate();gateModule.current=undefined;setGateStatus('basic');
    }
    west.addEventListener('webglcontextlost',useBasicView);

    const renderLoop = (wallTime: number) => {
      requestRef.current = requestAnimationFrame(renderLoop);

      const frameMilliseconds=Math.max(0,wallTime-lastTimeRef.current);
      // Bound expensive foreground catch-up to five fixed physics steps.
      let dt = Math.min(5/60,frameMilliseconds/1000);
      lastTimeRef.current = wallTime;

      const engine = engineRef.current;
      if (!engine) return;
      const display=displaySettingsRef.current;
      reducedMotionRef.current=systemReducedMotionRef.current||display.motion==='reduced';
      const budget=performanceBudgetRef.current!;
      if(engine.state.phase==='playing')budget.sample(frameMilliseconds);
      if(containerRef.current)containerRef.current.dataset.quality=budget.level;
      const time=engine.state.gameTime*1000;
      let projectileEvents:ProjectileFeedback[]=[];
      if (previousEngine !== engine) {
        releaseGate();
        materialResolutionRef.current.clear();
        previousEngine = engine;
        playerVoice = playerVoiceDirectionsRef.current.get(engine) ?? new PlayerVoiceDirection(retryVoiceRunsRef.current.has(engine));
        playerVoiceDirectionsRef.current.set(engine, playerVoice);
        directorWasObscured=false;
        motions = new SpriteMotionTracker();
        direction = new CombatDirection();
        bossDirection=new BossEncounterDirection();
        prevNeutralized = engine.state.hazardsNeutralized;
        prevHp = engine.state.player.hp;
        prevLevel = engine.state.level;
        facingAngle = 0;
      }

      try {

      // Merge Inputs (Touch Virtual Joystick + Keyboard WASD)
      let moveX = touchVectorRef.current.x;
      let moveY = touchVectorRef.current.y;
      if (keysRef.current['KeyW'] || keysRef.current['ArrowUp']) moveY -= 1;
      if (keysRef.current['KeyS'] || keysRef.current['ArrowDown']) moveY += 1;
      if (keysRef.current['KeyA'] || keysRef.current['ArrowLeft']) moveX -= 1;
      if (keysRef.current['KeyD'] || keysRef.current['ArrowRight']) moveX += 1;

      const inputMag = Math.hypot(moveX, moveY);
      if (inputMag > 1) {
        moveX /= inputMag;
        moveY /= inputMag;
      }
      if (inputMag > 0.05) {
        facingAngle = Math.atan2(moveY, moveX);
      }

      // Update engine physics if playing
      if (engine.state.phase === 'playing') {
        direction.advance(dt);
        bossDirection.observe(engine.state);
        const links = engine.state.relay?.history.length ?? 0;
        engine.update(dt, { moveX, moveY });
        const relay = engine.state.relay;
        if (relay && relay.history.length > links) {
          const p = engine.state.player;
          const color = relay.selected === 'aid' ? '#45f5e0' : '#ffb94f';
          spawnFloating(p.x,p.y-80,relayText.linked,color,true);
          if (!reducedMotionRef.current) {
            spawnShockwave(p.x,p.y,color,164,5,.6);
            spawnParticles(p.x,p.y,color,22,120,3);
          }
        }

        const liveSignature=engine.state.signatureEvent;
        const signatureToken=liveSignature?`${liveSignature.id}:${liveSignature.phase}`:'';
        if(signatureToken&&signatureCinematicRef.current!==signatureToken){
          signatureCinematicRef.current=signatureToken;
          const positions=liveSignature!.positions;
          const identity=signatureEventIdentity(liveSignature!.id as SignatureEventId);
          const center=positions.reduce((acc,p)=>({x:acc.x+p.x,y:acc.y+p.y}),{x:0,y:0});
          center.x/=Math.max(1,positions.length);center.y/=Math.max(1,positions.length);
          if(liveSignature!.phase==='warning'){
            signaturePressureRef.current=Math.max(signaturePressureRef.current,identity.cameraPressure*.72);
            screenShakeRef.current=Math.max(screenShakeRef.current,2+identity.cameraPressure*7);
            audioRef.current.duckMusic(.45+identity.cameraPressure*.55);
          } else if(liveSignature!.phase==='impact'){
            signaturePressureRef.current=Math.max(signaturePressureRef.current,identity.cameraPressure);
            screenShakeRef.current=Math.max(screenShakeRef.current,7+identity.cameraPressure*13);
            if(liveSignature!.materialCue==='electric'){
              audioRef.current.playRecordedEffect('tesla_control',center,engine.state.player);
            } else if(liveSignature!.materialCue==='metal'){
              audioRef.current.playRecordedEffect('impact_steel',center,engine.state.player);
            } else if(liveSignature!.materialCue==='concrete'){
              audioRef.current.playRecordedEffect('impact_concrete',center,engine.state.player);
            } else {
              playSfx('spray',center);
            }
            for(const point of positions){
              const debris=point.type==='FALLING_DEBRIS';
              const gas=point.type==='GAS_LEAK';
              const color=gas?'#22c55e':debris?'#d6d3d1':identity.accent;
              spawnParticles(point.x,point.y,color,liveSignature!.severity==='red'?16:10,115,debris?3.4:gas?2.2:2.8);
              spawnShockwave(point.x,point.y,identity.accent,liveSignature!.severity==='red'?72:50,3.5,.34);
            }
          } else {
            signaturePressureRef.current=Math.max(signaturePressureRef.current,.2);
            screenShakeRef.current=Math.max(screenShakeRef.current,4);
            audioRef.current.playRecordedEffect('target_controlled',center,engine.state.player);
            spawnParticles(center.x,center.y,'#34d399',30,140,4);
            spawnShockwave(center.x,center.y,'#10b981',96,4,.52);
          }
        }

        const masteryNotice=engine.state.signatureMastery?.notice;
        const masteryToken=masteryNotice?`${masteryNotice.kind}:${masteryNotice.chain}`:'';
        if(masteryToken&&masteryCinematicRef.current!==masteryToken){
          masteryCinematicRef.current=masteryToken;
          const finisher=engine.state.lastKilledEvents?.find(event=>event.mastery);
          const fxX=finisher?.x??engine.state.player.x;
          const fxY=finisher?.y??engine.state.player.y;
          if(masteryNotice!.kind==='perfect'){
            spawnParticles(fxX,fxY,'#67e8f9',18,105,3.2);
            spawnShockwave(fxX,fxY,'#22d3ee',72,3.5,.38);
          }else if(masteryNotice!.kind==='armed'){
            screenShakeRef.current=Math.max(screenShakeRef.current,11);
            audioRef.current.duckMusic(.9);
            playSfx('mastery',{x:fxX,y:fxY});
            spawnParticles(fxX,fxY,'#fbbf24',34,155,4.2);
            spawnParticles(fxX,fxY,'#ffffff',14,185,2.8);
            spawnShockwave(fxX,fxY,'#f59e0b',118,5,.58);
          }else if(masteryNotice!.kind==='broken'){
            spawnShockwave(fxX,fxY,'#ef4444',62,2.5,.28);
          }else if(masteryNotice!.kind==='zero_day'){
            screenShakeRef.current=Math.max(screenShakeRef.current,38);
            signaturePressureRef.current=Math.max(signaturePressureRef.current,1);
            audioRef.current.duckMusic(1.6);
            playSfx('mastery',{x:fxX,y:fxY});
            audioRef.current.playRecordedEffect('target_controlled',{x:fxX,y:fxY},engine.state.player);
            spawnParticles(fxX,fxY,'#fbbf24',72,250,5.5);
            spawnParticles(fxX,fxY,'#67e8f9',48,220,4.5);
            spawnParticles(fxX,fxY,'#ffffff',32,280,3.2);
            spawnShockwave(fxX,fxY,'#fbbf24',190,7,.85);
            spawnShockwave(fxX,fxY,'#22d3ee',245,4.5,1.05);
          }
        }
        if(!masteryNotice)masteryCinematicRef.current='';

        // Supply is a deliberate safe break; resume only after the player finishes reading.
        const maxSurvivalTime = engine.state.maxTime || 180;
        const flowTiming = operationTiming(maxSurvivalTime);
        const director=waveDirector(engine.state.gameTime,maxSurvivalTime);
        const nextWave=director.wave;

        if(currentWaveRef.current!==nextWave){
          currentWaveRef.current=nextWave;
          setCurrentWave(nextWave);
          setWaveDirectorNotice({wave:nextWave,title:director.title,detail:director.detail});
          screenShakeRef.current=Math.max(screenShakeRef.current,nextWave===3?8:4);
          audioRef.current.duckMusic(nextWave===3?1.0:.55);
          scoreStateRef.current=nextWave===3?'heavy_risk':'pressure';
          playScore(scoreStateRef.current);
        }

        if (nextWave >= 3) {
          if (!wave2ShopTriggeredRef.current && engine.state.phase === 'playing') {
            wave2ShopTriggeredRef.current = true;
            engine.state.psiCredits += 180;
            if(saveMetaProgress(permanentUpgrades,settlePatrolCredits(creditsRef.current,180,0)))transferredSessionCreditsRef.current+=180;
            setWaveSupplyNotice({ wave: 2, credits: 180 });
            engine.setPaused(true);
            keysRef.current={};touchVectorRef.current={x:0,y:0};
            setPhase('paused');setContainerShopWave(2);setAvailableContainerShopWave(null);setShowContainerShop(true);
            audioRef.current.playRecordedEffect('ui_equip');
          }
        } else if (nextWave >= 2) {
          if (!wave1ShopTriggeredRef.current && engine.state.phase === 'playing') {
            wave1ShopTriggeredRef.current = true;
            engine.state.psiCredits += 120;
            if(saveMetaProgress(permanentUpgrades,settlePatrolCredits(creditsRef.current,120,0)))transferredSessionCreditsRef.current+=120;
            setWaveSupplyNotice({ wave: 1, credits: 120 });
            engine.setPaused(true);
            keysRef.current={};touchVectorRef.current={x:0,y:0};
            setPhase('paused');setContainerShopWave(1);setAvailableContainerShopWave(null);setShowContainerShop(true);
            audioRef.current.playRecordedEffect('ui_equip');
          }
        }

        // The final boss belongs to Wave 3. Extraction begins only after that boss is
        // actually neutralized, so a high-damage build cannot skip the three-wave arc.
        if (engine.state.phase === 'playing' && engine.state.stageBossNeutralized && engine.state.gameTime >= flowTiming.wave3At && !extractionTriggeredRef.current && !extractionCompletedRef.current) {
          if (engine.beginExtraction(flowTiming.extractionHold)) {
            extractionTriggeredRef.current = true;
            const extraction = engine.state.extractionPhase!;
            extractionTimerRef.current = extraction.countdown;
            setExtractionState({ active: true, countdown: Math.ceil(extraction.countdown), playerInside: false, status: 'inbound' });
            screenShakeRef.current = 14;
            spawnShockwave(extraction.x, extraction.y, '#10b981', 140, 5, 0.7);
            spawnFloating(extraction.x, extraction.y - 40, extractionText.arrivalToast, '#10b981', true);
            playSfx('boss_alarm');
          }
        }

        // Extraction is an active final objective: the hold timer advances only while
        // the player is physically inside the rendezvous zone.
        if (extractionTriggeredRef.current && !extractionCompletedRef.current && engine.state.extractionPhase) {
          const completed = engine.tickExtraction(dt);
          const extraction = engine.state.extractionPhase;
          extractionTimerRef.current = extraction.countdown;
          setExtractionState({
            active: !completed && extraction.status !== 'secured',
            countdown: Math.ceil(extraction.countdown),
            playerInside: extraction.playerInside,
            status: extraction.status,
          });

          if (completed) {
            extractionCompletedRef.current = true;
            const lzX = extraction.x;
            const lzY = extraction.y;
            // Green flare burst & victory transition
            spawnParticles(lzX, lzY, '#10b981', 70, 200, 5.5);
            spawnParticles(lzX, lzY, '#ffffff', 25, 240, 3.5);
            spawnShockwave(lzX, lzY, '#34d399', 180, 6, 0.9);
            spawnFloating(lzX, lzY - 50, extractionText.securedToast, '#10b981', true);
            audioRef.current.playRecordedEffect('target_controlled', { x: lzX, y: lzY });
          }
        }

        const incidentSecured=audioRef.current.playEncounterPhase(engine.state.bossEncounter,engine.state.phase==='playing',engine);
        const directorObscured=ultimateSourceObscured(engine.state.directorCutinPhase);
        projectileFeedbackRef.current.advance(dt,directorObscured);
        if(directorWasObscured&&!directorObscured&&engine.state.directorCutinPhase==='invert')motions.act(engine.state.player,engine.state.playerMotionTime??engine.state.gameTime,'ultimate');
        directorWasObscured=directorObscured;
        bossDirection.observe(engine.state);
        const encounter=ACCOUNTABILITY_CASES.find(row=>row.stage===engine.state.stageId);
        const ledger=accountabilityRef.current;
        if(encounter&&engine.state.gameTime>=2&&!storyRadioRef.current.has(engine)){storyRadioRef.current.add(engine);audioRef.current.playDecisionCue('evidence');audioRef.current.duckMusic(.8);}
        if(encounter&&engine.state.phase==='playing'&&engine.state.gameTime>=8&&ledger.access==='active'&&!ledger.decisions.some(d=>d.caseId===encounter.id)) {
          engine.setPaused(true);keysRef.current={};touchVectorRef.current={x:0,y:0};
          setAccountabilityCase(encounter);setPhase('paused');
        }
        projectileEvents=engine.drainProjectileFeedback();
        materialResolutionRef.current.advance(dt);
        materialResolutionRef.current.observe(projectileEvents,engine.state.lastKilledEvents??[],kill=>{
          if(!kill.id)return undefined;
          const stage=engine.state.stage,assets=spritesRef.current;
          const h:Hazard={...kill,id:kill.id,hp:0,maxHp:1,speed:0,radius:kill.radius??18,damage:0,expValue:0,isStageBoss:kill.boss};
          const art=industrialHazardArtwork(assets.industrialHazards,h,stageGroundUri(stage.id),stage.theme,0,assets.carrierBoss,assets.materialBosses,assets.stageThreats,stage.stageNumber,workfaceArtRef.current?.get(stage.stageNumber));
          if(!art?.source)return undefined;
          const facing=h.type==='RUNAWAY_CART'&&(h.motion?.directionX??0)<0?-1:1;
          return {image:art.source,cell:art.sourceCell,size:art.size,facing:h.type==='RUNAWAY_CART'?(art.useThreat?-facing:facing):1,y:art.placement.y,action:art.action};
        });
        const equippedNow=engine.state.premiumGear?.equipped??[];
        groundContactRef.current.observe(engine.state,projectileEvents,engine.state.projectiles.length>90);
        dispatchTrailRef.current.observe(engine.state,engine.state.projectiles.length>90);
        recoveryFlowRef.current.observe(engine.state);
        direction.ingest(projectileEvents,equippedNow,engine.state.player,engine.state.projectiles.length>90);
        const accentedContacts=selectImpactAccents(projectileEvents,engine.state.player,engine.state.projectiles.length>90);
        for(const event of projectileEvents){
          const attackMotion=projectileAttackMotion(event.kind);
          if(event.phase==='launch'&&attackMotion&&Math.hypot(event.x-engine.state.player.x,event.y-engine.state.player.y)<60)motions.act(engine.state.player,engine.state.playerMotionTime??engine.state.gameTime,attackMotion,event.angle);
          audioRef.current.playEquipmentFeedback(event,engine.state.player,engine.state.projectiles.length>90,equippedNow);

          // Budget confirmed contacts while preserving each weapon's material identity.
          if (accentedContacts.has(event)&&!event.species) {
            if (event.kind === 'hydraulic_wave') {
              spawnParticles(event.x, event.y, '#38bdf8', 14, 130, 4.0); // High-pressure hydraulic spray
              spawnShockwave(event.x, event.y, '#0284c7', 75, 4.5, 0.35);
            } else if (event.kind === 'emp_pulse' || event.kind === 'plasma_arc') {
              spawnParticles(event.x, event.y, '#a78bfa', 12, 115, 3.2); // Electric plasma sparks
              spawnShockwave(event.x, event.y, '#c084fc', 65, 3.8, 0.32);
            } else if (event.kind === 'grout_slug') {
              spawnParticles(event.x, event.y, '#cbd5e1', 8, 82, 3.0); // Mortar chip burst
              spawnParticles(event.x, event.y, '#64748b', 5, 58, 2.2);
            } else if (event.actorKind === 'RUNAWAY_CART' || event.actorKind === 'FALLING_DEBRIS') {
              spawnParticles(event.x, event.y, '#f97316', 7, 95, 2.6); // Industrial fragments
              spawnShockwave(event.x, event.y, '#ea580c', 42, 2.5, 0.22);
            } else {
              spawnParticles(event.x, event.y, '#94a3b8', 4, 60, 2.0); // Steel/concrete contact dust
            }
            if (event.critical) {
              spawnParticles(event.x, event.y, cinematicLook(event.kind,5,equippedNow).color, 6, 100, 2.3);
            }
          }
        }
        const scoreEncounter=engine.state.bossEncounter?.phase;
        if (engine.state.phase==='playing' && (wallTime >= scoreCheckRef.current || scoreEncounter!==scoreEncounterRef.current)) {
          scoreEncounterRef.current=scoreEncounter;
          scoreCheckRef.current = wallTime + 1000;
          const live = engine.state.hazards.filter(h => h.hp > 0);
          const next = selectPatrolScore(engine.state.player.hp / engine.state.player.maxHp, live.length, live.some(h => h.isStageBoss), scoreStateRef.current,scoreEncounter);
          scoreStateRef.current = next;
          playScore(next);
        }
        const events = engine.drainAudioEvents();
        const remainingThreats=engine.state.hazards.filter(h=>h.hp>0).length
          +engine.state.interactiveHazards.filter(h=>h.state==='warning'||h.state==='active').length
          +(engine.state.signatureEvent&&engine.state.signatureEvent.phase!=='resolved'?1:0)
          +(engine.state.bossAlertTimer>0||engine.state.directorCutinPhase!=='none'?1:0);
        const settled=pleasureRef.current.observe(events,engine.state.lastKilledEvents??[],remainingThreats,engine.state.gameTime);
        if(settled){
          audioRef.current.playRecordedEffect('impact_finisher',undefined,engine.state.player);
          audioRef.current.duckMusic(.35);
        }
        const gathered=pleasureRef.current.update(dt,engine.state.gameTime);
        if(gathered){
          playSfx('pickup',engine.state.player);
          if(gathered>1)spawnFloating(engine.state.player.x,engine.state.player.y-42,pleasureText.collected.replace('{count}',String(gathered)),'#78e8d5');
        }
        const audible = new Set<string>();
        for (const event of events) {
          if(event.type==='pickup'&&event.collected)continue;
          if (event.type === 'shoot' || event.type === 'spray' || event.type === 'shout') motions.act(engine.state.player, engine.state.playerMotionTime??engine.state.gameTime,event.type==='shout'?'ultimate':event.type==='spray'?'spray':'shot');
          const cue = event.type === 'control' ? event.outcome === 'boss' ? 'control_heavy' : 'control' : event.type;
          if (event.type === 'control' && event.x !== undefined && event.y !== undefined) {
            const boss=event.outcome==='boss',critical=event.outcome==='critical',duration=boss?.45:critical?.22:.12;
            impactFeedbackRef.current.push({x:event.x,y:event.y,life:duration,duration,boss,critical,worker:event.actorKind==='UNHELMETED'});
            if(impactFeedbackRef.current.length>24)impactFeedbackRef.current.shift();
            if(boss){screenShakeRef.current=4;audioRef.current.duckMusic();}
          }
          // Equipment facts own their synchronized sound; retain other gameplay cues.
          if ((event.type==='shoot'||event.type==='spray'||event.type==='laser')&&projectileEvents.some(e=>e.phase==='launch'))continue;
          if (event.type==='impact'&&projectileEvents.some(e=>e.phase==='impact'))continue;
          // Coalesce dense events per rendered batch. Engine event IDs remain unique.
          if (!audible.has(cue)) {
            audible.add(cue);
            const position=event.x===undefined||event.y===undefined?undefined:{x:event.x,y:event.y};
            const controlled=cue==='control'&&event.actorKind!=='UNHELMETED'&&audioRef.current.playRecordedEffect('target_controlled',position,engine.state.player);
            if(!controlled&&!(cue==='control_heavy'&&incidentSecured))playSfx(cue,position);
          }
          if (event.type === 'boss_alarm' || event.type === 'shout') audioRef.current.duckMusic();
        }

        // Check state changes
        if (engine.state.hazardsNeutralized > prevNeutralized) {
          const diff = engine.state.hazardsNeutralized - prevNeutralized;
          prevNeutralized = engine.state.hazardsNeutralized;
          setKills(prevNeutralized);

          // Process kill events (Golden helmet snap, approved stamp, boss defeat)
          const killEvents = engine.state.lastKilledEvents || [];
          for (const ev of killEvents) {
            if (ev.type === 'UNHELMETED') {
              spawnHelmetSnap(ev.x, ev.y);
              spawnApprovedStamp(ev.x, ev.y);
              spawnParticles(ev.x, ev.y - 20, '#10b981', 8, 65, 3.5);
              if(!gate)spawnFloating(ev.x, ev.y - 35, combatText.worker_resolved, '#10b981');
            } else if (ev.type === 'CRANE_BOSS') {
              screenShakeRef.current = 6;
              spawnParticles(ev.x, ev.y, '#f59e0b', 18, 140, 4);
              spawnShockwave(ev.x, ev.y, '#fbbf24', 120, 6, 0.6);
              spawnFloating(ev.x, ev.y - 50, combatText.lifting_resolved, '#fbbf24', true);
            }
          }

          // Combo Juice Feedback
          const currentCombo = engine.state.comboCount;
          setCombo(currentCombo);
          if (currentCombo >= 2) {
            if (currentCombo % 5 === 0) {
              screenShakeRef.current = 3;
            }
          }

          if(!settled)spawnParticles(engine.state.player.x, engine.state.player.y, '#38bdf8', Math.min(16,diff * 5), 80);
        }
        if (engine.state.comboCount !== combo) {
          setCombo(engine.state.comboCount);
        }

        if (engine.state.player.hp < prevHp) {

          screenShakeRef.current = 14;
          damageFlashRef.current = 0.45; // Red damage vignette flash
          spawnFloating(engine.state.player.x, engine.state.player.y - 25, `-${Math.round(prevHp - engine.state.player.hp)}`, '#ef4444', false, true);
          spawnParticles(engine.state.player.x, engine.state.player.y, '#ef4444', 16, 120);
          prevHp = engine.state.player.hp;
        } else if (engine.state.player.hp > prevHp) {
          prevHp = engine.state.player.hp;
        }
        if (engine.state.level > prevLevel) {

          spawnParticles(engine.state.player.x, engine.state.player.y, '#fbbf24', 20, 140);
          prevLevel = engine.state.level;
        }

        // Render physics at RAF cadence; mirrors update at 12Hz or immediately on phase change.
        if (wallTime - lastHudTime >= 1000 / (budget.level==='low'?6:10) || engine.state.phase !== 'playing') {
        lastHudTime = wallTime;
        // Extraction and equipment rewards can change the score without a kill.
        setScore(engine.state.score);
        setAutomaticQuality(previous=>previous===budget.level?previous:budget.level);
        setHp(Math.round(engine.state.player.hp));
        const damage = engine.state.lastDamage;
        setLastDamage(previous => previous?.source === damage?.source && previous?.amount === damage?.amount && Boolean(previous && previous.remaining > 0) === Boolean(damage && damage.remaining > 0) ? previous : damage ? { ...damage } : undefined);
        setMissionProgress(previous => previous.every((goal, i) => goal.currentValue === engine.state.stage.starChallenges[i]!.currentValue && goal.isCompleted === engine.state.stage.starChallenges[i]!.isCompleted) ? previous : engine.state.stage.starChallenges.map(goal => ({ ...goal })));
        setMaxHp(engine.state.player.maxHp);
        setExp(engine.state.currentExp);
        setNextExp(engine.state.nextLevelExp);
        setLevel(engine.state.level);
        setGameTime(Math.floor(engine.state.gameTime));
        setUltimateCharge(Math.floor(engine.state.ultimateCharge));
        setUltimateMaxCharge(engine.state.maxUltimateCharge);
        setDirectorCutinPhase(engine.state.directorCutinPhase);
        setEvolutionBanner(engine.state.evolutionBanner ?? null);
        setBossAlert(engine.state.bossName);
        setSignatureEvent(previous => previous?.id===engine.state.signatureEvent?.id && previous?.phase===engine.state.signatureEvent?.phase && previous?.remaining===engine.state.signatureEvent?.remaining
          ? previous : engine.state.signatureEvent ? {...engine.state.signatureEvent,positions:engine.state.signatureEvent.positions.map(point=>({...point}))} : undefined);
        setSignatureCounterplay(previous => previous?.eventId===engine.state.signatureCounterplay?.eventId && previous?.kind===engine.state.signatureCounterplay?.kind && previous?.remaining===engine.state.signatureCounterplay?.remaining
          ? previous : engine.state.signatureCounterplay ? {...engine.state.signatureCounterplay} : undefined);
        setSignatureCounterplayBuffs(engine.state.signatureCounterplayBuffs?{...engine.state.signatureCounterplayBuffs}:undefined);
        setSignatureMastery(engine.state.signatureMastery?{
          ...engine.state.signatureMastery,
          perfectEvents:[...engine.state.signatureMastery.perfectEvents],
          notice:engine.state.signatureMastery.notice?{...engine.state.signatureMastery.notice}:undefined,
        }:undefined);
        if(engine.state.stageId==='stage_14'){
          if(engine.state.hazards.some(h=>h.isStageBoss&&h.bossGameplay?.gangform))recordEncounterIntel('watch','stage_14','observed');
          if(engine.state.stageBossNeutralized)recordEncounterIntel('watch','stage_14','verified');
        }
        setBossSecured(engine.state.bossEncounter?.phase==='secured');
        setEncounterRemaining(Math.ceil((engine.state.bossEncounter?.remaining??0)*10)/10);
        const designatedBoss = engine.state.hazards.find(h => h.isStageBoss && h.hp > 0);
        setBossBeat(designatedBoss?`${designatedBoss.id}:${designatedBoss.bossPhase??1}:${designatedBoss.motion?.phase??'approach'}:${bossCoreStatus(designatedBoss,engine.state.difficulty)}:${bossCombatReadout(designatedBoss)}`:'');
        setBossRisk(designatedBoss ? Math.max(0, Math.ceil(designatedBoss.hp / designatedBoss.maxHp * 100)) : null);
        }

        const currentPhase = engine.state.phase as SurvivorsGameState['phase'];
        if (currentPhase !== 'playing') {
          setPhase(currentPhase);
          if (currentPhase === 'levelup') {
            setPerkOptions(engine.state.perkOptions);
            setRerollsLeft(engine.state.rerollsLeft);
          }
          if ((currentPhase === 'victory' || currentPhase === 'defeat') && !rewardedRef.current.has(engine)) {
            rewardedRef.current.add(engine);
            const handoff=operationHandoff(engine.state);if(handoff)saveOperationHandoff(handoff);
            // Save earned credits & Field Guide Points
            settleRun(engine);
            try {
              const earnedFg = Math.max(1, Math.floor(engine.state.hazardsNeutralized / 8)) + (currentPhase === 'victory' ? 5 : 0);
              const currentFg = safeNumber(localStorage.getItem(STORAGE_KEY_FG_POINTS));
              localStorage.setItem(STORAGE_KEY_FG_POINTS, String(currentFg + earnedFg));
            } catch {
              // ignore
            }

            if (currentPhase === 'victory') {
              try {localStorage.setItem(LAST_PATROL_STAGE_KEY,nextPreparedPatrolStage(engine.state.stageId));}catch{/* Result remains available without storage. */}
              const nextGrowth=recordPatrolClear(growthRef.current,engine.state);
              growthRef.current=nextGrowth;setGrowthRecords(nextGrowth);persistGrowth(nextGrowth);
              // Unlock next stage in order
              const stageOrder = STAGE_IDS;
              const currentIdx = stageOrder.indexOf(engine.state.stageId);
              if (currentIdx !== -1 && currentIdx < stageOrder.length - 1) {
                const nextStageId = stageOrder[currentIdx + 1];
                if (nextStageId) {
                  setUnlockedStages(prev => {
                    if (!prev.includes(nextStageId)) {
                      const updated = [...prev, nextStageId];
                      try {
                        localStorage.setItem(STORAGE_KEY_UNLOCKED_STAGES, JSON.stringify(updated));
                      } catch {
                        // ignore
                      }
                      return updated;
                    }
                    return prev;
                  });
                }
              }

              // Save star challenges
              setStageStars(prev => {
                const current = prev[engine.state.stageId] || [false, false, false];
                const earned = engine.state.starsEarned;
                const merged = [
                  current[0] || earned[0],
                  current[1] || earned[1],
                  current[2] || earned[2],
                ];
                const updated = { ...prev, [engine.state.stageId]: merged };
                try {
                  localStorage.setItem(STORAGE_KEY_STAGE_STARS, JSON.stringify(updated));
                } catch {
                  // ignore
                }
                return updated;
              });
            }
          }
        }
      }

      // Freeze presentation on pause, choices and results, including a phase changed this update.
      const voice = playerVoice.observe(engine.state);
      if (!['playing', 'victory', 'ready'].includes(engine.state.phase) || engine.state.directorCutinPhase !== 'none') audioRef.current.cancelPlayerVoice();
      if (voice) void audioRef.current.playPlayerVoice(voice.cue, voice.priority, voice.expires, voice.variant);
      if(engine.state.phase!=='playing')dt=0;

      // High-DPI Resolution & Mobile Resize
      const displayW = viewportRef.current.width || window.innerWidth;
      const displayH = viewportRef.current.height || window.innerHeight;
      const dpr = Math.min(budget.pixelRatio(window.devicePixelRatio || 1,displayW,displayH),GRAPHICS_PROFILES[getGraphicsMode()].pixelRatio);

      const hudDpr=gate?Math.min(dpr*(budget.level==='low'?1.1:1.52),Math.sqrt(3100000/(displayW*displayH))):dpr;
      const targetCanvasW = Math.floor(displayW * hudDpr);
      const targetCanvasH = Math.floor(displayH * hudDpr);

      if (canvas.width !== targetCanvasW || canvas.height !== targetCanvasH) {
        canvas.width = targetCanvasW;
        canvas.height = targetCanvasH;
      }

      const { player, hazards, projectiles, drops, activePerks } = engine.state;
      const visualBudget=survivorsVisualBudget(getGraphicsMode(),budget.level,hazards.length,projectiles.length,reducedMotionRef.current);
      const trackedPose = motions.sample(player, player.x, player.y, engine.state.playerMotionTime??engine.state.gameTime, player.hp);
      const actor=spritesRef.current.characterMaps[engine.state.characterId];
      const checkDanger=player.hp<=player.maxHp*.4||hazards.some(h=>h.hp>0&&Math.hypot(h.x-player.x,h.y-player.y)<420)
        ||engine.state.bossAlertTimer>0||Boolean(engine.state.signatureEvent&&engine.state.signatureEvent.phase!=='resolved')
        ||engine.state.directorCutinPhase!=='none'||engine.state.interactiveHazards.some(h=>(h.state==='active'||h.state==='warning')&&Math.hypot(h.x-player.x,h.y-player.y)<420);
      const equipmentCheck=equipmentCheckRef.current.sample({clock:engine.state.gameTime,phase:engine.state.phase,moving:trackedPose.moving,action:trackedPose.action,reaction:trackedPose.reaction,danger:checkDanger,reduced:reducedMotionRef.current,player:engine.state.characterId==='player'});
      const playerPose = {...trackedPose,equipmentCheck,directional:actor?isDirectionalActor(actor):false,...(reducedMotionRef.current?{action:0,actionProgress:0,reaction:0,equipmentCheck:0}: {})};
      radioProjectionRef.current.observe(engine.state,projectileEvents,radioToolOffset(engine.state,actor,74,playerPose));
      projectileFeedbackRef.current.ingest(projectileEvents.map(event=>radioProjectionRef.current.feedback(event)),
        projectiles.length>90,engine.state.premiumGear?.equipped??[]);

      if(engine.state.phase==='playing'&&direction.footstep(playerPose.travel,playerPose.moving))audioRef.current.playFootstep(playerPose.speed>145);

      // Screen Shake: Controlled, tactile feedback without visual dizziness
      let shakeX = 0;
      let shakeY = 0;
      if (screenShakeRef.current > 0 && !reducedMotionRef.current && display.shake) {
        const clampedShake = Math.min(8.0, screenShakeRef.current * 0.35);
        shakeX = Math.round((Math.sin(engine.state.gameTime * 71) * 0.5) * clampedShake * 2*feelSettingsRef.current.shake);
        shakeY = Math.round((Math.sin(engine.state.gameTime * 93 + 1.4) * 0.5) * clampedShake * 2*feelSettingsRef.current.shake);


      }

      screenShakeRef.current=decayDisplayEffect(screenShakeRef.current,dt,35,!reducedMotionRef.current&&display.shake);

      // Responsive Portrait / Landscape Zoom Factor

      // Signature events apply a brief, controlled push-in instead of a disorienting hard cut.
      const stage = engine.state.stage;
      const nightGate = !!engine.state.relay && stage.id==='stage_01';
      const fullGround=spritesRef.current.stageFloors[nightGate ? NIGHT_GATE : stageGroundUri(stage.id)];
      if(!gate&&gateModule.current&&engine.state.phase!=='ready'&&fullGround?.naturalWidth){
        try{
          gate=gateModule.current.createGate(west,engine.state,fullGround);
          if(!gate)useBasicView();
        }catch(error){console.warn('West Gate WebGL',error);useBasicView()}
      }
      const flyIn=gate&&!reducedMotionRef.current&&display.view!=='wide'?Math.min(1,Math.max(0,(2.2-engine.state.gameTime)/1.85)):0;
      const opening=flyIn*flyIn*(3-2*flyIn);
      const compactLandscape=displayH<=480&&displayW>displayH;
      const framing=gate&&display.view!=='wide'?(displayW>displayH?1.53:1.03)+opening*(compactLandscape?1.22:displayW>displayH?1.78:1.08):1;
      const baseZoom = framing*displayViewZoom(survivorsViewportZoom(displayW,displayH,WORLD_WIDTH,WORLD_HEIGHT),displayW,displayH,WORLD_WIDTH,WORLD_HEIGHT,display.view)*(display.view==='wide'?1:1.055);
      const pressure=signaturePressureRef.current;
      signaturePressureRef.current=Math.max(0,pressure-dt*1.55);
      const renderZoom=baseZoom*(1+(reducedMotionRef.current||!display.shake?0:pressure*.018));
      const optics=gate?.projection(displayW,displayH,opening);
      const scaleX=optics?.width??1,scaleY=optics?.height??1;
      const visibleW=displayW/renderZoom,visibleH=displayH/renderZoom;
      const viewW=visibleW*scaleX,viewH=visibleH*scaleY;

      // CAMERA FOLLOW (Pixel-snapped integer positioning to eliminate fractional jitter/shimmer)
      const camera=survivorsCamera(player,visibleW,visibleH,WORLD_WIDTH,WORLD_HEIGHT,baseZoom);
      if(optics){
        camera.x-=(viewW-visibleW)/2;
        camera.y-=(viewH-visibleH)/2+Math.min(40,visibleH*.08);
        if(compactLandscape)camera.y-=visibleH*.24*opening;
        canvas.style.transform=optics.transform;
      }
      const kick=direction.camera(reducedMotionRef.current||!display.shake);
      const camX = camera.x + shakeX + kick.x*feelSettingsRef.current.shake;
      const camY = camera.y + shakeY + kick.y*feelSettingsRef.current.shake;


      if(gate){
        try{
          if(!gate.draw({x:camX+(viewW-visibleW)/2,y:camY+(viewH-visibleH)/2,w:visibleW,h:visibleH,pixelsX:Math.floor(displayW*dpr),pixelsY:Math.floor(displayH*dpr),
            moving:playerPose.moving,intro:opening,events:projectileEvents,flash:display.flash,dt,lighting:display.lighting,
            reduced:reducedMotionRef.current,particles:budget.particleFraction,low:budget.level==='low'}))useBasicView();
        }catch(error){console.warn('West Gate frame',error);useBasicView()}
      }
      if(gate&&west.hidden){
        west.hidden=false;canvas.style.backgroundColor='transparent';canvas.dataset.renderer='webgl2';canvas.dataset.worldStage=stage.id;canvas.dataset.worldGround=fullGround!.src;
      }
      // Reset transform to identity and clear screen to guarantee zero cumulative matrix drift
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.save();
      ctx.scale(hudDpr * renderZoom/scaleX, hudDpr * renderZoom/scaleY);

      // The shout keeps its local combat effects; the workface stays visible.
      if(!gate){ctx.fillStyle = '#0a0e13';ctx.fillRect(0, 0, viewW, viewH);}

      // Translate view to camera
      ctx.translate(-camX, -camY);

      // 1. RENDER WORLD FLOOR (Authentic Heavy Civil Engineering 2.5D Foundation Slab)
      const workfaceAtlas=workfaceArtRef.current?.get(stage.stageNumber);
      const workfaceReady=workfaceAtlas?.naturalWidth?'ready':'loading';
      if(containerRef.current&&containerRef.current.dataset.workfaceStage!==String(stage.stageNumber))containerRef.current.dataset.workfaceStage=String(stage.stageNumber);
      if(containerRef.current&&containerRef.current.dataset.workfaceArt!==workfaceReady)containerRef.current.dataset.workfaceArt=workfaceReady;
      if(!gate){
      ctx.fillStyle = stage?.floorColor || '#0f141c';
      ctx.fillRect(-camera.marginX-4, -camera.marginY-4, WORLD_WIDTH+camera.marginX*2+8, WORLD_HEIGHT+camera.marginY*2+8);

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      const groundV2 = spritesRef.current.groundV2;
      const processGround = spritesRef.current.groundAtlasV2;
      const useGroundArt = stage.id === 'stage_01' ? Boolean(groundV2?.naturalWidth) : Boolean(processGround?.naturalWidth);
      const excavationGround = spritesRef.current.excavationGround;
      // Scenic surround only: the original floor and boundary paint stay at exact world coordinates.
      const surround=fullGround?.naturalWidth?fullGround:excavationGround?.naturalWidth?excavationGround:groundV2;
      if(surround?.naturalWidth)ctx.drawImage(surround,-camera.marginX-4,-camera.marginY-4,WORLD_WIDTH+camera.marginX*2+8,WORLD_HEIGHT+camera.marginY*2+8);
      if(fullGround?.naturalWidth) {
        if(display.lighting)drawGradedWorkfaceFloor(ctx,fullGround,stage.id,budget.level);
        else ctx.drawImage(fullGround,0,0,WORLD_WIDTH,WORLD_HEIGHT);
        ctx.fillStyle=stage.ambientColor;ctx.fillRect(0,0,WORLD_WIDTH,WORLD_HEIGHT);
      } else if (['stage_02', 'stage_06'].includes(stage.id) && excavationGround?.naturalWidth) {
        ctx.drawImage(excavationGround, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      } else if (stage.id !== 'stage_01' && processGround?.naturalWidth) {
        const tile = ['stage_02', 'stage_06'].includes(stage.id) ? 0
          : ['stage_03', 'stage_04', 'stage_08'].includes(stage.id) ? 1
          : stage.id === 'stage_07' ? 2 : 3;
        const tileW = processGround.naturalWidth / 2;
        const tileH = processGround.naturalHeight / 2;
        ctx.drawImage(processGround, (tile % 2) * tileW, Math.floor(tile / 2) * tileH, tileW, tileH, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);
        ctx.fillStyle = stage.ambientColor;
        ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      } else if (useGroundArt && groundV2) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(groundV2, 0, 0, WORLD_WIDTH, WORLD_HEIGHT);
      }
      if (!fullGround?.naturalWidth && !useGroundArt && !excavationGround?.naturalWidth) {
      // Concrete slabs & 45-degree Isometric Foundation Grid
      const isoStep = 96;
      ctx.strokeStyle = stage?.gridColor || 'rgba(148, 163, 184, 0.09)';
      ctx.lineWidth = 1.4;

      // Diagonal family 1: / (slope +1, y - x = c)
      const minC1 = -WORLD_WIDTH;
      const maxC1 = WORLD_HEIGHT;
      for (let c = Math.floor(minC1 / isoStep) * isoStep; c <= maxC1; c += isoStep) {
        const x1 = Math.max(0, -c);
        const y1 = x1 + c;
        const x2 = Math.min(WORLD_WIDTH, WORLD_HEIGHT - c);
        const y2 = x2 + c;
        if (x1 < x2) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }

      // Diagonal family 2: \ (slope -1, y + x = c)
      const maxC2 = WORLD_WIDTH + WORLD_HEIGHT;
      for (let c = 0; c <= maxC2; c += isoStep) {
        const x1 = Math.max(0, c - WORLD_HEIGHT);
        const y1 = c - x1;
        const x2 = Math.min(WORLD_WIDTH, c);
        const y2 = c - x2;
        if (x1 < x2) {
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      }

      // 45-degree Diamond Rebar Anchor Plates at diagonal intersections
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      const nodeStep = isoStep * 2;
      for (let nx = 0; nx < WORLD_WIDTH; nx += nodeStep) {
        for (let ny = 0; ny < WORLD_HEIGHT; ny += nodeStep) {
          ctx.beginPath();
          ctx.moveTo(nx, ny - 3.5);
          ctx.lineTo(nx + 3.5, ny);
          ctx.lineTo(nx, ny + 3.5);
          ctx.lineTo(nx - 3.5, ny);
          ctx.closePath();
          ctx.fill();
        }
      }

      }

      if(display.lighting)drawWorkfaceDepth(ctx,stage.id,budget.level);
      canvas.dataset.workfaceDepth=display.lighting?stage.id+':'+budget.level:'off';
      if(budget.ambientLighting)drawSceneLighting(ctx, stage, engine.state.interactiveHazards,engine.state.operationControlledZones??[]);
      if (engine.state.relay && display.lighting) drawNightLighting(ctx,engine.state,reducedMotionRef.current,budget.level==='low');
      }
      // Project the live authored pose onto the floor before terrain, actors and warnings.
      const sceneLight=stageActorLight(stage.id);
      const heroSceneLight=sceneLight?actorLocalLight(sceneLight,player,engine.state.interactiveHazards):undefined;
      canvas.dataset.localLightInfluence=String(display.lighting?heroSceneLight?.localInfluence??0:0);
      canvas.dataset.stageLight=sceneLight?stage.id:'';
      canvas.dataset.stageLightColor=sceneLight?.color??'';
      canvas.dataset.heroCastShadow='none';
      if(!gate&&sceneLight&&display.lighting){
        if(actor&&budget.ambientLighting){
          ctx.save();ctx.translate(player.x,player.y);
          drawDirectionalCastShadow(ctx,actor,74,playerPose,heroSceneLight!);ctx.restore();
        } else {
          // Keep one real ground-contact cue even on a hot / low-end Android phone.
          drawEssentialFootShadow(ctx,player.x,player.y);
        }
      }
      drawTerrain(ctx,engine.state.terrain??[],gate?undefined:spritesRef.current.terrain,engine.state.player);
      materialResolutionRef.current.drawGround(ctx);

      groundContactRef.current.draw(ctx,engine.state,spritesRef.current.groundContactAtlas,reducedMotionRef.current,projectiles.length>90,spritesRef.current.shockContactAtlas,spritesRef.current.barrierContactAtlas);
      dispatchTrailRef.current.draw(ctx,engine.state,spritesRef.current.dispatchTrailAtlas,reducedMotionRef.current,projectiles.length>90);
      bossDirection.draw(ctx,engine.state,spritesRef.current.cinematicAtlas,{RUNAWAY_CART:spritesRef.current.carrierBoss,CRANE_BOSS:spritesRef.current.craneBoss,...spritesRef.current.materialBosses},reducedMotionRef.current,projectiles.length>60||hazards.length>45);
      if(!gate&&display.lighting)for (const object of engine.state.interactiveHazards) drawEquipmentCastShadow(ctx, object, sceneLight);

      const tactics=engine.state.fieldTactics;
      for(const line of tactics?.lines ?? []) {
        ctx.save();ctx.strokeStyle='#8dd8cb';ctx.lineWidth=2;ctx.setLineDash([9,6]);
        ctx.beginPath();ctx.arc(line.x,line.y,line.radius,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
        drawProp(ctx,spritesRef.current.itemsAtlas,4,line.x-75,line.y+20,34);
        drawProp(ctx,spritesRef.current.itemsAtlas,4,line.x+75,line.y+20,34);ctx.restore();
      }
      for(const marker of [tactics?.pendingSupport,tactics?.handoff])if(marker) {
        ctx.save();ctx.strokeStyle=marker===tactics?.handoff?'#86efac':'#7dd3fc';ctx.lineWidth=2;
        ctx.beginPath();ctx.ellipse(marker.x,marker.y,marker===tactics?.handoff?72:38,marker===tactics?.handoff?72:18,0,0,Math.PI*2);ctx.stroke();
        ctx.font='bold 11px Pretendard, sans-serif';ctx.textAlign='center';ctx.fillStyle='#e2edf4';
        ctx.fillText(`${marker===tactics?.handoff?tacticsText.hold:tacticsText.support_wait} ${Math.ceil(marker.remaining)}s`,marker.x,marker.y-45);ctx.restore();
      }

      // Designated Green/Yellow Safety Walkway (안전통로: 45도 투시감 강화)
      ctx.save();
      const walkway=safetyWalkway(WORLD_WIDTH,WORLD_HEIGHT);
      const walkW = walkway.width;
      const walkX = walkway.left;
      ctx.fillStyle = gate?'rgba(34, 197, 94, 0.025)':'rgba(34, 197, 94, 0.10)';
      ctx.fillRect(walkX, 0, walkW, WORLD_HEIGHT);

      // Walkway 45-degree hazard stripe markings inside
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.06)';
      ctx.lineWidth = 4;
      for (let sy = -walkW; sy < WORLD_HEIGHT + walkW; sy += 48) {
        ctx.beginPath();
        ctx.moveTo(walkX, sy);
        ctx.lineTo(walkX + walkW, sy + walkW * 0.7);
        ctx.stroke();
      }

      // Walkway borders
      ctx.strokeStyle = 'rgba(34, 197, 94, 0.18)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([14, 10]);
      ctx.beginPath();
      ctx.moveTo(walkX, 0);
      ctx.lineTo(walkX, WORLD_HEIGHT);
      ctx.moveTo(walkX + walkW, 0);
      ctx.lineTo(walkX + walkW, WORLD_HEIGHT);
      ctx.stroke();
      ctx.setLineDash([]);

      // Safety Walkway Stencil Markings
      ctx.font = 'bold 13px Pretendard, sans-serif';
      ctx.fillStyle = 'rgba(34, 197, 94, 0.16)';
      ctx.textAlign = 'center';
      for (let y = 180; y < WORLD_HEIGHT; y += 320) {
        if (y === 180) ctx.fillText(workerRouteText.walkway, walkway.centerX, y);
      }
      ctx.fillStyle='rgba(20,60,40,.8)';ctx.strokeStyle='#76d9a3';ctx.lineWidth=2;
      for(const [y,arrow] of [[96,'↑'],[WORLD_HEIGHT-96,'↓']] as const){
        ctx.fillRect(walkX+6,y-16,walkW-12,30);ctx.strokeRect(walkX+6,y-16,walkW-12,30);
        ctx.fillStyle='#c8ffe2';ctx.fillText(arrow+' '+workerRouteText.exit,walkway.centerX,y+3);ctx.fillStyle='rgba(20,60,40,.8)';
      }
      ctx.restore();

      if (!gate&&stage.id === 'stage_01') drawStageSpatialContext(ctx, engine.state.interactiveHazards);
      if(!gate)drawStageWorkface(ctx, stage.id, engine.state.interactiveHazards);
      if (engine.state.relay) drawRelayStations(ctx,engine.state,reducedMotionRef.current,renderZoom,!!gate);

      const signature=engine.state.signatureEvent;
      if(signature?.phase==='warning'){
        const identity=signatureEventIdentity(signature.id as SignatureEventId);
        const pulse=.55+.35*Math.sin(engine.state.gameTime*(signature.id==='precollapse_signal'?8:13));
        ctx.save();
        ctx.globalAlpha=pulse;
        ctx.lineWidth=signature.severity==='red'?4:3;
        ctx.strokeStyle=identity.accent;
        ctx.fillStyle=signature.id==='gas_bloom'?'rgba(34,197,94,.11)':signature.severity==='red'?'rgba(239,68,68,.09)':'rgba(245,158,11,.08)';
        ctx.setLineDash([12,8]);
        const falling=signature.positions.filter(point=>point.type==='FALLING_DEBRIS');
        if(falling.length>1){
          ctx.beginPath();ctx.moveTo(falling[0]!.x,falling[0]!.y);
          for(const point of falling.slice(1))ctx.lineTo(point.x,point.y);
          ctx.stroke();
        }
        for(const point of signature.positions){
          if(point.type==='RUNAWAY_CART'){
            const fromLeft=point.x<WORLD_WIDTH/2;
            const x=fromLeft?0:WORLD_WIDTH;
            const laneWidth=signature.id==='cart_convoy'?72:56;
            ctx.fillRect(fromLeft?0:WORLD_WIDTH*.58,point.y-laneWidth/2,WORLD_WIDTH*.42,laneWidth);
            ctx.beginPath();ctx.moveTo(x,point.y);ctx.lineTo(WORLD_WIDTH/2,point.y);ctx.stroke();
            if(signature.id==='cart_convoy'||signature.id==='equipment_pincer'){
              for(let streak=0;streak<4;streak++){
                const offset=(streak-1.5)*11;
                ctx.beginPath();ctx.moveTo(fromLeft?20:WORLD_WIDTH-20,point.y+offset);
                ctx.lineTo(fromLeft?WORLD_WIDTH*.38:WORLD_WIDTH*.62,point.y+offset);ctx.stroke();
              }
            }
          } else {
            const radius=point.type==='GAS_LEAK'?(signature.id==='gas_bloom'||signature.id==='precollapse_signal'?108:78):54;
            ctx.beginPath();ctx.arc(point.x,point.y,radius,0,Math.PI*2);ctx.fill();ctx.stroke();
            if(point.type==='FALLING_DEBRIS'){
              ctx.beginPath();ctx.moveTo(point.x-radius-16,point.y);ctx.lineTo(point.x+radius+16,point.y);
              ctx.moveTo(point.x,point.y-radius-16);ctx.lineTo(point.x,point.y+radius+16);ctx.stroke();
            }
          }
        }
        if(signature.id==='lifting_cross'){
          ctx.setLineDash([18,10]);
          ctx.beginPath();ctx.moveTo(310,180);ctx.lineTo(1090,720);ctx.moveTo(1090,180);ctx.lineTo(310,720);ctx.stroke();
        }
        if(signature.id==='debris_corridor'&&falling.length>1){
          ctx.lineWidth=18;ctx.globalAlpha*=.28;ctx.setLineDash([]);
          ctx.beginPath();ctx.moveTo(falling[0]!.x,falling[0]!.y);
          for(const point of falling.slice(1))ctx.lineTo(point.x,point.y);ctx.stroke();
        }
        if(signature.id==='precollapse_signal'){
          ctx.setLineDash([]);
          ctx.globalAlpha=.16+.08*Math.sin(engine.state.gameTime*9);
          ctx.fillStyle='#450a0a';ctx.fillRect(0,0,WORLD_WIDTH,WORLD_HEIGHT);
          ctx.strokeStyle='#fca5a5';ctx.lineWidth=2;
          for(const point of falling){
            ctx.beginPath();ctx.moveTo(point.x,point.y);ctx.lineTo(WORLD_WIDTH/2,WORLD_HEIGHT/2);ctx.stroke();
          }
        }
        ctx.setLineDash([]);
        ctx.restore();
      } else if(signature?.phase==='impact'&&(signature.id==='gas_bloom'||signature.id==='precollapse_signal')){
        ctx.save();
        if(signature.id==='gas_bloom'){
          for(const point of signature.positions.filter(point=>point.type==='GAS_LEAK')){
            const fog=ctx.createRadialGradient(point.x,point.y,18,point.x,point.y,150);
            fog.addColorStop(0,'rgba(34,197,94,.18)');fog.addColorStop(1,'rgba(34,197,94,0)');
            ctx.fillStyle=fog;ctx.beginPath();ctx.arc(point.x,point.y,150,0,Math.PI*2);ctx.fill();
          }
        } else {
          const vignette=ctx.createRadialGradient(WORLD_WIDTH/2,WORLD_HEIGHT/2,220,WORLD_WIDTH/2,WORLD_HEIGHT/2,760);
          vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(69,10,10,.32)');
          ctx.fillStyle=vignette;ctx.fillRect(0,0,WORLD_WIDTH,WORLD_HEIGHT);
        }
        ctx.restore();
      }

      // Short ground-contact strokes at actual impact positions, never fullscreen flashes.
      for(const mark of pleasureRef.current.marks){
        const progress=mark.age/mark.duration;
        ctx.save();ctx.globalAlpha=(1-progress)*.65;ctx.strokeStyle='#78e8d5';ctx.fillStyle='#b9f4dc';ctx.lineWidth=2;
        if(mark.kind==='pickup'){
          if(!reducedMotionRef.current){
            const eased=1-(1-progress)**2,x=mark.x+(player.x-mark.x)*eased,y=mark.y+(player.y-mark.y)*eased;
            ctx.beginPath();ctx.moveTo(x-4,y);ctx.lineTo(x+4,y);ctx.moveTo(x,y-4);ctx.lineTo(x,y+4);ctx.stroke();
          }
        }else if(mark.kind==='safe'){
          const radius=reducedMotionRef.current?16:12+progress*16;
          ctx.beginPath();ctx.ellipse(mark.x,mark.y,radius,radius*.4,0,0,Math.PI*2);ctx.stroke();
          ctx.beginPath();ctx.moveTo(mark.x-5,mark.y);ctx.lineTo(mark.x-1,mark.y+3);ctx.lineTo(mark.x+6,mark.y-4);ctx.stroke();
        }else{
          ctx.font=mark.kind==='finish'?'bold 15px Pretendard, sans-serif':'13px sans-serif';ctx.textAlign='center';
          const label=mark.kind==='finish'?materialFeelText.cleared:pleasureText.group.replace('{count}',String(mark.count));
          const labelY=mark.y-(mark.kind==='finish'?70:44)-(reducedMotionRef.current?0:progress*8);
          ctx.globalAlpha=Math.min(1,(1-progress)*4);ctx.strokeStyle='#10251f';ctx.lineWidth=3;
          ctx.strokeText(label,mark.x,labelY);ctx.fillText(label,mark.x,labelY);
        }
        ctx.restore();
      }
      impactFeedbackRef.current=impactFeedbackRef.current.filter(effect=>{effect.life-=dt;return effect.life>0;});
      if(!reducedMotionRef.current) for(const effect of impactFeedbackRef.current){
        const progress=1-effect.life/effect.duration,radius=(effect.boss?78:effect.critical?26:12)*progress+4;
        ctx.save();ctx.globalAlpha=(1-progress)*.65;ctx.strokeStyle=effect.worker?'#34d399':effect.boss?'#fbbf24':'#7dd3fc';ctx.lineWidth=effect.boss?3:2;
        ctx.beginPath();ctx.ellipse(effect.x,effect.y,radius,radius*.42,0,0,Math.PI*2);ctx.stroke();
        if(effect.critical||effect.boss)for(let i=0;i<4;i++){const a=i*Math.PI/2;ctx.beginPath();ctx.moveTo(effect.x+Math.cos(a)*radius,effect.y+Math.sin(a)*radius*.42);ctx.lineTo(effect.x+Math.cos(a)*(radius+6),effect.y+Math.sin(a)*(radius+6)*.42);ctx.stroke();}
        ctx.restore();
      }

      // Narrative crew marker is a protected reporting location, never a target.
      const fieldCase=ACCOUNTABILITY_CASES.find(row=>row.stage===engine.state.stageId);
      if(fieldCase&&accountabilityRef.current.access==='active'&&!accountabilityRef.current.decisions.some(d=>d.caseId===fieldCase.id)) {
        const marker=engine.state.interactiveHazards.find(h=>h.type==='floodlight_tower');
        if(marker){
          const crewArt=spritesRef.current.workerV2;
          if(crewArt?.naturalWidth){ctx.save();ctx.translate(marker.x+42,marker.y+28);drawGroundedSprite(ctx,crewArt,72,motions.sample(fieldCase,marker.x+42,marker.y+28,engine.state.gameTime));ctx.restore();}
          ctx.save();ctx.strokeStyle='#f3c778';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(marker.x+42,marker.y+28,14,6,0,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#f3c778';ctx.font='13px Pretendard, sans-serif';ctx.textAlign='center';ctx.fillText(accountabilityText.worker,marker.x+42,marker.y-55);ctx.restore();}
      }
      // Resolved workers leave the risk area along the safety corridor.
      const routeLabels: {x:number;y:number}[] = [];
      for (const worker of engine.state.resolvedWorkers ?? []) {
        if(gate){
          ctx.save();ctx.font='bold 11px Pretendard, sans-serif';ctx.fillStyle='#86efac';ctx.textAlign='center';
          const label=worker.route?.waiting?workerRouteText.waiting:worker.route?.phase==='corridor'?workerRouteText.corridor:workerRouteText.approach;
          const x=worker.x,y=worker.y-88;
          const crowded=routeLabels.some(o=>Math.abs(o.x-x)<98&&Math.abs(o.y-y)<17)
            || hazards.some(o=>Math.abs(o.x-x)<90&&Math.abs(o.y-worker.y)<30)
            || (Math.abs(engine.state.player.x-x)<40&&Math.abs(engine.state.player.y-(y+54))<55);
          if(!crowded||worker.route?.waiting){
            const top=crowded?y-21:y;
            ctx.strokeStyle='rgba(3,19,23,.82)';ctx.lineWidth=3;
            ctx.strokeText(label,x,top);ctx.fillText(label,x,top);
            routeLabels.push({x,y:top});
          }
          ctx.restore();continue;
        }
        const sprite = spritesRef.current.mobWorker;
        if (!sprite?.complete || !sprite.naturalWidth) continue;
        ctx.save(); ctx.globalAlpha = Math.min(1, worker.remaining);
        const workerArt = spritesRef.current.workerV2;
        if (workerArt?.naturalWidth) {
          ctx.save(); ctx.translate(worker.x, worker.y);
          drawGroundedSprite(ctx, workerArt, 72, motions.sample(worker, worker.x, worker.y, engine.state.gameTime));
          ctx.restore();
        } else {
          ctx.drawImage(sprite, worker.x - 21, worker.y - 52, 42, 56);
        }
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(worker.x, worker.y - 61, 7, Math.PI, 0); ctx.fill();
        ctx.font = 'bold 10px Pretendard, sans-serif'; ctx.fillStyle = '#86efac'; ctx.textAlign = 'center';
        ctx.fillText(worker.route?.waiting?workerRouteText.waiting:worker.route?.phase==='corridor'?workerRouteText.corridor:workerRouteText.approach, worker.x, worker.y - 65); ctx.restore();
      }

      // RENDER 2.5D APPROVED SAFETY STAMPS ON FLOOR
      const aliveStamps: ApprovedStamp[] = [];
      for (const st of approvedStampsRef.current) {
        st.life -= dt;
        if (st.life > 0) {
          ctx.save();
          ctx.translate(st.x, st.y);
          ctx.scale(1, 0.52); // 2.5D ground projection
          const alpha = Math.min(1.0, st.life / (st.maxLife * 0.4));
          ctx.globalAlpha = alpha;

          // Green safety approval ring
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 24, 0, Math.PI * 2);
          ctx.stroke();

          // Green fill wash
          ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
          ctx.fill();

          // APPROVED stamp text
          ctx.font = 'bold 9px Pretendard, sans-serif';
          ctx.fillStyle = '#10b981';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('APPROVED ✔', 0, 0);
          ctx.restore();
          aliveStamps.push(st);
        }
      }
      approvedStampsRef.current = aliveStamps;

      // RENDER SHOCKWAVE EXPANDING IMPACT RINGS
      const aliveShockwaves: ShockwaveRing[] = [];
      for (const sw of shockwavesRef.current) {
        sw.life -= dt;
        const progress = 1 - (sw.life / sw.maxLife);
        sw.radius = 8 + (sw.maxRadius - 8) * Math.sin(progress * Math.PI / 2);
        if (sw.life > 0) {
          ctx.save();
          ctx.translate(sw.x, sw.y);
          ctx.scale(1, 0.58); // 2.5D ground contact oval
          ctx.strokeStyle = sw.color;
          ctx.lineWidth = Math.max(1, sw.lineWidth * (1 - progress * 0.7));
          ctx.globalAlpha = Math.max(0, (1 - progress) * 0.85);
          ctx.beginPath();
          ctx.arc(0, 0, sw.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
          aliveShockwaves.push(sw);
        }
      }
      shockwavesRef.current = aliveShockwaves;

      // RENDER EXTRACTION LANDING ZONE (LZ) CLIMAX
      if (extractionTriggeredRef.current && !extractionCompletedRef.current) {
        const lzX = WORLD_WIDTH / 2;
        const lzY = WORLD_HEIGHT / 2;
        const lzRadius = 155;
        const playerDist = Math.hypot(player.x - lzX, player.y - lzY);
        const inside = playerDist <= lzRadius;
        const pulse = 1 + Math.sin(time / 200) * 0.06;

        ctx.save();
        ctx.translate(lzX, lzY);
        ctx.scale(1, 0.58); // 2.5D isometric ground projection

        // 1. Glowing ground wash
        const grad = ctx.createRadialGradient(0, 0, 20, 0, 0, lzRadius * pulse);
        grad.addColorStop(0, inside ? 'rgba(16, 185, 129, 0.35)' : 'rgba(245, 158, 11, 0.22)');
        grad.addColorStop(0.65, inside ? 'rgba(16, 185, 129, 0.12)' : 'rgba(245, 158, 11, 0.08)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, lzRadius * pulse, 0, Math.PI * 2);
        ctx.fill();

        // 2. Rotating radar beacon ring
        ctx.strokeStyle = inside ? '#10b981' : '#f59e0b';
        ctx.lineWidth = 4;
        ctx.setLineDash([16, 12]);
        ctx.beginPath();
        ctx.arc(0, 0, lzRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // 3. Rotating crosshair landing beacon
        const beaconAngle = (time / 800) * Math.PI;
        ctx.save();
        ctx.rotate(beaconAngle);
        ctx.strokeStyle = inside ? 'rgba(52, 211, 153, 0.6)' : 'rgba(251, 191, 36, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-lzRadius * 0.9, 0); ctx.lineTo(lzRadius * 0.9, 0);
        ctx.moveTo(0, -lzRadius * 0.9); ctx.lineTo(0, lzRadius * 0.9);
        ctx.stroke();
        ctx.restore();

        // 4. Central Helipad / Landing Pad Markings
        ctx.strokeStyle = inside ? '#34d399' : '#fbbf24';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 48, 0, Math.PI * 2);
        ctx.stroke();
        // Big "H" (Helicopter / Evacuation mark)
        ctx.font = 'bold 36px Pretendard, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = inside ? '#10b981' : '#f59e0b';
        ctx.fillText('H', 0, 0);

        // Status and countdown live in the HUD; keep the landing zone free of duplicate text.
        ctx.restore();

        // 6. Directional navigation pointer if player is outside LZ
        if (!inside) {
          const dirAngle = Math.atan2(lzY - player.y, lzX - player.x);
          ctx.save();
          ctx.translate(player.x, player.y - 20);
          ctx.rotate(dirAngle);
          ctx.fillStyle = '#f59e0b';
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = budget.level==='low'?0:10;
          ctx.beginPath();
          ctx.moveTo(55, 0);
          ctx.lineTo(38, -10);
          ctx.lineTo(42, 0);
          ctx.lineTo(38, 10);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      // STAGE-SPECIFIC ATMOSPHERIC WEATHER & INDUSTRIAL ENVIRONMENT
      if(!gate){
      if (engine.state.stageId === 'stage_02') {
        // High-Rise Core Frame: High-altitude wind gust vapor streaks
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 7; i++) {
          const wx = ((time * 0.18 + i * 280) % (WORLD_WIDTH + 200)) - 100;
          const wy = 120 + i * 160;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx + 110, wy - 18);
          ctx.stroke();
        }
        ctx.restore();
      } else if (engine.state.stageId === 'stage_03') {
        // Tower Crane Lifting Zone: Overhead giant crane boom rotating shadow
        ctx.save();
        const craneAngle = (time / 14000) * Math.PI * 2;
        ctx.translate(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
        ctx.rotate(craneAngle);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
        ctx.fillRect(-18, -600, 36, 1200);
        ctx.fillRect(-40, -40, 80, 80);
        ctx.restore();
      } else if (engine.state.stageId === 'stage_04') {
        // Confined Space Pit: Emergency green exit beacon lights along tunnel perimeter
        ctx.save();
        const greenPulse = (Math.sin(time / 350) + 1) * 0.5;
        ctx.fillStyle = `rgba(16, 185, 129, ${0.15 + greenPulse * 0.2})`;
        for (let x = 120; x < WORLD_WIDTH; x += 240) {
          ctx.beginPath();
          ctx.arc(x, 28, 5 + greenPulse * 3, 0, Math.PI * 2);
          ctx.arc(x, WORLD_HEIGHT - 28, 5 + greenPulse * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (engine.state.stageId === 'stage_05') {
        // Typhoon Night Pour: Torrential diagonal rain streaks and lightning flashes
        ctx.save();
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.26)';
        ctx.lineWidth = 1.2;
        for (let r = 0; r < 45; r++) {
          const rx = ((r * 71 + time * 1.3) % WORLD_WIDTH);
          const ry = ((r * 109 + time * 1.9) % WORLD_HEIGHT);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 15, ry + 22);
          ctx.stroke();
        }
        // Dramatic atmospheric storm lightning flash
        if (Math.sin(time / 1600) > 0.988) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
          ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
        }
        ctx.restore();
      }

      // Perimeter Safety Boundary (45-degree yellow/black hazard chevron barrier)
      ctx.save();
      ctx.lineWidth = 4;
      ctx.globalAlpha = .65;
      ctx.strokeStyle = stage?.borderColor || '#f59e0b';
      ctx.strokeRect(8, 8, WORLD_WIDTH - 16, WORLD_HEIGHT - 16);
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.7)';
      ctx.strokeRect(20, 20, WORLD_WIDTH - 40, WORLD_HEIGHT - 40);
      ctx.restore();

      }
      // 1.5. RENDER STAGE INTERACTIVE HAZARDS
      if (engine.state.interactiveHazards) {
        for (const h of engine.state.interactiveHazards) {
          if (h.state === 'destroyed') continue;

          // A. Floodlight Tower (Safety Light Zone)
          if (h.type === 'floodlight_tower') {
            ctx.save();
            const grad = ctx.createRadialGradient(h.x, h.y, 15, h.x, h.y, h.radius);
            grad.addColorStop(0, 'rgba(251, 191, 36, 0.18)');
            grad.addColorStop(0.6, 'rgba(245, 158, 11, 0.07)');
            grad.addColorStop(1, 'rgba(245, 158, 11, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
            ctx.fill();

            // Light perimeter dashed circle
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
            ctx.lineWidth = 2;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
            ctx.stroke();

            // The authored lamp sprite is depth-sorted with people below.

            // Zone tag
            ctx.font = 'bold 10px Pretendard, sans-serif';
            ctx.fillStyle = '#fbbf24';
            ctx.textAlign = 'center';
            const busyZone=gate&&hazards.some(o=>Math.abs(o.x-h.x)<90&&Math.abs(o.y-h.y)<135);
            if(!busyZone&&opening<.2)ctx.fillText(combatText.light_zone, h.x, h.y - (gate?87:56));
            ctx.restore();
          }

          // B. Slurry Puddle (Mud Drag)
          if (h.type === 'slurry_puddle') {
            ctx.save();
            ctx.fillStyle = 'rgba(68, 50, 32, 0.22)';
            ctx.beginPath();
            ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = 'rgba(160, 110, 60, 0.35)';
            ctx.lineWidth = 3;
            ctx.stroke();

            ctx.font = 'bold 10px Pretendard, sans-serif';
            ctx.fillStyle = '#d97706';
            ctx.textAlign = 'center';
            ctx.fillText(combatText.mud_zone, h.x, h.y);
            ctx.restore();
          }

          // C. Crane Drop Zone (Periodic overhead danger)
          if (h.type === 'crane_drop_zone') {
            ctx.save();
            if (h.state === 'warning') {
              const pulse = (Math.sin(time / 80) + 1) * 0.5;
              ctx.strokeStyle = `rgba(239, 68, 68, ${0.4 + pulse * 0.5})`;
              ctx.lineWidth = 4;
              ctx.setLineDash([12, 8]);
              ctx.beginPath();
              ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
              ctx.stroke();

              ctx.fillStyle = `rgba(239, 68, 68, ${0.12 + pulse * 0.15})`;
              ctx.beginPath();
              ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
              ctx.fill();

              ctx.setLineDash([]);
              ctx.font = 'bold 12px Pretendard, sans-serif';
              ctx.fillStyle = '#ef4444';
              ctx.textAlign = 'center';
              ctx.fillText(`양중 경고 · 통제 필요 ${h.timer.toFixed(1)}s`, h.x, h.y);
            } else if (h.state === 'active') {
              ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
              ctx.beginPath();
              ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = '#334155';
              ctx.fillRect(h.x - 45, h.y - 30, 90, 60);
              ctx.strokeStyle = '#ef4444';
              ctx.lineWidth = 3;
              ctx.strokeRect(h.x - 45, h.y - 30, 90, 60);
              ctx.font = 'bold 11px Pretendard, sans-serif';
              ctx.fillStyle = '#f87171';
              ctx.textAlign = 'center';
              ctx.fillText('위험구역 접근 금지', h.x, h.y + 4);
            } else {
              ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
              ctx.lineWidth = 2;
              ctx.setLineDash([6, 6]);
              ctx.beginPath();
              ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
              ctx.stroke();
              ctx.font = '9px Pretendard, sans-serif';
              ctx.fillStyle = 'rgba(148, 163, 184, 0.4)';
              ctx.textAlign = 'center';
              ctx.fillText(h.state === 'cooldown' ? '작업 정지·구역 통제' : '양중 작업반경', h.x, h.y);
            }
            ctx.restore();
          }

          // D. Isolate flammable storage (legacy type ID retained)
          if (h.type === 'explosive_barrel') {
            ctx.save();
            // Existing material artwork is rendered once in the world depth pass.
            if (h.state === 'active') {
              ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
              ctx.beginPath(); ctx.arc(h.x, h.y, 50, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
              ctx.font = 'bold 11px Pretendard, sans-serif'; ctx.fillStyle = '#86efac'; ctx.textAlign = 'center';
              ctx.fillText('위험원 격리 완료', h.x, h.y - 58);
            } else if (h.state === 'warning') {
              const pulse = (Math.sin(time / 50) + 1) * 0.5;
              ctx.strokeStyle = '#fbbf24';ctx.lineWidth=2;
              ctx.beginPath();
              ctx.arc(h.x, h.y, h.radius + pulse * 4, 0, Math.PI * 2);
              ctx.stroke();

              ctx.font = 'bold 11px Pretendard, sans-serif';
              ctx.fillStyle = '#ffffff';
              ctx.textAlign = 'center';
              ctx.fillText('격리·대피 진행', h.x, h.y - h.radius - 8);
            } else if (h.state === 'idle') {
              const barW = 32;
              const barH = 4;
              const hpRatio = Math.max(0, h.hp / h.maxHp);
              ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
              ctx.fillRect(h.x - barW / 2, h.y - (gate?68:h.radius+8), barW, barH);
              ctx.fillStyle = '#f97316';
              ctx.fillRect(h.x - barW / 2, h.y - (gate?68:h.radius+8), barW * hpRatio, barH);
            }
            ctx.restore();
          }

          // E. Electric Transformer
          if (h.type === 'electric_transformer') {
            ctx.save();
            // Keep state/alerts here; sort the physical equipment sprite below.
            if (h.state === 'active') {
              ctx.strokeStyle = '#86efac'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
              ctx.beginPath(); ctx.arc(h.x, h.y, 200, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
              ctx.font = 'bold 11px Pretendard, sans-serif'; ctx.fillStyle = '#86efac';
              ctx.fillText('전원 차단 · 구역 격리', h.x, h.y - 36);
            }
            ctx.restore();
          }
        }
      }

      if(!gate){
      // 2. DIRECTIONAL 2.5D QUARTER-VIEW FLASHLIGHT CONE (Projected onto 45-degree concrete floor)
      ctx.save();
      ctx.translate(player.x, player.y);
      // Match inspection-beam strength to each workface's existing light/material.
      if(sceneLight)ctx.globalAlpha*=sceneLight.beam;
      ctx.save();
      ctx.scale(1, 0.58); // 45-degree isometric floor plane compression
      ctx.rotate(groundFacingAngle(facingAngle,.58));
      const beamDist = 320;
      const beamHalfAngle = Math.PI / 4.2;
      const beamGrad = ctx.createRadialGradient(16, 0, 8, beamDist, 0, 140);
      beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.48)');
      beamGrad.addColorStop(0.35, 'rgba(253, 224, 71, 0.2)');
      beamGrad.addColorStop(0.75, 'rgba(250, 204, 21, 0.07)');
      beamGrad.addColorStop(1, 'rgba(250, 204, 21, 0)');

      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, beamDist, -beamHalfAngle, beamHalfAngle);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.restore();

      }
      // 3. FLOODLIGHT / TESLA DOME AURA (2.5D Ground Ellipse Projection)
      drawEquipmentAura(ctx,engine.state,reducedMotionRef.current);

      const lightPower=display.flash&&display.lighting
        ? visualBudget.presenceStrength*feelSettingsRef.current.flash*Math.min(1,budget.particleFraction*1.8):0;
      const flightLimit=visualBudget.detailBusy?4:Math.min(26,visualBudget.flights);
      let groundLights=0,airLights=0;
      if(lightPower)equipmentLight(ctx,engine.state,lightPower);

      // 4. RENDER GROUND PROJECTILES (Mist & Traps lying on slab floor)
      for (const p of projectiles) {
        if(lightPower&&groundLights<4&&(p.kind==='extinguisher'||p.kind==='cone_trap')&&
            p.x>camX-50&&p.x<camX+viewW+50&&p.y>camY-50&&p.y<camY+viewH+50){
          weaponFlight(ctx,p,player,engine.state.gameTime,lightPower,!visualBudget.detailBusy,reducedMotionRef.current);groundLights++;
        }
        if (p.kind === 'extinguisher') {
          drawProjectileVfx(ctx,p,activePerks.extinguisher,engine.state.gameTime,reducedMotionRef.current,projectiles.length>90);
        } else if (p.kind === 'cone_trap') {
          ctx.save();
          ctx.translate(p.x, p.y);
          // Ground shadow
          ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
          ctx.beginPath();
          ctx.ellipse(0, 5, 12, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          drawEquipment(ctx,spritesRef.current.equipmentAtlas,'cone_trap',activePerks.cone_trap,0,4,32,spritesRef.current.itemsAtlas);
          ctx.restore();
        }
      }

      // 5. Y-SORTED ENTITY RENDER PIPELINE (Depth Ordering for Drops, Hazards, and Player)
      type EntityItem =
        | { kind: 'drop'; y: number; data: typeof drops[0] }
        | { kind: 'hazard'; y: number; data: typeof hazards[0] }
        | { kind: 'fixture'; y: number; data: typeof engine.state.interactiveHazards[0] }
        | { kind: 'matte'; y: number; data: ReturnType<typeof approvedForegroundMattes>[number] }
        | { kind: 'player'; y: number };

      const entityList: EntityItem[] = [];
      for(const h of hazards)drawGangformPattern(ctx,h,spritesRef.current.industrialHazards);
      for (const d of drops) {
        if(d.x<camX-100||d.x>camX+viewW+100||d.y<camY-100||d.y>camY+viewH+100)continue;
        entityList.push({ kind: 'drop', y: d.y, data: d });
      }
      for (const h of hazards) {
        // Keep warning trajectories even when their source is outside the view.
        if(!h.isStageBoss&&h.type!=='CRANE_BOSS'&&h.motion?.phase!=='warning'&&(h.x<camX-180||h.x>camX+viewW+180||h.y<camY-180||h.y>camY+viewH+180))continue;
        entityList.push({ kind: 'hazard', y: h.y, data: h });
      }
      if(!gate)for (const fixture of engine.state.interactiveHazards) {
        const front=foregroundFixtureSpec(fixture);
        if(!front)continue;
        if(fixture.x<camX-120||fixture.x>camX+viewW+120||front.anchorY<camY-120||front.anchorY>camY+viewH+120)continue;
        entityList.push({kind:'fixture',y:front.anchorY,data:fixture});
      }
      const foregrounds=nightGate||gate ? [] : approvedForegroundMattes(stage.id);
      canvas.dataset.approvedForegroundMattes=String(foregrounds.length);
      canvas.dataset.loadedForegroundMattes=String(foregrounds.filter(matte=>foregroundMatteImagesRef.current[matte.id]?.mask.naturalWidth).length);
      canvas.dataset.drawnForegroundMattes='0';
      for(const matte of foregrounds){
        if(!foregroundMatteImagesRef.current[matte.id]?.mask.naturalWidth)continue;
        if(matte.x+matte.width<camX||matte.x>camX+viewW||matte.y+matte.height<camY||matte.y>camY+viewH)continue;
        entityList.push({kind:'matte',y:matte.feetY,data:matte});
      }
      entityList.push({ kind: 'player', y: player.y });

      // Sort strictly by ground contact feet y-coordinate (ascending)
      entityList.sort((a, b) => a.y - b.y);

      const closestWarning = engine.state.hazards.filter(h => h.motion?.phase === 'warning')
        .reduce<typeof engine.state.hazards[number] | undefined>((closest, h) => {
          const distance = (hazard: typeof h) => (hazard.x - engine.state.player.x) ** 2 + (hazard.y - engine.state.player.y) ** 2;
          return !closest || distance(h) < distance(closest) ? h : closest;
        }, undefined);
      const closestCrane = hazards.filter(h => h.type === 'CRANE_BOSS')
        .sort((a,b) => Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0];
      for (const item of entityList) {
        if (item.kind === 'drop') {
          const drop = item.data;
          ctx.save();ctx.translate(drop.x,drop.y);
          const meta=drop.itemKind?TACTICAL_ITEMS[drop.itemKind]:null;
          const size=drop.itemKind?42:drop.isHeal?34:drop.exp>=8?30:27;
          ctx.fillStyle='rgba(0,0,0,.34)';ctx.beginPath();ctx.ellipse(0,2,size*.32,size*.13,0,0,Math.PI*2);ctx.fill();
          ctx.fillStyle='rgba(8,16,28,.7)';ctx.beginPath();ctx.ellipse(0,3,size*.55,size*.22,0,0,Math.PI*2);ctx.fill();
          ctx.strokeStyle=meta?.color ?? (drop.isHeal?'#34d399':'#7dd3fc');ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,3,size*.55,size*.22,0,0,Math.PI*2);ctx.stroke();
          drawProp(ctx,spritesRef.current.itemsAtlas,meta?.atlasCell ?? (drop.isHeal?1:0),0,1,size);
          if(drop.itemKind){ctx.font='bold 10px Pretendard, sans-serif';ctx.textAlign='center';ctx.fillStyle=meta!.color;ctx.strokeStyle='#111827';ctx.lineWidth=3;ctx.strokeText(itemText[drop.itemKind].name,0,23);ctx.fillText(itemText[drop.itemKind].name,0,23);}
          ctx.restore();
        } else if(item.kind==='matte'){
          const matte=item.data;
          const entry=foregroundMatteImagesRef.current[matte.id];
          if(!entry?.mask.naturalWidth)continue;
          const key=[stage.id,budget.level,display.lighting,budget.ambientLighting,
            engine.state.interactiveHazards.filter(h=>h.type==='floodlight_tower').map(h=>`${h.id}:${h.state}:${h.x}:${h.y}`).join(','),
            (engine.state.operationControlledZones??[]).join(',')].join('|');
          if(entry.key!==key||!entry.texture){
            entry.texture=sourceMatchedMatte(entry.source,entry.mask,matte,paint=>{
              drawGradedWorkfaceFloor(paint,entry.source,stage.id,budget.level);
              if(display.lighting)drawWorkfaceDepth(paint,stage.id,budget.level);
              if(budget.ambientLighting)drawSceneLighting(paint,stage,engine.state.interactiveHazards,engine.state.operationControlledZones??[]);
            });entry.key=key;
          }
          if(!entry.texture)continue;
          ctx.save();
          const signals = hazards.map(h=>({x:h.x,y:h.y,radius:h.radius,warning:h.motion?.phase==='warning'}));
          const liveRelay = engine.state.relay;
          if (liveRelay?.step==='choose') {
            for (const point of Object.values(liveRelay.stations)) signals.push({...point,radius:RELAY_RADIUS,warning:true});
          } else if (liveRelay?.step==='cross'||liveRelay?.step==='return') {
            signals.push({...relayDestination(liveRelay),radius:RELAY_RADIUS,warning:true});
          }
          ctx.globalAlpha*=matteVisibleAlpha(matte,player,signals);
          ctx.drawImage(entry.texture,matte.x,matte.y,matte.width,matte.height);
          canvas.dataset.drawnForegroundMattes=String(Number(canvas.dataset.drawnForegroundMattes)+1);
          ctx.restore();
        } else if (item.kind === 'fixture') {
          const fixture=item.data;
          const front=foregroundFixtureSpec(fixture);
          if(!front)continue;
          const art=front.kind==='light'?spritesRef.current.itemsAtlas:front.kind==='drum'?spritesRef.current.flammableDrum:spritesRef.current.distributionCabinet;
          const cell=front.kind==='light'?7:0;
          ctx.save();
          ctx.globalAlpha*=foregroundFixtureOpacity(fixture,player);
          const motion=foregroundFixtureMotion(fixture,engine.state.gameTime,reducedMotionRef.current);
          ctx.translate(fixture.x,front.imageY+motion.y);
          ctx.rotate(motion.angle);ctx.scale(1,motion.scaleY);
          drawProp(ctx,art,cell,0,0,front.size);
          ctx.restore();
        } else if (item.kind === 'hazard') {
          const h = item.data;
          const hazardPose = motions.sample(h, h.x, h.y, engine.state.gameTime, h.hp);
          ctx.save();
          ctx.translate(h.x, h.y);
          // Material contact owns the hit response; whole-object whitening hides warnings.

          // Telegraphs share the engine's locked trajectory and contact window.
          if (h.type === 'RUNAWAY_CART' && h.motion?.phase === 'warning') {
            ctx.save();
            ctx.rotate(Math.atan2(h.motion.directionY, h.motion.directionX));
            ctx.fillStyle = visualBudget.detailBusy?'rgba(249,115,22,.035)':'rgba(249,115,22,.10)';
            ctx.fillRect(0, -h.radius - 14, h.speed * 2.1 * 1.05 * (h.isStageBoss?bossPattern(h).burst:1), (h.radius + 14) * 2);
            ctx.strokeStyle = '#fb923c'; ctx.lineWidth = visualBudget.detailBusy?2:3;
            ctx.setLineDash([12, 8]);
            ctx.strokeRect(0, -h.radius - 14, h.speed * 2.1 * 1.05 * (h.isStageBoss?bossPattern(h).burst:1), (h.radius + 14) * 2);
            ctx.restore();
          }
          if ((h.type === 'FALLING_DEBRIS'||h.type==='CRANE_BOSS'&&h.isStageBoss) && h.motion && (h.motion.phase==='warning'||h.motion.phase==='fall')) {
            ctx.fillStyle = h.motion.phase === 'fall' ? 'rgba(239,68,68,.35)' : 'rgba(245,158,11,.16)';
            ctx.strokeStyle = h.motion.phase === 'fall' ? '#ef4444' : '#fbbf24';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, 0, h.radius + 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            if (h.motion.phase === 'warning') {
              ctx.beginPath(); ctx.arc(0, 0, h.radius + 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - h.motion.timer / bossPattern(h).warning)); ctx.stroke();
            }
          }
          if (h.motion?.phase === 'warning' && h === closestWarning) {
            ctx.font = 'bold 12px Pretendard, sans-serif'; ctx.textAlign = 'center';
            ctx.lineWidth = 4; ctx.strokeStyle = '#111827'; ctx.fillStyle = '#fef3c7';
            const warning = h.isStageBoss?bossText.warning[h.type]:h.type === 'FALLING_DEBRIS' ? combatText.fall_warning : combatText.cart_warning;
            const below=h.y+h.radius+40;
            const overPlayer=gate&&Math.abs(h.x-player.x)<100&&below>player.y-97&&below<player.y+31;
            const label=warningLabelLayout({x:h.x,y:overPlayer?player.y+56:below},ctx.measureText(warning).width,
              {x:camX+(viewW-visibleW)/2,y:camY+(viewH-visibleH)/2,width:visibleW,height:visibleH,zoom:baseZoom});
            ctx.font=`bold ${12*label.fontScale}px Pretendard, sans-serif`;
            ctx.strokeText(warning,label.x-h.x,label.y-h.y);ctx.fillText(warning,label.x-h.x,label.y-h.y);
          }
          if (h.type === 'FALLING_DEBRIS' && h.motion?.phase === 'warning' && h.motion.timer > .3) {
            ctx.restore();
            continue;
          }
          if (h.motion?.phase === 'spent') ctx.globalAlpha = h.isStageBoss ? .82 : .35;

          const isWeakPoint = Boolean(
            h.weakPointExposed ||
            (h.bossGameplay && (h.bossGameplay.combatPhase === 'burst' || h.bossGameplay.combatPhase === 'weak_point')) ||
            (h.isStageBoss && bossCoreStatus(h,engineRef.current?.state.difficulty) === 'exposed')
          );
          const modeled=!!gate;
          const nearPlayer=Math.abs(h.x-player.x)<45&&Math.abs(h.y-player.y)<65;
          const modelBar=h.isStageBoss?-155:h.type==='GAS_LEAK'?(nearPlayer?-142:-83):h.type==='UNHELMETED'?-84:-95;
          if(modeled){
            if(h.type==='GAS_LEAK'){
              ctx.save();ctx.strokeStyle='#b1e66d';ctx.fillStyle='#82bc4421';ctx.lineWidth=2;
              ctx.beginPath();ctx.arc(0,0,h.radius,0,2*Math.PI);ctx.stroke();ctx.fill();ctx.restore();
            }
            if(!isWeakPoint&&(h.type==='UNHELMETED'||h.type==='GAS_LEAK'||h.isStageBoss||h.motion?.phase==='charge')){
              const title=h.isStageBoss?stage.bossName:h.type==='GAS_LEAK'?(h.variant?challengeText.variants[h.variant]:westGateText.gas):h.type==='UNHELMETED'?westGateText.worker:h.species?threatText.species[h.species]:westGateText.truck;
              ctx.font='800 12px Pretendard, sans-serif';ctx.textAlign='center';ctx.lineWidth=3;
              ctx.strokeStyle='#101923';ctx.fillStyle=h.isStageBoss?'#ff986e':'#ffc362';
              ctx.strokeText(title,0,modelBar-6);ctx.fillText(title,0,modelBar-6);
            }
          }else if (drawIndustrialHazard(ctx, spritesRef.current.industrialHazards, h, hazardPose, stageGroundUri(stage.id), stage.theme, engine.state.gameTime, reducedMotionRef.current, h.type === 'FALLING_DEBRIS' ? debrisElevation(h.motion?.phase ?? 'fall',h.motion?.timer ?? 0) : 0,spritesRef.current.carrierBoss,spritesRef.current.materialBosses,spritesRef.current.stageThreats,stage.stageNumber,workfaceAtlas,spritesRef.current.industrialContacts,visualBudget.detailBusy,art=>materialResolutionRef.current.captureArtwork(h.id,art))) {
            // Actual raster materials replace the legacy shape renderer below.
          } else if (h.type === 'UNHELMETED') {
            // 2.5D Ground Ellipse Contact Shadow
            ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
            ctx.beginPath();
            ctx.ellipse(0, 1, 12, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();

            // 2.5D Standing Worker Billboard
            const mSpr = spritesRef.current.mobWorker;
            const bob = 0;

            const workerArt = spritesRef.current.workerV2;
            if (workerArt?.naturalWidth) {
              ctx.save();
              drawGroundedSprite(ctx, workerArt, 72, hazardPose);
              ctx.restore();
            } else if (mSpr && mSpr.complete && mSpr.naturalWidth > 0) {
              const drawW = 42;
              const drawH = 56;
              ctx.save();
              ctx.drawImage(mSpr, -drawW / 2, -drawH + 4 + bob, drawW, drawH);
              ctx.restore();
            } else {
              // High-Quality Procedural 2.5D Unhelmeted Worker
              // Work Pants & Boots
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(-8, -14 + bob, 6, 14);
              ctx.fillRect(2, -14 - bob + 3, 6, 14);
              // Work Jacket
              ctx.fillStyle = '#334155';
              ctx.fillRect(-10, -34 + bob, 20, 20);
              // Exposed Head & Dark Hair (No Helmet!)
              ctx.fillStyle = '#fed7aa';
              ctx.beginPath();
              ctx.arc(0, -41 + bob, 7, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#0f172a';
              ctx.beginPath();
              ctx.arc(0, -43 + bob, 7.5, Math.PI, 0);
              ctx.fill();
            }

            // 3D Billboard Floating Alert Badge
            const alertPulse = Math.sin(time / 200) > 0;
            ctx.font = 'bold 11px Pretendard, sans-serif';
            ctx.fillStyle = alertPulse ? '#ef4444' : '#f59e0b';
            ctx.textAlign = 'center';
            ctx.fillText('⚠ 안전모 미착용', 0, -88);
          } else if (h.type === 'RUNAWAY_CART') {
            // 2.5D Ground Contact Shadow
            ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
            ctx.beginPath();
            ctx.ellipse(0, 1, h.radius * 1.15, h.radius * 0.42, 0, 0, Math.PI * 2);
            ctx.fill();

            // Dual halogen headlights on concrete floor (2.5D Ground Ellipse Cone)
            const angle = h.motion?.phase === 'warning' || h.motion?.phase === 'charge'
              ? Math.atan2(h.motion.directionY,h.motion.directionX)
              : Math.atan2(hazardPose.directionY,hazardPose.facing*Math.sqrt(Math.max(0,1-hazardPose.directionY**2)));
            ctx.save();
            ctx.scale(1, 0.58);
            ctx.rotate(angle);
            const lightGrad = ctx.createRadialGradient(h.radius, 0, 5, h.radius + 95, 0, 95);
            lightGrad.addColorStop(0, 'rgba(254, 240, 138, 0.6)');
            lightGrad.addColorStop(0.5, 'rgba(254, 240, 138, 0.22)');
            lightGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
            ctx.fillStyle = lightGrad;
            ctx.beginPath();
            ctx.moveTo(h.radius, -8);
            ctx.lineTo(h.radius + 95, -38);
            ctx.lineTo(h.radius + 95, 38);
            ctx.lineTo(h.radius, 8);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            const cartAtlas = spritesRef.current.riskAtlasV2;
            if (cartAtlas?.naturalWidth) {
              const width = Math.max(58, h.radius * 2.6);
              ctx.save();
              ctx.scale(hazardPose.facing, 1);
              ctx.transform(1, 0, hazardPose.lean * .5, 1 - hazardPose.reaction * .02, 0, 0);
              ctx.drawImage(cartAtlas, 650, 90, 620, 580, -width / 2, -width * .94, width, width * .94);
              const tyreScale = width / 620;
              for (const wheel of [{x:700,y:460,rx:24,ry:32},{x:945,y:595,rx:27,ry:38}]) {
                ctx.save();
                ctx.translate(-width/2+(wheel.x-650)*tyreScale,-width*.94+(wheel.y-90)*tyreScale);
                ctx.scale(wheel.rx*tyreScale,wheel.ry*tyreScale);
                ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.clip();
                ctx.rotate(hazardPose.travel / (45*tyreScale));
                ctx.drawImage(cartAtlas,wheel.x-wheel.rx,wheel.y-wheel.ry,wheel.rx*2,wheel.ry*2,-1,-1,2,2);
                ctx.restore();
              }
              ctx.restore();
            } else {
            // 2.5D Isometric Cubic Transport Cart Body
            ctx.save();
            // Side panel (Shadowed)
            ctx.fillStyle = '#b45309';
            ctx.fillRect(-h.radius, -h.radius + 2, h.radius * 2, h.radius * 1.4);
            // Top panel (Lit)
            ctx.fillStyle = '#f59e0b';
            ctx.fillRect(-h.radius, -h.radius - 8, h.radius * 2, 12);
            // Black/Yellow Hazard Stripes on Front
            ctx.fillStyle = '#18181b';
            ctx.fillRect(-h.radius + 4, -h.radius + 6, h.radius * 2 - 8, 4);
            ctx.fillRect(-h.radius + 4, -h.radius + 14, h.radius * 2 - 8, 4);

            // Flashing Yellow Warning Strobe Beacon on top
            const strobe = Math.sin(time / 120) > 0;
            ctx.fillStyle = strobe ? '#ef4444' : '#facc15';
            ctx.beginPath();
            ctx.arc(0, -h.radius - 12, 6, 0, Math.PI * 2);
            ctx.fill();

            // Industrial wheels
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-h.radius + 2, 4, 8, 6);
            ctx.fillRect(h.radius - 10, 4, 8, 6);
            ctx.restore();
            }
          } else if (h.type === 'FALLING_DEBRIS') {
            const atlas = spritesRef.current.riskAtlasV2;
            const width = Math.max(32, h.radius * 2.4);
            const elevation=debrisElevation(h.motion?.phase ?? 'fall',h.motion?.timer ?? 0);
            ctx.fillStyle = `rgba(0,0,0,${.18+(1-elevation/120)*.22})`;
            ctx.beginPath();
            ctx.ellipse(0, 1, width * .40, width * .14, 0, 0, Math.PI * 2);
            ctx.fill();
            if (atlas?.naturalWidth) ctx.drawImage(atlas, 61, 719, 536, 441, -width / 2, -width * 441/536-elevation, width, width * 441/536);
            else { ctx.fillStyle = '#94a3b8'; ctx.fillRect(-h.radius, -h.radius-elevation, h.radius * 2, h.radius * 2); }
            if(h.motion?.phase==='fall' && h.motion.timer>.42){
              const progress=(.65-h.motion.timer)/.23;ctx.strokeStyle=`rgba(203,213,225,${Math.max(0,.35*(1-progress))})`;ctx.lineWidth=2;
              ctx.beginPath();ctx.ellipse(0,1,width*(.4+progress*.2),width*(.14+progress*.08),0,0,Math.PI*2);ctx.stroke();
            }
          } else if (h.type === 'GAS_LEAK') {
            // Confined Space Toxic Gas Pocket (Projected onto 45-degree Ground Plane)
            ctx.save();
            ctx.scale(1, 0.58);
            const pulse = (Math.sin(time / 260) + 1) * 0.5;
            const currentRadius = h.radius + pulse * 5;

            const cloudGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, currentRadius);
            cloudGrad.addColorStop(0, 'rgba(234, 179, 8, 0.48)');
            cloudGrad.addColorStop(0.6, 'rgba(34, 197, 94, 0.28)');
            cloudGrad.addColorStop(1, 'rgba(16, 185, 129, 0)');

            ctx.fillStyle = cloudGrad;
            ctx.beginPath();
            ctx.arc(0, 0, currentRadius, 0, Math.PI * 2);
            ctx.fill();

            // Swirling toxic gas eddies
            for (let i = 0; i < 4; i++) {
              const swirlAngle = (time / 500) + (i * Math.PI) / 2;
              const swirlDist = (h.radius * 0.45) * (0.8 + Math.sin(time / 300 + i) * 0.2);
              const sx = Math.cos(swirlAngle) * swirlDist;
              const sy = Math.sin(swirlAngle) * swirlDist;
              ctx.fillStyle = 'rgba(234, 179, 8, 0.22)';
              ctx.beginPath();
              ctx.arc(sx, sy, h.radius * 0.4, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();

            // Industrial Gas Warning Label
            ctx.font = 'bold 11px Pretendard, sans-serif';
            ctx.fillStyle = '#fef08a';
            ctx.textAlign = 'center';
            ctx.fillText(combatText.gas_warning, 0, -h.radius * 0.5);
            ctx.font = '9px Pretendard, sans-serif';
            ctx.fillStyle = '#86efac';

          } else if (h.type === 'CRANE_BOSS') {
            // Giant Tower Crane Rigging Failure Hazard (Boss)
            // 1. 2.5D Ground Drop Hazard Warning Ring (Oval)
            if(!h.isStageBoss) {
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.75)';
            ctx.lineWidth = 3;
            ctx.setLineDash([12, 8]);
            ctx.beginPath();
            ctx.ellipse(0, 0, h.radius + 16, (h.radius + 16) * 0.52, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);

            }

            const loadPose = suspendedLoadPose(reducedMotionRef.current?0:engine.state.gameTime);
            const swayX = loadPose.x;
            const zOffset = loadPose.y;
            const craneImage=h.isStageBoss&&spritesRef.current.craneBoss?.naturalWidth?spritesRef.current.craneBoss:spritesRef.current.industrialCrane;
            const paintedCrane=drawIndustrialCrane(ctx,craneImage,h.radius,engine.state.gameTime,reducedMotionRef.current,hazardPose.reaction,h.isStageBoss?craneAttackElevation(h,reducedMotionRef.current):undefined);
            if(!paintedCrane){
            // 2. Ground shadow follows the suspended load, inside its warned radius.
            ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
            ctx.beginPath();
            ctx.ellipse(loadPose.x, 0, h.radius * 1.35, h.radius * 0.6, 0, 0, Math.PI * 2);
            ctx.fill();

            // 3. Overhead 3D Suspended Load (Z-axis offset + sway)

            // Two high-tension steel wire ropes coming from overhead crane boom
            ctx.strokeStyle = 'rgba(203, 213, 225, 0.65)';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(-16 + swayX, zOffset);
            ctx.lineTo(-24, -380);
            ctx.moveTo(16 + swayX, zOffset);
            ctx.lineTo(24, -380);
            ctx.stroke();

            // Render authentic high-res rebar bundle / sling choker if available
            const sImg = spritesRef.current.slingChoker;
            const rImg = spritesRef.current.rebarBundle;

            ctx.save();
            ctx.translate(swayX, zOffset);

            if (sImg && sImg.complete && sImg.naturalWidth > 0) {
              const drawSize = (h.radius + 12) * 2;
              ctx.drawImage(sImg, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
            } else if (rImg && rImg.complete && rImg.naturalWidth > 0) {
              const drawSize = (h.radius + 12) * 2;
              ctx.drawImage(rImg, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
            } else {
              // Procedural Heavy Steel Rebar & Crane Block
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(-h.radius + 6, -h.radius + 6, (h.radius - 6) * 2, (h.radius - 6) * 2);

              // Yellow/Black Crane Hazard Stripes
              ctx.fillStyle = '#eab308';
              ctx.fillRect(-h.radius + 10, -h.radius + 10, (h.radius - 10) * 2, 6);
              ctx.fillRect(-h.radius + 10, h.radius - 16, (h.radius - 10) * 2, 6);

              // Heavy Steel Hook
              ctx.strokeStyle = '#cbd5e1';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(0, -h.radius);
              ctx.lineTo(0, h.radius - 6);
              ctx.arc(8, h.radius - 6, 8, Math.PI, 0, true);
              ctx.stroke();
            }
            ctx.restore();

            }

            // Boss Hazard Title Tag
            ctx.font = 'bold 12px Pretendard, sans-serif';
            ctx.fillStyle = '#f87171';
            ctx.textAlign = 'center';
            if (h === closestCrane && (!h.isStageBoss || displayW > 900)) {
              ctx.lineWidth = 4; ctx.strokeStyle = '#111827';
              const titleY=paintedCrane?craneArtPose(h.radius,engine.state.gameTime,reducedMotionRef.current,h.isStageBoss?craneAttackElevation(h,reducedMotionRef.current):undefined).top-24:zOffset-h.radius-14;
              ctx.strokeText(combatText.crane_warning, swayX, titleY);
              ctx.fillText(combatText.crane_warning, swayX, titleY);
            }
          }

          const materialBoss=!!(h.isStageBoss&&spritesRef.current.materialBosses?.[h.type as keyof MaterialBossImages]?.naturalWidth);
          const hazardPlacement=industrialHazardPlacement(h,h.type==='FALLING_DEBRIS'?debrisElevation(h.motion?.phase??'fall',h.motion?.timer??0):0,materialBoss);
          if(h.variant){
            ctx.save();ctx.textAlign='center';ctx.font='700 11px Pretendard, sans-serif';ctx.fillStyle=h.variant==='pulse_gas'?'#a7f3d0':'#f8d477';ctx.strokeStyle='#111827';ctx.lineWidth=3;
            if(!(modeled&&h.type==='GAS_LEAK')&&(!h.isStageBoss||displayW>900)){
              const labelY=hazardPlacement.y-hazardPlacement.size*.82-24;
              ctx.strokeText(challengeText.variants[h.variant],0,labelY);ctx.fillText(challengeText.variants[h.variant],0,labelY);
            }
            if(h.variant==='pulse_gas'){ctx.globalAlpha=.65;ctx.strokeStyle=h.motion?.phase==='charge'?'#fb7185':'#a7f3d0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,h.radius,0,Math.PI*2);ctx.stroke();}
            else if(h.variant==='reinforced_cart'){ctx.strokeStyle=h.hp<h.maxHp*.5?'#fb923c':'#7dd3fc';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(0,2,h.radius*1.25,h.radius*.45,0,0,Math.PI*2);ctx.stroke();}
            ctx.restore();
          }
          const workfaceIdentity=(!modeled||stage.stageNumber>1&&h.type==='FALLING_DEBRIS')&&workfaceAtlas?.naturalWidth?workfaceThreatAppearance(h,stage.stageNumber):undefined;
          if(workfaceIdentity&&(hazards.length<15||h===closestWarning)){
            ctx.save();ctx.textAlign='center';ctx.font='700 11px Pretendard, sans-serif';ctx.fillStyle='#b4f3d9';ctx.strokeStyle='#111827';ctx.lineWidth=3;
            const text=workfaceThreatCopy(stage.stageNumber)!.name,labelY=hazardPlacement.y-hazardPlacement.size*.82-24-(h.behavior?16:0);
            ctx.strokeText(text,0,labelY);ctx.fillText(text,0,labelY);ctx.restore();
          }
          if(h.behavior){
            ctx.save();ctx.textAlign='center';ctx.font='700 11px Pretendard, sans-serif';ctx.fillStyle='#a5f3fc';ctx.strokeStyle='#111827';ctx.lineWidth=3;
            const labelY=hazardPlacement.y-hazardPlacement.size*.82-24;
            ctx.strokeText(threatText.behaviors[h.behavior],0,labelY);ctx.fillText(threatText.behaviors[h.behavior],0,labelY);
            ctx.restore();
          }
          // Mini HP Bar with clear contrast
          const barW = modeled?(h.isStageBoss?74:42):Math.max(32, h.radius * 2.2);
          const barH = 5;
          const hpPercent = Math.max(0, h.hp / h.maxHp);
          const barY = modeled?modelBar:h.type === 'CRANE_BOSS' ? spritesRef.current.industrialCrane?.naturalWidth ? craneArtPose(h.radius,engine.state.gameTime,reducedMotionRef.current,h.isStageBoss?craneAttackElevation(h,reducedMotionRef.current):undefined).top-12 : -h.radius - 48 : h.type === 'UNHELMETED' ? -80 : hazardPlacement.y-hazardPlacement.size*.82-8;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
          ctx.fillRect(-barW / 2, barY, barW, barH);
          ctx.fillStyle = h.type === 'CRANE_BOSS' ? '#dc2626' : '#f59e0b';
          ctx.fillRect(-barW / 2, barY, barW * hpPercent, barH);

          // Glowing Weak Point Reticle & Burst Indicator
          if (isWeakPoint) {
            ctx.save();
            const pulse = 1 + Math.sin(engine.state.gameTime * 10) * 0.15;
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 3;
            ctx.shadowColor = '#fbbf24';
            ctx.shadowBlur = budget.level==='low'?0:12;
            ctx.beginPath();
            ctx.arc(0, 0, Math.max(22, h.radius * 0.75) * pulse, 0, Math.PI * 2);
            ctx.stroke();
            const rLen = 8;
            ctx.beginPath();
            ctx.moveTo(-rLen, 0); ctx.lineTo(rLen, 0);
            ctx.moveTo(0, -rLen); ctx.lineTo(0, rLen);
            ctx.stroke();
            ctx.font = '900 11px Pretendard, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#fde047';
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 3;
            const wpText = 'WEAK POINT [2.5x]';
            ctx.strokeText(wpText, 0, barY - 14);
            ctx.fillText(wpText, 0, barY - 14);
            ctx.restore();
          }
          ctx.restore();
        } else if (item.kind === 'player') {
          // 7. RENDER PLAYER (2.5D Standing Billboard + Realistic Ground Shadow + Equipment)
          ctx.save();
          ctx.translate(player.x, player.y);

          // Cyan Motion Blur & Trail on Emergency Dash
          if (player.isDashing) {
            ctx.save();
            ctx.strokeStyle = '#06b6d4';
            ctx.lineWidth = 3;
            ctx.globalAlpha = 0.65;
            ctx.shadowColor = '#22d3ee';
            ctx.shadowBlur = budget.level==='low'?0:14;
            ctx.beginPath();
            ctx.ellipse(0, 4, 38, 14, Math.atan2(player.dashVy ?? 0, player.dashVx ?? 0), 0, Math.PI * 2);
            ctx.stroke();
            const tAngle = Math.atan2(player.dashVy ?? 0, player.dashVx ?? 0) + Math.PI;
            ctx.beginPath();
            ctx.moveTo(0, -10);
            ctx.lineTo(Math.cos(tAngle) * 32, -10 + Math.sin(tAngle) * 32);
            ctx.moveTo(0, -32);
            ctx.lineTo(Math.cos(tAngle) * 40, -32 + Math.sin(tAngle) * 40);
            ctx.stroke();
            ctx.restore();
          }
          const kit = engine.state.controlKit;
          if (kit && kit.remaining > 0 && kit.charges > 0) {
            ctx.strokeStyle='#4ade80';ctx.lineWidth=3;ctx.setLineDash([8,5]);
            ctx.beginPath();ctx.ellipse(0,4,36,16,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);
            ctx.font='bold 11px Pretendard, sans-serif';ctx.textAlign='center';ctx.fillStyle='#86efac';
            ctx.fillText(`${itemText.kit_status} ${kit.charges} · ${Math.ceil(kit.remaining)}s`,0,38);
          }
          const buffs=[engine.state.fieldRecovery?`${itemText.recovery_status} · ${Math.ceil(engine.state.fieldRecovery.remaining)}s`:null,engine.state.routeLantern?`${itemText.route_status} · ${Math.ceil(engine.state.routeLantern.remaining)}s`:null].filter(Boolean);
          if(buffs.length){ctx.font='bold 10px Pretendard, sans-serif';ctx.textAlign='center';ctx.fillStyle='#e2e8f0';ctx.strokeStyle='#111827';ctx.lineWidth=3;const text=buffs.join(' / ');ctx.strokeText(text,0,kit?54:38);ctx.fillText(text,0,kit?54:38);}
          const notice = engine.state.itemNotice;
          if (notice) {
            ctx.font='bold 12px Pretendard, sans-serif';ctx.textAlign='center';ctx.fillStyle=TACTICAL_ITEMS[notice.kind].color;
            ctx.strokeStyle='#111827';ctx.lineWidth=4;
            ctx.strokeText(itemText[notice.kind].name,0,-100);ctx.fillText(itemText[notice.kind].name,0,-100);
          }

          if(gate){
            canvas.dataset.actorIdentity='west-gate-rig';
            canvas.dataset.heroCastShadow=display.lighting&&budget.level!=='low'?'dynamic':'contact';
            ctx.restore();continue;
          }
          // 2.5D Ground Contact Ellipse Shadow
          if(!playerPose.directional){
          ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
          ctx.beginPath();
          ctx.ellipse(0, 1, 12, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          }

          // Invincibility flashing feedback
          ctx.globalAlpha *= playerDamageOpacity(player.invincibleTime,engine.state.gameTime,reducedMotionRef.current);

          // Movement Walk Bob & Tilt
          const bobY = 0;
          ctx.save();

          const charProfile = CHARACTER_PROFILES[engine.state.characterId];
          const charMapSpr = spritesRef.current.characterMaps[engine.state.characterId]
            || (engine.state.characterId === 'yoon'
              ? spritesRef.current.characterMaps['yoon_sungho']
              : engine.state.characterId === 'park'
              ? spritesRef.current.characterMaps['kang_taesik']
              : spritesRef.current.characterMaps['player']);

                    if (charMapSpr && charMapSpr.complete && charMapSpr.naturalWidth > 0) {
            // High-Resolution 2.5D Quarter-View Standing Character Map Sprite
            const sprH = 74;
            ctx.save();
            applyActorTorsoTransform(ctx,playerPose,sprH,Boolean(ACTOR_RIGS[charMapSpr.src.split('/').pop()??'']));
            drawPremiumPresence(ctx,spritesRef.current.premiumPresence,engine.state.premiumGear?.equipped??[],engine.state.gameTime,reducedMotionRef.current,visualBudget.detailBusy,direction.auraStrength*visualBudget.presenceStrength);
            ctx.restore();
            // Draw grounded with feet touching ground contact shadow (0, 0)
            drawWearableLayer(ctx,engine.state,charMapSpr,sprH,playerPose,spritesRef.current.wearables??{},'back',reducedMotionRef.current);
            drawGroundedSprite(ctx, charMapSpr, sprH, playerPose);
            // Static scene fill remains under reduced motion; only combat pulses use flash strength.
            if(heroSceneLight&&display.lighting)drawDirectionalLight(ctx,charMapSpr,sprH,playerPose,heroSceneLight.color,heroSceneLight.fill);
            if(!reducedMotionRef.current){const light=direction.heroLight;drawDirectionalLight(ctx,charMapSpr,sprH,playerPose,playerPose.reaction>0?'#fff1cd':light.color,Math.max(light.strength,playerPose.reaction*.18)*feelSettingsRef.current.flash);}
            drawWearableLayer(ctx,engine.state,charMapSpr,sprH,playerPose,spritesRef.current.wearables??{},'front',reducedMotionRef.current);
            drawCarriedEquipment(ctx,engine.state,charMapSpr,sprH,playerPose,spritesRef.current.equipmentAtlas,spritesRef.current.itemsAtlas,reducedMotionRef.current,Boolean(spritesRef.current.wearables?.communication),Boolean(spritesRef.current.wearables?.normalWorn));

          } else {
            // High-Quality Procedural 2.5D Construction Safety Officer
            const charColor = charProfile?.color || '#84cc16';

            // Work Boots & Heavy Duty Cargo Pants
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-9, -16 + bobY, 7, 16);
            ctx.fillRect(2, -16 - bobY + 4, 7, 16);

            // High-Visibility Safety Vest & Work Jacket
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(-12, -44 + bobY, 24, 28);
            ctx.fillStyle = charColor;
            ctx.fillRect(-10, -42 + bobY, 20, 20);

            // Silver 3M Reflective Safety Stripes
            ctx.fillStyle = '#f8fafc';
            ctx.fillRect(-10, -32 + bobY, 20, 3.5);
            ctx.fillRect(-6, -42 + bobY, 3, 10);
            ctx.fillRect(3, -42 + bobY, 3, 10);

            // White Safety Hard Hat & Green Cross (안전모 & 안전제일 십자)
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(0, -52 + bobY, 9.5, 0, Math.PI * 2);
            ctx.fill();
            // Green Cross Emblem
            ctx.fillStyle = '#16a34a';
            ctx.fillRect(-2, -55 + bobY, 4, 7);
            ctx.fillRect(-4.5, -53.5 + bobY, 9, 3);
          }

          ctx.restore(); // restore facing flip
          ctx.restore(); // restore player translate
        }
      }

      const inspectionActor=spritesRef.current.characterMaps[engine.state.characterId];
      const inspectionPhase=drawPremiumGear(ctx,engine.state,spritesRef.current.equipmentAtlas,reducedMotionRef.current,facingAngle,spritesRef.current.itemsAtlas,spritesRef.current.wearables,inspectionActor?.naturalWidth?{actor:inspectionActor,height:74,pose:playerPose,vfxAtlas:spritesRef.current.cinematicAtlas,premiumAtlas:spritesRef.current.premiumMountedAtlas}:undefined);
      audioRef.current.playInspectionPhase(inspectionPhase,engine.state.phase==='playing',engine.state);
      const projectileBusy=visualBudget.detailBusy;
      const auraMovingAngle=engine.state.phase==='playing'&&playerPose.moving?facingAngle:undefined;
      const recoveryCellAuthored=recoveryFlowRef.current.draw(ctx,engine.state,spritesRef.current.recoveryFlow,reducedMotionRef.current,projectileBusy||hazards.length>45,inspectionActor?.naturalWidth?{image:inspectionActor,height:74,pose:playerPose}:undefined);
      drawPremiumProtocol(ctx,engine.state,spritesRef.current.cinematicAtlas,reducedMotionRef.current,auraMovingAngle,projectileBusy||hazards.length>45,recoveryCellAuthored);
      drawEquipmentMantle(ctx,engine.state,spritesRef.current.cinematicAtlas,reducedMotionRef.current,projectileBusy||hazards.length>45,auraMovingAngle,direction.auraStrength,inspectionActor?.naturalWidth?{pose:playerPose,height:74,rigged:Boolean(ACTOR_RIGS[inspectionActor.src.split('/').pop()??''])}:undefined);
      const equipped=engine.state.premiumGear?.equipped??[];
      const vfxLevels={radio:activePerks.radio_boost,satellite_wave:5,drone_laser:activePerks.safety_drone,hunter_beam:5};
      const cinematicFlightBudget=visualBudget.flights;
      const visibleOrnaments=projectiles.filter(p=>p.x>=camX-120&&p.x<=camX+viewW+120&&p.y>=camY-120&&p.y<=camY+viewH+120);
      const cinematicFlights=cinematicFlightSelection(visibleOrnaments,equipped,cinematicFlightBudget,player);

      // 6. RENDER AIRBORNE PROJECTILES (Standard & Super Protocol Evolutions)
      for (const p of projectiles) {
        if(p.kind==='extinguisher'||p.kind==='cone_trap')continue;
        const lv=p.kind==='radio'?activePerks.radio_boost:p.kind==='drone_laser'?activePerks.safety_drone:p.kind==='grout_slug'?activePerks.grouting_gun:p.kind==='emp_pulse'?activePerks.emp_generator:5;
        const cinematic=cinematicFlights.has(p)?{atlas:spritesRef.current.cinematicAtlas,look:cinematicLook(p.kind,lv,equipped)}:undefined;
        const projection=radioProjectionRef.current.flightOffset(p);
        if(projection){ctx.save();ctx.translate(projection.x,projection.y);}
        drawProjectileVfx(ctx,p,lv,engine.state.gameTime,reducedMotionRef.current,projectileBusy,cinematic);
        if(lightPower&&airLights<flightLimit&&p.x>=camX-p.radius-68&&p.x<=camX+viewW+p.radius+68&&
            p.y>=camY-p.radius-68&&p.y<=camY+viewH+p.radius+68){
          weaponFlight(ctx,p,player,engine.state.gameTime,lightPower,!visualBudget.detailBusy,reducedMotionRef.current);airLights++;
        }
        if(projection)ctx.restore();
      }

      materialResolutionRef.current.draw(ctx,spritesRef.current.industrialHazards,reducedMotionRef.current,projectileBusy,feelSettingsRef.current.flash);
      projectileFeedbackRef.current.draw(ctx,reducedMotionRef.current||feelSettingsRef.current.flash===0,projectileBusy,{lightPower,atlas:spritesRef.current.cinematicAtlas,materialAtlas:spritesRef.current.industrialContacts,metalAtlas:spritesRef.current.metalImpact,debrisAtlas:spritesRef.current.debrisImpact,vaporAtlas:spritesRef.current.vaporImpact,droneLaunchAtlas:spritesRef.current.droneLaunch,hunterLaunchAtlas:spritesRef.current.hunterLaunch,radioLaunchAtlas:spritesRef.current.radioLaunch,equipped,levels:vfxLevels,flashStrength:feelSettingsRef.current.flash});

      // A compact outline retains body depth while exposing the player under a foreground hazard.
      const heroOccluded=hazards.some(h=>h.y>=player.y-8&&h.y<=player.y+90&&Math.abs(h.x-player.x)<h.radius+20);
      if(!gate&&inspectionActor&&heroOccluded){ctx.save();ctx.translate(player.x,player.y);drawDirectionalOutline(ctx,inspectionActor,74,playerPose);ctx.restore();}

      // 7. RENDER SAFETY DRONES AT THE AUTHORITATIVE EMISSION ORIGIN
      if(!gate)drawSafetyDrones(ctx,engine.state,spritesRef.current.equipmentAtlas,spritesRef.current.itemsAtlas,spritesRef.current.cinematicAtlas,reducedMotionRef.current);

      // 9. RENDER PARTICLES
      const aliveParticles: Particle[] = [];
      for (const p of particlesRef.current.slice(0,budget.particleLimit)) {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if(dt>0){
          p.vx *= 0.94; // air friction deceleration
          p.vy = p.vy * 0.94 + 75 * dt; // gravity
        }
        if (p.life > 0) {
          ctx.save();
          ctx.fillStyle = p.color;
          ctx.globalAlpha = p.life / p.maxLife;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          aliveParticles.push(p);
        }
      }
      particlesRef.current = aliveParticles;

      // 10. RENDER 2.5D HELMET SNAP-ON PARTICLES (Golden Hard Hat Drops onto Worker's Head)
      const aliveHelmets: HelmetSnap[] = [];
      if(!gate)for (const hs of helmetSnapsRef.current) {
        hs.life -= dt;
        if (hs.life > 0) {
          ctx.save();
          const progress = 1 - (hs.life / hs.maxLife); // 0 to 1
          // Fall from y - 48 to y - 22 with elastic snap
          const startY = hs.y - 48;
          const targetY = hs.y - 22;
          const currentY = startY + (targetY - startY) * Math.min(1.0, progress * 1.5);

          ctx.translate(hs.x, currentY);
          // Golden/White Hard Hat Icon
          ctx.fillStyle = '#facc15';
          ctx.shadowColor = '#eab308';
          ctx.shadowBlur = budget.level==='low'?0:12;
          ctx.beginPath();
          ctx.arc(0, 0, 9, Math.PI, 0);
          ctx.fill();
          // Green cross
          ctx.fillStyle = '#16a34a';
          ctx.fillRect(-1.5, -6, 3, 5);
          ctx.fillRect(-3.5, -4.5, 7, 2);

          // Impact star sparkle when helmet snaps (progress > 0.6)
          if (progress > 0.6) {
            const sparkleAlpha = (1 - progress) / 0.4;
            ctx.fillStyle = `rgba(254, 240, 138, ${sparkleAlpha})`;
            ctx.font = '14px Pretendard, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('✨', 12, -4);
            ctx.fillText('✨', -12, -4);
          }

          ctx.restore();
          aliveHelmets.push(hs);
        }
      }
      helmetSnapsRef.current = aliveHelmets;

      // 11. RENDER FLOATING TEXTS (With Critical Impact Pop & Golden Glow)
      const aliveTexts: FloatingText[] = [];
      for (const ft of floatingTextsRef.current) {
        ft.life -= dt;
        if (!reducedMotionRef.current) ft.y -= (ft.isCrit ? 46 : 38) * dt;
        if (ft.life > 0) aliveTexts.push(ft);
      }
      // The authored actor is 74 world units tall; reserve its hands and safety helmet too.
      const feedbackObstacles: FeedbackRect[] = [{left:player.x-36,right:player.x+36,top:player.y-84,bottom:player.y+12}];
      for (const ft of selectFloatingFeedback(aliveTexts, visualBudget.detailBusy,visualBudget.feedbackLimit).reverse()) {
          if(ft.x<camX||ft.x>camX+viewW||ft.y<camY||ft.y>camY+viewH)continue;
          ctx.save();
          const progress = 1 - (ft.life / ft.maxLife);
          const scale = ft.isCrit && !reducedMotionRef.current ? (progress < 0.22 ? 1 + progress * 2.5 : Math.max(1, 1.55 - (progress - 0.22) * 0.55)) : 1;
          ctx.font = ft.isCrit ? '700 15px "Chakra Petch", Pretendard, Pretendard, sans-serif' : '700 11px "Chakra Petch", Pretendard, sans-serif';
          ctx.textBaseline='alphabetic';
          const metrics=ctx.measureText(ft.text);
          const placement=fitFeedbackToView(ft.x,metrics.width,scale,camX,camX+viewW);
          const vertical=placeFeedbackVertically(placement.x,ft.y,placement.width,
            (metrics.actualBoundingBoxAscent||15)*placement.scale,(metrics.actualBoundingBoxDescent||4)*placement.scale,
            camY+hudBottomRef.current/renderZoom,camY+viewH,feedbackObstacles);
          if(!vertical){ctx.restore();continue;}
          feedbackObstacles.push(vertical.rect);
          ctx.translate(placement.x, vertical.y);
          ctx.scale(placement.scale, placement.scale);
          ctx.fillStyle = ft.color;
          ctx.shadowColor = ft.isCrit ? '#f59e0b' : '#000000';
          ctx.shadowBlur = budget.level==='low'?0:ft.isCrit ? 10 : 5;
          ctx.textAlign = 'center';
          ctx.globalAlpha = Math.min(1, ft.life / (ft.maxLife * 0.55));
          ctx.fillText(ft.text, 0, 0);
          ctx.restore();
      }
      floatingTextsRef.current = aliveTexts;

      if (engine.state.relay) drawRelayOverlay(ctx,engine.state,
        {x:camX+(viewW-visibleW)/2,y:camY+(viewH-visibleH)/2,width:visibleW,height:visibleH,zoom:renderZoom},!!gate||reducedMotionRef.current,budget.level==='low');

      // 12. SCREEN-SPACE DAMAGE VIGNETTE FLASH (Tactile Pain Feedback)
      if (damageFlashRef.current > 0 && !reducedMotionRef.current && display.flash) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0); // screen coordinates
        const cX = canvas.width / 2;
        const cY = canvas.height / 2;
        const rMax = Math.hypot(cX, cY);
        const grad = ctx.createRadialGradient(cX, cY, rMax * 0.45, cX, cY, rMax);
        grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
        grad.addColorStop(1, `rgba(239, 68, 68, ${Math.min(0.65, damageFlashRef.current)*feelSettingsRef.current.flash})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      }

      damageFlashRef.current=decayDisplayEffect(damageFlashRef.current,dt,2.2,!reducedMotionRef.current&&display.flash);

      ctx.restore();
      } catch (err) {
        console.error('Survivors render error:', err);
      }
    };

    requestRef.current = requestAnimationFrame(renderLoop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      west.removeEventListener('webglcontextlost',useBasicView);releaseGate();
    };
  }, [playSfx, permanentUpgrades]);

  const exitSession = () => {
    interruptSession();
    audioRef.current.dispose();
    onExit();
  };

  // Format time MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };
  const fieldIncident=ACCOUNTABILITY_CASES.find(row=>row.stage===selectedStage);
  const combatNotice=phase==='playing'&&!extractionState.active&&directorCutinPhase==='none'?selectCombatNotice({boss:Boolean(bossAlert||bossSecured),damage:Boolean(lastDamage&&lastDamage.amount>0&&lastDamage.remaining>0),evolution:Boolean(evolutionBanner),signature:Boolean(signatureEvent),mastery:Boolean(signatureMastery?.notice),counterplay:Boolean(signatureCounterplay),wave:Boolean(waveDirectorNotice),supply:Boolean(waveSupplyNotice)},signatureEvent?.phase==='warning'||signatureEvent?.phase==='impact'):undefined;
  const incidentPending=fieldIncident&&accountability.access==='active'&&!accountability.decisions.some(d=>d.caseId===fieldIncident.id);
  const fieldRadio=incidentPending?fieldIncident.line:accountability.decisions.at(-1)?accountabilityText.radioAfter[accountability.decisions.at(-1)!.outcome]:'';
  const recommendedGear = recommendedStoreItem(storeInventory,selectedDifficulty);
  const masteryFocus=selectedDifficulty==='mastery'?masteryStageFocus(PATROL_STAGES[selectedStage]):null;
  const masteryGoldCount=completedStages.length===50?STAGE_IDS.filter(id=>readDifficultyClearRecords()[id]?.mastery===3).length:0;
  const recommendedCopy = storeText.items[recommendedGear.id as keyof typeof storeText.items];
  const liveGear = engineRef.current?.state.premiumGear;
  const activeMission = missionProgress.find(goal => goal.metric !== 'victory' && !goal.isCompleted);

  const relay = engineRef.current?.state.relay;
  const site = PATROL_STAGES[selectedStage];
  const encounterLocked=!!engineRef.current?.state.bossEncounter&&engineRef.current.state.bossEncounter.phase!=='combat';
  const bossFightVisible=phase==='playing' && Boolean(bossAlert || bossSecured || engineRef.current?.state.bossEncounter || engineRef.current?.state.hazards.some(h=>h.isStageBoss&&h.hp>0));
  return (
    <div
      ref={containerRef}
      className={`survivors-container sw-season-v2${phase === 'playing' ? ' is-combat' : ''}${bossFightVisible ? ' is-boss-fight' : ''}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEndOrCancel}
      onTouchCancel={interruptSession}
    >
      {/* EXP PROGRESS BAR */}
      <div className="survivors-exp-bar-wrap">
        <div
          className="survivors-exp-bar"
          style={{ width: `${Math.min(100, (exp / nextExp) * 100)}%` }}
        />
      </div>

      {/* TOP COMPACT HUD */}
      <header className="survivors-hud-top" role="toolbar" aria-label="순찰 상황판">
        <div className="survivors-player-hud" data-health={maxHp>0&&hp/maxHp<=.3?"critical":"normal"}>
          <div className="survivors-hp-container">
            <span className="survivors-level-tag">LV {level}</span>
            {liveGear && liveGear.equipped.length>0 && <span className="survivors-premium-hp-badge" aria-label={storeText.status} title={liveGear.equipped.map(id=>storeText.items[id as keyof typeof storeText.items].name).join(' · ')}><SurvivorsPremiumArt item={STORE_ITEMS.find(item=>item.id===liveGear.equipped[0])!}/>{liveGear.equipped.length>1&&<small>+{liveGear.equipped.length-1}</small>}</span>}
            <div className="survivors-hp-bar-bg" role="progressbar" aria-label={storeText.currentHp} aria-valuemin={0} aria-valuemax={maxHp} aria-valuenow={Math.max(0,Math.min(maxHp,hp))}>
              <div
                className="survivors-hp-bar-fill"
                style={{ width: `${Math.max(0, (hp / maxHp) * 100)}%` }}
              />
            </div>
            <span className="survivors-hp-text">{hp}/{maxHp}</span>
          </div>
          <span className="survivors-campaign-position" data-advanced={PATROL_STAGES[selectedStage].stageNumber>20} title={PATROL_STAGES[selectedStage].name}>STAGE {String(PATROL_STAGES[selectedStage].stageNumber).padStart(2,'0')}/50</span>
          {liveGear && liveGear.effects.shield>0 && <div className="survivors-premium-live" aria-label={storeText.status}>
            {liveGear.effects.shield>0 && <span>{storeText.shield} {Math.ceil(liveGear.shield)}/{liveGear.effects.shield}{liveGear.shieldCooldown>0?` · ${storeText.recharge} ${Math.ceil(liveGear.shieldCooldown)}s`:''}</span>}
          </div>}
        </div>

        <div className="survivors-hud-center">
          <div className="survivors-timer">
            <strong>{formatTime(gameTime)}</strong>
            <small>{operationText.time}</small>
          </div>
          <div className="survivors-wave-badge" title="현재 방호 웨이브 진행도">
            <span>WAVE {currentWave}/3</span>
            <small>{currentWave === 1 ? '탐색 · 빌드업' : currentWave === 2 ? '압박 · 변칙' : 'RED ZONE'}{currentWave>1&&masteryFocus?` · ${masteryFocus.label}`:''}</small>
          </div>
          <div className="survivors-score-badge">
            <span>SAFE SCORE</span>
            <strong>{score.toLocaleString()}</strong>
          </div>
          <div className="survivors-kills-badge">
            {bossRisk === null ? <>
            <span>🛡️</span>
            <b>{kills} 통제</b>
            </> : (
            <div className="survivors-boss-risk" title={combatText.boss_guidance}>
              <span>{combatText.boss_risk} {bossRisk}%</span>
              <progress aria-label={combatText.boss_risk} value={bossRisk} max={100} />
            </div>
          )}
          </div>
        </div>

        <div className="survivors-top-actions">
          {phase==='paused'&&!accountabilityCase&&availableContainerShopWave!==null&&<button type="button" className="survivors-btn-icon survivors-live-shop" disabled={encounterLocked || showRdModal || showArsenalModal || showContainerShop} onClick={openContainerShop}>정비 보급</button>}
          {phase==='paused'&&!accountabilityCase&&<button type="button" className="survivors-btn-icon survivors-live-shop" disabled={encounterLocked || showRdModal || showArsenalModal || showContainerShop} onClick={openStore}>{storeText.shopShort}</button>}
          <button
            type="button"
            className="survivors-btn-icon survivors-pause-command"
            aria-label={phase === 'paused' ? focusText.resume : focusText.pause}
            title={phase === 'paused' ? focusText.resume : focusText.pause}
            disabled={showRdModal || showArsenalModal || showContainerShop}
            onClick={() => {
              const engine = engineRef.current;
              if (engine && (phase === 'playing' || phase === 'paused')) {
                const next = phase === 'playing' ? 'paused' : 'playing';
                engine.setPaused(next === 'paused');
                setPhase(next);
              }
            }}
          >
            {phase === 'paused' ? <Play size={20}/> : <Pause size={20}/>}<span>{phase === 'paused' ? '재개 (P)' : '일시정지 (P)'}</span>
          </button>
          <button type="button" className="survivors-btn-icon" onClick={exitSession}>
            현장 복귀
          </button>
        </div>
      </header>

      {phase==='playing'&&!joystickVisual.visible&&displaySettings.quality==='auto'&&automaticQuality!=='high'&&<button type="button" className="survivors-auto-quality-notice" title={graphicsText.autoAdjustedHint} onClick={()=>{
        engineRef.current?.setPaused(true);setPhase('paused');
        requestAnimationFrame(()=>{const panel=containerRef.current?.querySelector<HTMLDetailsElement>('.survivors-session-settings');if(panel){panel.open=true;panel.querySelector('summary')?.focus();panel.scrollIntoView({block:'nearest'});}});
      }}><span role="status">{graphicsText.autoAdjusted}</span><b>{graphicsText.adjustSettings}</b></button>}

      {phase==='playing' && relay && relay.step!=='closed' && !combatNotice && !bossFightVisible && directorCutinPhase==='none' &&
        <RelayTracker relay={relay} time={engineRef.current!.state.gameTime}/>}

      {waveDirectorNotice && combatNotice==='wave' && (
        <aside className={`survivors-wave-director-notice is-wave-${waveDirectorNotice.wave}`} role="status" aria-live="assertive">
          <span>WAVE {waveDirectorNotice.wave}/3 · DIRECTOR SHIFT</span>
          <strong>{waveDirectorNotice.title}</strong>
          <small>{waveDirectorNotice.detail}</small>
        </aside>
      )}

      {signatureEvent && combatNotice==='signature' && (
        <aside className={`survivors-signature-event event-${signatureEvent.id} theme-${signatureEvent.stageSkin} is-${signatureEvent.severity} is-${signatureEvent.phase}`} role="alert" aria-live="assertive" title={`${signatureEvent.title} · ${signatureEvent.detail}`} style={{'--signature-stage-accent':signatureEvent.stageAccent} as CSSProperties}>
          <span>WAVE {signatureEvent.wave} · {signatureEvent.phase==='warning'?'SIGNATURE WARNING':signatureEvent.phase==='impact'?'SIGNATURE EVENT':'SIGNATURE CONTROLLED'}</span>
          <em>{signatureEvent.mechanic}</em>
          <b>{signatureEvent.workface}</b>
          <strong>{signatureEvent.title}</strong>
          <small>{signatureEvent.phase==='resolved'?`${signatureEvent.detail} · +${signatureEvent.reward??0} PSI`:signatureEvent.detail}</small>
          {signatureEvent.phase!=='resolved' && <i>COUNTERPLAY · {signatureCounterplayProfile(signatureEvent.id as SignatureEventId).condition}</i>}
        </aside>
      )}

      {signatureCounterplay && combatNotice==='counterplay' && (
        <aside className={`survivors-counterplay-banner kind-${signatureCounterplay.kind}`} role="status" aria-live="assertive" style={{'--counterplay-accent':signatureCounterplay.accent} as CSSProperties}>
          <span>SKILL COUNTERPLAY · PERFECT RESPONSE</span>
          <strong>{signatureCounterplay.title}</strong>
          <small>{signatureCounterplay.detail}</small>
        </aside>
      )}

      {phase === 'playing' && directorCutinPhase==='none' && !combatNotice && !extractionState.active && signatureMastery && signatureMastery.chain>0 && (
        <aside className={`survivors-mastery-meter${signatureMastery.finisherArmed?' is-armed':''}${signatureMastery.zeroDay?' is-zero-day':''}`} aria-label="Signature Mastery 연쇄 상태">
          <span>SIGNATURE MASTERY</span>
          <strong>{signatureMastery.zeroDay?'ZERO DAY CHAIN':`PERFECT ×${signatureMastery.chain}`}</strong>
          <small>{signatureMastery.finisherArmed?'BOSS FINISHER ARMED':signatureMastery.zeroDay?'PERFECT ×3 COMPLETE':'다음 Signature 완벽 대응으로 연쇄 강화'}</small>
        </aside>
      )}

      {combatNotice==='mastery' && signatureMastery?.notice && (
        <aside className={`survivors-mastery-notice is-${signatureMastery.notice.kind}`} role="status" aria-live="assertive">
          <span>{signatureMastery.notice.kind==='zero_day'?'MASTER CLEAR':'SIGNATURE MASTERY'}</span>
          <strong>{signatureMastery.notice.title}</strong>
          <small>{signatureMastery.notice.detail}</small>
        </aside>
      )}

      {phase === 'playing' && signatureCounterplayBuffs && ((signatureCounterplayBuffs.cooldownRush??0)>0 || (signatureCounterplayBuffs.bossWeakPointSeconds??0)>0) && (
        <aside className="survivors-counterplay-active" aria-live="polite">
          {(signatureCounterplayBuffs.cooldownRush??0)>0 && <span>⚡ 대응속도 가속 <b>{signatureCounterplayBuffs.cooldownRush!.toFixed(1)}s</b></span>}
          {(signatureCounterplayBuffs.bossWeakPointSeconds??0)>0 && <span>◎ 보스 약점 선공개 <b>{signatureCounterplayBuffs.bossWeakPointSeconds!.toFixed(1)}s</b></span>}
        </aside>
      )}

      {waveSupplyNotice && combatNotice==='supply' && (
        <aside className={`survivors-wave-supply-notice${waveDirectorNotice?' has-director':''}`} aria-live="polite">
          <strong>WAVE {waveSupplyNotice.wave} 완료 · 현장 보급 +{waveSupplyNotice.credits} PSI</strong>
          <span>{safeSupplyText.supplyNotice}</span>
        </aside>
      )}

      {phase === 'playing' && engineRef.current && (() => {
        const state = engineRef.current.state;
        const boss = state.hazards.find(h => h.isStageBoss && h.hp > 0);
        const deadline = Math.max(0, operationPlan(state.stage,state.maxTime).bossAt - gameTime);
        const bearing = boss ? Math.atan2(boss.y-state.player.y,boss.x-state.player.x)*180/Math.PI+90 : 0;
        const bossCue=boss?watchBossTacticalCue(bossCoreStatus(boss,state.difficulty),boss.bossGameplay?.combatPhase??boss.motion?.phase):null;
        return <aside className="survivors-focus-status" data-core={bossSecured?'secured':boss?bossCoreStatus(boss,state.difficulty):undefined} data-tactical={bossCue?.tone} aria-label={bossSecured ? bossText.secured : boss ? `${state.stage.bossName} · ${bossCue?.label}` : focusText.bossIncoming}>
          {bossSecured ? <span>{bossText.secured}</span> : boss ? <>
            <ArrowUp size={18} aria-label={focusText.bossDirection} style={{transform:`rotate(${bearing}deg)`}}/>
            <strong>{state.stage.bossName}</strong>
            <progress aria-label={operationText.boss} value={boss.hp} max={boss.maxHp}/>
            <span className="survivors-focus-action" title={`궁극기 면역 · ${bossCombatHint(boss)}`}>{bossCue?.label} · {bossRisk??Math.ceil(boss.hp/boss.maxHp*100)}%</span>
          </> : <span>{focusText.bossDeadline} {deadline}s</span>}
        </aside>;
      })()}

      {/* EXTRACTION CLIMAX (긴급 탈출 · 인계 클라이맥스) HUD BANNER */}
      {phase === 'playing' && extractionState.active && (
        <SurvivorsExtractionStatus remaining={extractionState.countdown} inside={extractionState.playerInside} total={engineRef.current?.state.extractionPhase?.totalTime} direction={engineRef.current?.state.extractionPhase?{x:engineRef.current.state.extractionPhase.x-engineRef.current.state.player.x,y:engineRef.current.state.extractionPhase.y-engineRef.current.state.player.y}:undefined} />
      )}

      {combatNotice==='damage' && lastDamage && <aside className="survivors-damage-notice" aria-live="polite">{combatText.damage_sources[lastDamage.source]} · −{lastDamage.amount} HP</aside>}

      {/* COMBO JUICE BANNER */}
      {phase === 'playing' && !combatNotice && (!bossSecured || extractionState.active) && !bossAlert && !evolutionBanner && !(lastDamage && lastDamage.remaining > 0) && directorCutinPhase === 'none' && (
        <aside
          className="survivors-combo-banner"
          aria-label="연속 계도 콤보 알림"
          style={{
            position: 'absolute',
            top: 'var(--survivors-hud-bottom, 160px)',
            right: 24,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.95), rgba(217, 119, 6, 0.95))',
            color: '#ffffff',
            padding: '8px 16px',
            borderRadius: '12px',
            boxShadow: '0 4px 20px rgba(245, 158, 11, 0.5), 0 0 0 2px rgba(254, 240, 138, 0.8)',
            fontWeight: 900,
            fontSize: '15px',
            letterSpacing: '0.5px',
            pointerEvents: 'none',
            zIndex: 40,
          }}
        >
          <span style={{ fontSize: '20px' }}>{combo >= 2 ? '🔥' : '☆'}</span>
          <div>
            {combo >= 2 && <div style={{ textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>
              {combo} {combatText.combo}
            </div>}
            {combo >= 2 && <div style={{ fontSize: '10px', opacity: 0.9, fontWeight: 700 }}>
              +{combo * 5}% {combatText.bonus}
            </div>}
            {engineRef.current && (() => {
              const progress=operationProgress(engineRef.current.state);
              const boss=engineRef.current.state.hazards.find(h=>h.isStageBoss&&h.hp>0);
              const next=boss ? bossText.phase[(boss.bossPhase??1)-1] : progress.zonesSecured<progress.zones ? `${operationText.zones} ${progress.zonesSecured}/${progress.zones}` : progress.controlsDone<progress.controls ? `${operationText.controls} ${progress.controlsDone}/${progress.controls}` : !progress.boss ? `${operationText.boss} · ${engineRef.current.state.stage.bossName}` : tacticsText.continue;
              const cadence=PATROL_DIFFICULTIES[engineRef.current.state.difficulty ?? 'standard'].supplyEvery;
              const gate=engineRef.current.state.supplyGate;
              const remaining=Math.max(0,(gate?.nextControl??cadence)-engineRef.current.state.hazardsNeutralized);
              const wait=Math.max(0,Math.ceil((gate?.availableAt??0)-engineRef.current.state.gameTime));
              return <div className="survivors-live-objective" title={activeMission?.description}><small className="survivors-current-workface">{PATROL_STAGES[selectedStage].name}</small>{operationText.modes[progress.mode]} · {next}{boss&&<div className="survivors-boss-readout" data-state={bossBeat} data-core={bossCoreStatus(boss,selectedDifficulty)}><strong>{engineRef.current.state.stage.bossName}</strong><progress aria-label={bossText.health} value={Math.max(0,boss.hp)} max={boss.maxHp}/><span>{bossCombatReadout(boss)} · {Math.ceil(Math.max(0,boss.hp)/boss.maxHp*100)}%</span><small>{bossCombatHint(boss)}{selectedDifficulty==='mastery'&&bossCoreStatus(boss,true)==='interlocked'?' · 다음 보스 패턴의 경고를 확인하고 회피해야 약점이 다시 열립니다.':''}</small>{selectedDifficulty==='mastery'&&selectedStage==='stage_50'&&engineRef.current.state.masteryBossPressure?<small data-mastery-containment-score="true">집중 위험 회피 {engineRef.current.state.masteryBossPressure!.avoided}회 · 위험 노출 {engineRef.current.state.masteryBossPressure!.exposures}회 · 연속 {engineRef.current.state.masteryBossPressure!.streak??0}회 (최고 {engineRef.current.state.masteryBossPressure!.bestStreak??0})</small>:null}
{selectedDifficulty==='mastery'&&selectedStage==='stage_50'&&(()=>{const warning=engineRef.current?.state.interactiveHazards.find(h=>h.id==='mastery-boss-50-lock'&&h.state==='warning');return warning?<div className="survivors-mastery-lock-warning" data-mastery-warning="active"><strong>양중 위험 · 지정 구역</strong><small>약 {Math.max(0,warning.timer).toFixed(1)}초 후 낙하 · 붉은 원 밖으로 이동하거나 대시</small><progress max={2.2} value={Math.min(2.2,Math.max(0,warning.timer))} aria-label="낙하 경고까지 남은 시간"/></div>:null;})()}</div>}<small className="survivors-supply-countdown">{challengeText[selectedDifficulty]} · {challengeText.next} {remaining}{challengeText.controls}{wait>0?` · ${challengeText.wait} ${wait}s`: ''}{selectedDifficulty==='extreme'||selectedDifficulty==='mastery'?` · ${challengeText.elite}`:selectedDifficulty==='hard'?` · ${challengeText.enhanced}`:''}</small></div>;
            })()}
          </div>
        </aside>
      )}

      {/* BOSS ALERT BANNER */}
      {phase==='playing'&&bossSecured&&!extractionState.active&&<div className="survivors-boss-alert survivors-encounter-notice" role="status"><div className="survivors-boss-alert-text"><strong>{bossText.secured}</strong><small>{bossText.clearConfirm}</small><progress aria-label={bossText.confirmationProgress} max={2.4} value={Math.max(0,2.4-encounterRemaining)}/></div></div>}
      {phase === 'playing' && bossAlert && directorCutinPhase === 'none' && (
        <div className={`survivors-boss-alert ${engineRef.current?.state.bossEncounter?.phase==='arrival'?'survivors-encounter-notice':''}`} role="alert">
          <div className="survivors-boss-alert-text">
            <strong>{engineRef.current?.state.bossEncounter?.phase==='arrival'?bossText.arrival:combatText.boss_alert_title} · {bossAlert}</strong>
            {engineRef.current?.state.bossEncounter?.phase==='arrival'&&<small>{bossText.interlock}</small>}
            {engineRef.current?.state.bossEncounter?.phase==='arrival'&&engineRef.current.state.bossEncounter.replay&&<button type="button" className="survivors-boss-skip" title={bossText.skipIntro} aria-label={bossText.skipIntro} disabled={!engineRef.current.canSkipBossIntro()} onClick={()=>{
              if(engineRef.current?.skipBossIntro()){keysRef.current={};touchVectorRef.current={x:0,y:0};setBossAlert(null);}
            }}><SkipForward size={18}/></button>}
            <small>{PATROL_STAGES[selectedStage].bossType === 'RUNAWAY_CART' ? combatText.boss_cart_guidance : PATROL_STAGES[selectedStage].bossType === 'CRANE_BOSS' ? combatText.boss_crane_guidance : PATROL_STAGES[selectedStage].bossType === 'FALLING_DEBRIS' ? combatText.boss_fall_guidance : combatText.boss_gas_guidance}</small>
          </div>
        </div>
      )}

      {/* SUPER PROTOCOL EVOLUTION BANNER */}
      {evolutionBanner && combatNotice==='evolution' && (
        <div className="survivors-evo-banner" role="status">
          <div className="survivors-evo-banner-icon">{evolutionBanner.equipmentId ? <SurvivorsEquipmentIcon id={evolutionBanner.equipmentId} level={5} /> : evolutionBanner.icon}</div>
          <div className="survivors-evo-banner-content">
            <h4>{evolutionBanner.title}</h4>
            <p>{evolutionBanner.subtitle}</p>
          </div>
        </div>
      )}

      {/* ACTIVE PERKS TRAY */}
      <div className="survivors-perks-tray">
        {(Object.entries(activePerks) as [PerkId, number][])
          .filter(([id, lvl]) => lvl > 0 && !Object.entries(EVOLUTION_RECIPES).some(([evoId, recipe]) => recipe.weapon === id && (activePerks[evoId as PerkId] ?? 0)>0))
          .map(([id, lvl]) => (
            <button type="button" key={id} className="survivors-perk-badge" disabled={encounterLocked || showRdModal || showArsenalModal || !!accountabilityCase} onClick={openArsenal} aria-label={`${PERK_CATALOG[id].name} (Lv.${lvl}) · ${itemText.evolution_progress}`} title={`${PERK_CATALOG[id].name} (Lv.${lvl})`}>
              <SurvivorsEquipmentIcon id={id} level={lvl} />
              <small>{lvl}</small>
            </button>
          ))}
      </div>

      {phase==='playing'&&!combatNotice&&fieldIncident&&gameTime>=2&&gameTime<=14&&fieldRadio&&<aside className="survivors-field-radio" aria-live="polite"><strong>{accountabilityText.worker} · {accountabilityText.warning} {accountability.warnings}/3</strong><p>{fieldRadio}</p></aside>}
      {phase==='playing' && (()=>{
        const engine=engineRef.current;
        if (!engine) return null;
        const t=engine.state.fieldTactics;
        const p=engine.state.player;
        const dashCd=p.dashCooldown ?? 0;
        return <div className="survivors-tactical-actions" aria-label={tacticsText.support}>
          <button type="button" data-action-feedback="dash" data-action-active={p.isDashing?"true":"false"} aria-label={tacticsText.dash ?? '긴급 회피'} title={tacticsText.dash_description ?? '0.25초 무적 회피'} disabled={encounterLocked||dashCd>0} onClick={()=>engine.triggerPlayerDash()}><ArrowUp size={20}/><span>{tacticsText.dash ?? '긴급 회피'}</span><b>{dashCd>0?Math.ceil(dashCd)+'s':'READY'}</b><small>Space/Shift</small></button>
          {t && <button type="button" data-action-feedback="support" data-action-active={t.pendingSupport?"true":"false"} aria-label={tacticsText.supply} title={tacticsText.support_description} disabled={encounterLocked||t.supportCharges<=0||t.supportCooldown>0} onClick={()=>engine.requestSupport()}><Package size={20}/><span>{tacticsText.supply}</span><b>{t.supportCooldown>0?Math.ceil(t.supportCooldown)+'s':t.supportCharges}</b><small>Q</small></button>}
          {t && <button type="button" data-action-feedback="control-line" data-action-active={t.lines.length>0?"true":"false"} aria-label={tacticsText.line} title={tacticsText.line_description} disabled={encounterLocked||t.lineCharges<=0||t.lineCooldown>0} onClick={()=>engine.deployControlLine()}><Shield size={20}/><span>{tacticsText.line}</span><b>{t.lineCooldown>0?Math.ceil(t.lineCooldown)+'s':t.lineCharges}</b><small>E</small></button>}
        </div>;
      })()}
      {phase==='playing'&&(engineRef.current?.state.terrainGift?.remaining??0)>0&&<aside className="survivors-terrain-gift" role="status">{terrainText.cleanupGift} +{engineRef.current?.state.terrainGift?.credits} PSI<small>{terrainText.cleanupGiftNote}</small></aside>}
      {phase==='playing'&&<SurvivorsTerrainCleanup status={engineRef.current?.terrainCleanupStatus()??null} onClear={()=>engineRef.current?.clearTerrain()}/>}
      {phase==='playing'&&<SurvivorsUltimateControl charge={ultimateCharge} max={ultimateMaxCharge} locked={encounterLocked||directorCutinPhase!=='none'} onActivate={()=>handleTriggerDirectorShout()}/>}
      {ultimateCoachOpen&&<SurvivorsUltimateCoach onActivate={()=>handleTriggerDirectorShout(true)} onSkip={skipUltimateCoach}/>}

      {/* Edge cut-in preserves the actor and shout without covering the workface. */}
      {directorCutinPhase !== 'none' && (
        <div className={`survivors-director-cutin-layer phase-${directorCutinPhase}`} aria-live="assertive">
          <div className="survivors-cutin-speedlines" />
          <div className="survivors-cutin-diagonal-banner">
            <img
              src="/assets/survivors/director-yoon-shout-v3.webp"
              alt={combatText.shout_alt}
              className="survivors-cutin-portrait"
            />
            <div className="survivors-cutin-textbox">
              <span className="survivors-cutin-kicker">{combatText.shout_kicker}</span>
              <h2 className="survivors-cutin-shout">{combatText.shout_line}</h2>
              <p className="survivors-cutin-sub">{combatText.shout_sub}</p>
            </div>
          </div>
        </div>
      )}

      {/* MAIN GAME CANVAS */}
      <canvas ref={westRef} hidden aria-hidden="true" className="west-gate-world" />
      <canvas ref={canvasRef} className="survivors-canvas" />

      {/* MOBILE VIRTUAL JOYSTICK */}
      {joystickVisual.visible && (
        <div
          className="survivors-touch-joystick"
          style={{
            left: `${joystickVisual.baseX - 60}px`,
            top: `${joystickVisual.baseY - 60}px`,
            display: 'block',
          }}
          aria-hidden="true"
        >
          <div
            className="survivors-touch-knob"
            ref={joystickKnobRef}
            style={{
              left: `${joystickVisual.knobX - joystickVisual.baseX + 60}px`,
              top: `${joystickVisual.knobY - joystickVisual.baseY + 60}px`,
            }}
          />
        </div>
      )}

      {showManual && <GameManual initialSection="survivors" onClose={() => setShowManual(false)} />}
      {remaster&&<WatchRemaster muted={audioMuted} close={()=>setRemaster(false)}/>}
      {/* READY / START SCREEN WITH CHARACTER SELECT */}
      {phase === 'ready' && !showRdModal && !showArsenalModal && (
        <div className="survivors-modal-backdrop night-backdrop">
          <div ref={readyRef} className="survivors-modal-content survivors-ready-dialog night-room" data-reignition-ui="watch-v2" data-preflight={preflightTab} role="region" aria-label="시그널 워치 작전 준비">
            <div className="survivors-preflight-top">
              <h2><RadioTower size={21}/>{preflightText.title}</h2>
              <nav className="survivors-preflight-tabs" aria-label={preflightText.navigation} role="group">
                {(['brief','stage','agent','settings'] as const).map(tab=>
                  <button key={tab} type="button" aria-pressed={preflightTab===tab} onClick={()=>{
                    setPreflightTab(tab);setShowBrief(false);
                    if(readyRef.current)readyRef.current.scrollTop=0;
                  }}>{preflightText[tab]}</button>)}
              </nav>
              <div>
                <button type="button" onClick={openEncounterIntel}>{encounterIntelTitle}</button>
                <button type="button" aria-label={preflightText.music} title={preflightText.music} aria-pressed={!audioMuted&&readyMusic} onClick={()=>{if(audioMuted){listen();return}audioRef.current.getContext();setReadyMusic(value=>!value);}}><Music2 size={18}/><span className="night-music">{preflightText.music}</span></button>
                <button type="button" onClick={exitSession} title={preflightText.exit} aria-label={preflightText.exit}><LogOut size={18}/></button>
              </div>
            </div>
            {preflightTab==='brief' && <section className="sw-season-showcase night-hero" data-reignition-screen="watch" aria-label={relayText.brand}>
              <div className="night-copy">
                <div className="night-kicker"><i/>{relayText.brand}<span/> {relayText.tag}</div>
                <h3>{relayText.signal} <em>{relayText.watch}</em></h3>
                <RelayBrief stage={site.stageNumber} listen={listen} label={audioMuted?preflightText.enable:audioFailed?preflightText.retryAudio:preflightText.listen}/>
              </div>
              <button type="button" className="wr-entry" onClick={()=>setRemaster(true)}>
                <span>{remasterCopy.sector}</span><strong>{remasterCopy.entry} <ChevronRight size={18}/></strong>
              </button>
            </section>}
            <header className="survivors-ready-launch">
              <button className="night-map" type="button" aria-label={relayText.map} onClick={()=>{
                setPreflightTab('stage');setStageChapter(Math.floor((site.stageNumber-1)/10));
                if (readyRef.current) readyRef.current.scrollTop=0;
              }}>
                <img src={selectedGround} alt=""/><MapPinned size={22}/>
              </button>
              <div className="night-site">
                <small>{relayText.stage} {String(site.stageNumber).padStart(2,'0')} / 50{gateStatus==='ready'?' · '+westGateText.launch:''}</small>
                <strong>{site.name}</strong>
                <p>{CHARACTER_PROFILES[selectedChar].name} · {challengeText[selectedDifficulty]} · {materialFeelText.themes[site.theme]}</p>
              </div>
              {preflightTab==='brief' && <button type="button" className="night-more" aria-expanded={showBrief} onClick={()=>{
                setShowBrief(!showBrief);
                requestAnimationFrame(()=>{
                  const room=readyRef.current;
                  if(room) room.scrollTop=showBrief?0:room.querySelector<HTMLElement>('.night-hero')?.offsetHeight??0;
                });
              }}><SlidersHorizontal size={16}/>{relayText.details}<ChevronDown size={16}/></button>}
              <button type="button" className="survivors-btn-primary" disabled={preparedCharacter!==selectedChar||failedGround===selectedGround||waitingForGround} onClick={startGame} title={gateStatus==='basic'?westGateText.unsupported:undefined}>{preflightText.launch}<ChevronRight size={20}/></button>
            </header>
            {preparedCharacter!==selectedChar&&<p role="status">{graphicsText.characterLoading}</p>}
            {failedGround === selectedGround ? <p role="alert">{storeText.mapFailure} <button type="button" onClick={() => setGroundRetry(value => value + 1)}>{storeText.mapRetry}</button></p> : waitingForGround && <p role="status">{storeText.mapLoading}</p>}
            {completedStages.length===50&&<section className="survivors-veteran-return" data-endgame-preflight="watch" aria-label="시그널 워치 엔드게임 복귀 작전">
              <div><small>SIGNAL WATCH · RE:IGNITION / VETERAN</small><h3>50개 스테이지 완주. 새로운 공략은 지금부터.</h3><div className="survivors-veteran-medal" aria-label={`마스터 별 3개 달성 ${masteryGoldCount}개 중 50개`}><b>MASTER ★★★</b><strong>{masteryGoldCount}<small>/ 50</small></strong><progress value={masteryGoldCount} max={50} aria-label="마스터 별 3개 달성 진행도"/></div><p>마스터 단계는 단순 화력 경쟁이 아닙니다. 중점 위험을 예측하고, 보스의 경고 패턴을 회피하며 약점을 여러 차례 공략하세요.</p></div>
              <button type="button" onClick={()=>{
                const records=readDifficultyClearRecords();
                const priority=STAGE_IDS.find(id=>(records[id]?.mastery??0)<3)??'stage_50';
                setSelectedDifficulty('mastery');setSelectedStage(priority);setStageChapter(Math.floor(STAGE_IDS.indexOf(priority)/10));
                initGame(selectedChar,priority,'mastery');setPreflightTab('brief');
              }}>다음 마스터 작전 준비 →</button>
            </section>}
            <div className="survivors-preflight-panel" hidden={preflightTab!=='brief'||!showBrief}>

            <aside className="survivors-signature-brief" aria-label="Signature Event 예고">
              <strong>SIGNATURE EVENTS · {signatureEventPlan(PATROL_STAGES[selectedStage])[0]?.workface}</strong>
              {signatureEventPlan(PATROL_STAGES[selectedStage]).map(event=><span key={event.id} style={{'--brief-accent':event.stageAccent} as CSSProperties}><b>W{event.wave}</b><em>{event.mechanic}</em><small>{event.title}<u>{signatureCounterplayProfile(event.id).condition}</u></small></span>)}
            </aside>
            <fieldset className="survivors-challenge-select"><legend>{challengeText.title}</legend>
              {(Object.keys(PATROL_DIFFICULTIES) as PatrolDifficulty[]).map(id=><button key={id} type="button" disabled={id==='mastery'&&completedStages.length<50} aria-pressed={selectedDifficulty===id} onClick={()=>setSelectedDifficulty(id)}><strong>{challengeText[id]}</strong><small>{challengeText.reward} ×{PATROL_DIFFICULTIES[id].reward}</small><small>{challengeText.playStyle[id]}</small><small>{PATROL_DIFFICULTIES[id].supplyEvery} {challengeText.supply} · {PATROL_DIFFICULTIES[id].supplyCooldown}s</small>{readDifficultyClearRecords()[selectedStage]?.[id]&&<small>{challengeText.bestRecord} ★{readDifficultyClearRecords()[selectedStage]?.[id]}/3</small>}</button>)}
              <p>{terrainText[selectedDifficulty]}</p>{masteryFocus?<p className="survivors-mastery-focus" data-mastery-focus={masteryFocus.type}><b>이번 작전 · {masteryFocus.label}</b> — {masteryFocus.hint}. 2·3웨이브에 집중 출현하므로 진입 전 장비와 대피 경로를 준비하세요.</p>:null}{selectedDifficulty==='mastery'?<p className="survivors-mastery-boss-contract" data-mastery-boss-contract="multi-read"><b>마스터 보스 계약</b> · 최고 장비로도 보스 약점을 한 번에 제압할 수 없습니다. 경고 동작 회피 → 약점 노출 → 공격을 여러 차례 성공해야 최종 제압됩니다.{selectedStage==='stage_50'?' 최종 스테이지에서는 적색 원형 양중 경고가 현재 위치에 고정됩니다. 경고 시간 2.2초 동안 원 밖으로 이동하거나 정확히 회피하세요. 연속 회피 3회·6회부터 위험 반경과 재경고 간격이 단계적으로 강화됩니다. 노출되면 초기화되지만 경고 2.2초는 유지됩니다. 고급 보호막은 실수 시 피해를 흡수하지만 위치 대응을 대신하지는 않습니다.':''}</p>:null}<p className="survivors-boss-resistance-brief"><b>보스 공략</b> · 궁극기는 일반 위험만 제압합니다. 보스는 경고 패턴을 회피한 뒤 약점이 열렸을 때 공격하세요. 이 난이도 최소 약점 공략: {selectedDifficulty==='story'?'2회':selectedDifficulty==='standard'||selectedDifficulty==='hard'?'3회':'4회'} (50스테이지는 별도 2단계 패턴).</p>{completedStages.length<50&&<p>마스터 도전은 50개 스테이지를 모두 클리어하면 해금됩니다. 현재 {completedStages.length}/50</p>}<p>{terrainText.warning}</p>
              <details><summary>{terrainText.title}</summary><p>{terrainText.brief}</p><p>{terrainText.cleanupHint}</p></details>
            </fieldset>
            <aside className="survivors-preflight-gear" aria-label={storeText.briefTitle}>
              <SurvivorsPremiumArt item={recommendedGear}/>
              <div><strong>{storeText.briefTitle}</strong><p>{selectedDifficulty==='hard'||selectedDifficulty==='extreme'||selectedDifficulty==='mastery'?storeText.briefHard:storeText.briefStandard}</p><b>{recommendedCopy.name}</b><p>{recommendedCopy.use} · {recommendedCopy.description}</p>
                <small>{storeInventory.equipped.includes(recommendedGear.id)?storeText.briefEquipped:storeInventory.owned.includes(recommendedGear.id)?storeText.briefOwned:`${recommendedGear.price.toLocaleString()} PSI · ${storeText.briefCredits}`}</small>
                {storeInventory.owned.includes(recommendedGear.id)&&<small>{storeText.durability} {itemDurability(storeInventory,recommendedGear.id)}/100 {itemDurability(storeInventory,recommendedGear.id)===0?storeText.broken:''}</small>}
              </div>
              {storeInventory.owned.includes(recommendedGear.id)&&!storeInventory.equipped.includes(recommendedGear.id)&&itemDurability(storeInventory,recommendedGear.id)>0
                ? <button type="button" onClick={()=>changeStore(recommendedGear.id,false)}>{storeText.equip}</button>
                : <button type="button" onClick={openStore}>{storeText.briefBrowse}</button>}
            </aside>
            <SurvivorsOperationBrief characterId={selectedChar} stage={PATROL_STAGES[selectedStage]}/>
            <SurvivorsWorksiteBrief stage={PATROL_STAGES[selectedStage]}/>
            <SurvivorsUltimateBrief/>
            {accountabilityMemory(accountability)&&<aside className="survivors-story-brief"><strong>{accountabilityText.memory}</strong><p>{accountabilityMemory(accountability)}</p></aside>}
            <SurvivorsGrowthRecord records={growthRecords} characterId={selectedChar} legacy={Object.values(stageStars).some(stars=>stars[0])}/>
            <section className="survivors-mission-brief" aria-label={combatText.mission_title}>
              <h3>{combatText.mission_title}</h3>
              <p>{PATROL_STAGES[selectedStage].description}</p>
              <ol>{PATROL_STAGES[selectedStage].starChallenges.map(goal => <li key={goal.starIndex}><strong>{goal.title}</strong><span>{goal.description}</span></li>)}</ol>
              <p>{combatText.first_patrol}</p>
            </section>
            {/* DYNAMIC HERO KEY VISUAL BANNER (SELECTED PATROL AGENT) */}
            {(() => {
              const activeChar = CHARACTER_PROFILES[selectedChar] || CHARACTER_PROFILES['yoon'];
              return (
                <div className="survivors-monarch-hero-banner" style={{ borderColor: activeChar.color }}>
                  <img
                    src={resolveCharacterBrandingUri(activeChar.heroBannerUri || activeChar.portraitUri)}
                    alt={activeChar.name}
                    className="survivors-monarch-hero-img"
                  />
                  <div className="survivors-monarch-hero-content">
                    <span className="survivors-monarch-badge" style={{ borderColor: activeChar.color, color: activeChar.color }}>
                      🛡️ {activeChar.title}
                    </span>
                    <h3>{activeChar.role} {activeChar.name}</h3>
                    <p>{activeChar.quote}</p>
                    <div className="survivors-monarch-perks">
                      {activeChar.traits.map(t => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}

            <button type="button" className="survivors-btn-secondary" onClick={() => setShowManual(true)}>{gameManualText('open')}</button>
            <details className="survivors-ready-details"><summary>{combatText.supply_help}</summary><SurvivorsSupplyGuide /></details>
            </div>

            {/* STAGE SELECTOR (5 INDUSTRIAL ZONES) */}
            <details open className="survivors-stage-select-section survivors-ready-details" hidden={preflightTab!=='stage'}>
              <summary>{combatText.stage_select}</summary>
              <span className="survivors-section-label">{growthText.stage_select}</span>
              <div ref={chapterTabsRef} className="survivors-chapter-tabs" role="tablist" aria-label={growthText.stage_select}>
                {growthText.chapters.map((name,index)=><button type="button" role="tab" tabIndex={stageChapter===index?0:-1} aria-selected={stageChapter===index} aria-controls="survivors-chapter-stages" id={`survivors-chapter-${index}`} key={name} onClick={()=>setStageChapter(index)} onKeyDown={event=>{
                  const next=event.key==='ArrowRight'?(index+1)%5:event.key==='ArrowLeft'?(index+4)%5:event.key==='Home'?0:event.key==='End'?4:null;
                  if(next!==null){event.preventDefault();setStageChapter(next);event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('button')[next]?.focus();}
                }}>{name}</button>)}
              </div>
              <p className="survivors-chapter-story">{growthText.chapter_stories[stageChapter]}</p>
              <div className="night-sector">
              <div className="night-intel">
                {preflightTab==='stage' && engineRef.current && <RelayMap key={selectedStage} state={engineRef.current.state} ground={selectedGround}/>}
            {preflightTab==='stage'&&workfaceThreatCopy(PATROL_STAGES[selectedStage].stageNumber)&&<section className="survivors-mission-brief"><h3>{workfaceCopy.title}</h3><p>{workfaceThreatCopy(PATROL_STAGES[selectedStage].stageNumber)!.name}</p><p>{workfaceThreatCopy(PATROL_STAGES[selectedStage].stageNumber)!.hint}</p></section>}
                <p>{site.description}</p>
              </div>
              <div id="survivors-chapter-stages" role="tabpanel" aria-labelledby={`survivors-chapter-${stageChapter}`}>
              <div className="survivors-stage-cards">
                {STAGE_IDS.slice(stageChapter*10,stageChapter*10+10).map(id => PATROL_STAGES[id]).map(stg => {
                  const isUnlocked = unlockedStages.includes(stg.id);
                  const stars = stageStars[stg.id] || [false, false, false];
                  return (
                    <button
                      key={stg.id}
                      type="button"
                      disabled={!isUnlocked}
                      aria-pressed={selectedStage===stg.id}
                      className={`survivors-stage-card ${selectedStage === stg.id ? 'is-selected' : ''} ${!isUnlocked ? 'is-locked' : ''}`}
                      onClick={() => {
                        if (!isUnlocked) return;
                        setSelectedStage(stg.id);
                        initGame(selectedChar, stg.id);
                      }}
                    >
                      <img className="survivors-stage-thumbnail" src={groundFor(stg.id)} alt="" loading="lazy" decoding="async"/>
                      <div className="survivors-stage-badge">
                        <span>{isUnlocked ? stg.icon : '🔒'}</span>
                        <strong>STAGE {String(stg.stageNumber).padStart(2, '0')}</strong>
                        {isUnlocked && (
                          <span className="survivors-stage-stars-tag">
                            {stars.map(s => (s ? '⭐' : '⚪')).join('')}
                          </span>
                        )}
                      </div>
                      <h4>{stg.name}</h4>
                      {stg.stageNumber>20&&<small className="survivors-stage-tier">{stg.stageNumber===50?growthText.final_stage:growthText.high_stage} · {String(stg.stageNumber).padStart(2,'0')}/50</small>}
                      {isUnlocked&&<small className="survivors-operation-preview">{recreationText.stageReward} +{stageClearReward(stg.id,selectedDifficulty,!completedStages.includes(stg.id)).total} PSI · {completedStages.includes(stg.id)?recreationText.replay:recreationText.firstClear}</small>}
                      <span className="survivors-stage-sub">{stg.subtitle}</span>
                      {isUnlocked && <small className="survivors-operation-preview">{operationText.modes[operationPlan(stg).mode]} · {operationText.victory_goal}</small>}
                      <p>{isUnlocked ? stg.description : `🔒 이전 구역 (STAGE ${String(stg.stageNumber - 1).padStart(2, '0')}) 완수 시 해금`}</p>
                      <div className="survivors-stage-meta">
                        <span>{isUnlocked ? `👹 ${stg.bossName}` : '보안 인가 필요'}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
              </div>
              </div>
              <SurvivorsPinballUnlockPreview completedStages={completedStages}/>
            </details>

            {/* CHARACTER SELECTOR */}
            <details open className="survivors-char-select-section survivors-ready-details" hidden={preflightTab!=='agent'}>
              <summary>{combatText.agent_select}</summary>
              <span className="survivors-section-label">순찰 요원 선택 (한국 현장팀 · 안전감시단)</span>
              <div className="survivors-char-cards">
                {CANONICAL_CHAR_IDS.map(id => CHARACTER_PROFILES[id]).filter(Boolean).map(char => (
                  <button
                    key={char.id}
                    type="button"
                    className={`survivors-char-card ${selectedChar === char.id ? 'is-selected' : ''}`}
                    onClick={() => {
                      setSelectedChar(char.id);
                      initGame(char.id, selectedStage);
                    }}
                  >
                    <div
                      className="survivors-char-portrait-frame"
                      style={{
                        borderColor: selectedChar === char.id ? char.color : 'rgba(255, 255, 255, 0.2)',
                        boxShadow: selectedChar === char.id ? `0 0 16px ${char.color}` : undefined,
                      }}
                    >
                      <img src={resolveCharacterBrandingUri(char.portraitUri)} alt={char.name} className={`survivors-char-portrait-thumb ${char.id === 'safety_monitor' ? 'is-fullbody' : ''}`} />
                      <span className="survivors-char-avatar-badge">{char.avatar}</span>
                    </div>
                    <strong style={{ color: char.color }}>{char.name}</strong>
                    <small>{char.role}</small>
                    <p>{char.description}</p>
                    <div className="survivors-char-weapon-tag">
                      시작: {PERK_CATALOG[char.startingWeapon].name}
                    </div>
                  </button>
                ))}
              </div>
            </details>

            <div className="survivors-controls-guide" hidden={preflightTab!=='settings'}>
              <div><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / <kbd>터치 드래그</kbd> : 이동 | 📢 <strong>자동 요격</strong></div>
              <div><strong>{ultimateText.separateControls}</strong><p>{ultimateText.briefBody}</p></div>
              <div>💼 <strong>보유 안전 크레딧</strong>: <strong>{psiCredits.toLocaleString()} PSI</strong></div>
              <div className="survivors-store-loadout" aria-label={storeText.status}>{storeInventory.equipped.length ? storeInventory.equipped.map(id => <span key={id}><SurvivorsPremiumArt item={STORE_ITEMS.find(item=>item.id===id)!}/>{storeText.items[id as keyof typeof storeText.items].name}</span>) : storeText.empty}</div>
            </div>

            <div hidden={preflightTab!=='settings'}>
            <label className="survivors-voice-version">{voiceVersionText.label}
              <select value={playerVoiceVersion} onChange={event=>changePlayerVoiceVersion(event.target.value)}>
                {(['original','covert','engineer'] as const).map(version=><option key={version} value={version}>{voiceVersionText[version]}</option>)}
              </select>
            </label>

              <SurvivorsDisplaySettings settings={displaySettings} onChange={changeDisplaySettings} saved={displaySaved}/><SurvivorsFeelSettings value={feelSettings} onChange={setFeelSettings}/>
              <SurvivorsAudioMixer key={soundCheck} audio={audioRef.current}/><button type="button" className="survivors-btn-secondary" onClick={()=>setShowManual(true)}>{gameManualText('open')}</button>
            </div>


            <div className="survivors-actions-row">
              <button type="button" className="survivors-btn-secondary" onClick={()=>setShowBonusStage(true)}>{bonusText.entry}</button>
              <button type="button" className="survivors-btn-secondary" onClick={openStore}>
                {storeText.shopEntry}
              </button>
              <button type="button" className="survivors-btn-secondary" onClick={() => setShowArsenalModal(true)}>
                📖 대응 도구 진화 도감
              </button>
            </div>
          </div>
        </div>
      )}

      {/* R&D RESEARCH LAB MODAL */}
      {showRdModal && (
        <div className="survivors-modal-backdrop">
          <div ref={storeDialogRef} className="survivors-modal-content survivors-equipment-workspace" role="dialog" aria-modal="true" aria-label={storeText.title}>
            <div className="survivors-equipment-toolbar"><h2>{storeText.title}</h2><output className="survivors-toolbar-wallet" aria-label={storeText.walletLabel} aria-live="polite"><Coins size={18}/><span><small>{storeText.walletLabel}</small><strong>{psiCredits.toLocaleString()} PSI</strong></span></output><button type="button" title={storeText.close} aria-label={storeText.close} onClick={() => setShowRdModal(false)}><X size={22}/></button></div>

            <SurvivorsEquipmentStore inventory={storeInventory} credits={psiCredits} message={storeMessage} repairedIds={repairedIds} onChange={changeStore} onRepair={repairStore} onRepairAll={repairAllStore} onApply={applyStore} live={phase==='paused'} characterId={selectedChar} upgrades={permanentUpgrades}/>
            {phase==='paused'&&<p className="survivors-durability-rule">{storeText.healthRule}</p>}

            <details hidden={phase==='paused'} className="survivors-store-upgrades"><summary>{storeText.upgrades}</summary><div className="survivors-rd-grid">
              <div className="survivors-rd-item">
                <div>
                  <strong>기본 생명력 (Vitality)</strong>
                  <small>최대 HP +15 (현재 Lv.{permanentUpgrades.vitality}/5)</small>
                </div>
                <button
                  type="button"
                  disabled={permanentUpgrades.vitality >= 5 || psiCredits < 200}
                  onClick={() => {
                    if (psiCredits >= 200 && permanentUpgrades.vitality < 5) {
                      saveMetaProgress(
                        { ...permanentUpgrades, vitality: permanentUpgrades.vitality + 1 },
                        psiCredits - 200,
                      );
                    }
                  }}
                >
                  강화 (200 PSI)
                </button>
              </div>

              <div className="survivors-rd-item">
                <div>
                  <strong>신속 기동 (Mobility)</strong>
                  <small>기본 이동속도 +15 (현재 Lv.{permanentUpgrades.mobility}/5)</small>
                </div>
                <button
                  type="button"
                  disabled={permanentUpgrades.mobility >= 5 || psiCredits < 250}
                  onClick={() => {
                    if (psiCredits >= 250 && permanentUpgrades.mobility < 5) {
                      saveMetaProgress(
                        { ...permanentUpgrades, mobility: permanentUpgrades.mobility + 1 },
                        psiCredits - 250,
                      );
                    }
                  }}
                >
                  강화 (250 PSI)
                </button>
              </div>

              <div className="survivors-rd-item">
                <div>
                  <strong>위기 분석력 (Intelligence)</strong>
                  <small>데이터 흡수 반경 +20 (현재 Lv.{permanentUpgrades.intelligence}/5)</small>
                </div>
                <button
                  type="button"
                  disabled={permanentUpgrades.intelligence >= 5 || psiCredits < 300}
                  onClick={() => {
                    if (psiCredits >= 300 && permanentUpgrades.intelligence < 5) {
                      saveMetaProgress(
                        { ...permanentUpgrades, intelligence: permanentUpgrades.intelligence + 1 },
                        psiCredits - 300,
                      );
                    }
                  }}
                >
                  강화 (300 PSI)
                </button>
              </div>

              <div className="survivors-rd-item">
                <div>
                  <strong>긴급 처치 키트 (First Aid)</strong>
                  <small>런당 1회 사망 시 50% HP로 부활 ({permanentUpgrades.firstAid > 0 ? '해금 완료' : '미보유'})</small>
                </div>
                <button
                  type="button"
                  disabled={permanentUpgrades.firstAid >= 1 || psiCredits < 1000}
                  onClick={() => {
                    if (psiCredits >= 1000 && permanentUpgrades.firstAid === 0) {
                      saveMetaProgress(
                        { ...permanentUpgrades, firstAid: 1 },
                        psiCredits - 1000,
                      );
                    }
                  }}
                >
                  {permanentUpgrades.firstAid > 0 ? '완료' : '해금 (1,000 PSI)'}
                </button>
              </div>

              <div className="survivors-rd-item">
                <div>
                  <strong>현장 재검토 (Reroll)</strong>
                  <small>레벨업 퍽 새로고침 기회 +1회 (현재 Lv.{permanentUpgrades.reroll}/3)</small>
                </div>
                <button
                  type="button"
                  disabled={permanentUpgrades.reroll >= 3 || psiCredits < 500}
                  onClick={() => {
                    if (psiCredits >= 500 && permanentUpgrades.reroll < 3) {
                      saveMetaProgress(
                        { ...permanentUpgrades, reroll: permanentUpgrades.reroll + 1 },
                        psiCredits - 500,
                      );
                    }
                  }}
                >
                  강화 (500 PSI)
                </button>
              </div>
            </div>

            </details><div className="survivors-actions-row">
              <button type="button" className="survivors-btn-primary" onClick={() => setShowRdModal(false)}>
                완료 및 닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ARSENAL & EVOLUTION ARCHIVE MODAL */}
      {showArsenalModal && (
        <div className="survivors-modal-backdrop">
          <div ref={arsenalDialogRef} role="dialog" aria-modal="true" aria-labelledby="survivors-arsenal-title" className="survivors-modal-content survivors-arsenal-dialog">
            <h2 id="survivors-arsenal-title" className="survivors-modal-title is-gold">{itemText.loadout_title}</h2>
            <p className="survivors-modal-sub">
              {itemText.evolution_rule}
            </p>

            <div className="survivors-recipes-grid">
              {(Object.entries(EVOLUTION_RECIPES)).map(([evoId, recipe]) => {
                const evo = PERK_CATALOG[evoId as PerkId];
                const weapon = PERK_CATALOG[recipe.weapon];
                const support = PERK_CATALOG[recipe.support];
                return (
                  <div key={evoId} className="survivors-recipe-card">
                    <div className="survivors-recipe-head">
                      <SurvivorsEquipmentIcon id={evoId as PerkId} level={1} />
                      <h4>{evo.name}</h4>
                    </div>
                    <div className="survivors-recipe-parts">
                      <span className="survivors-recipe-part">{weapon.name} ({activePerks[recipe.weapon] ?? 0}/5)</span>
                      <b>+</b>
                      <span className="survivors-recipe-part">{support.name} ({Math.min(1, activePerks[recipe.support] ?? 0)}/1)</span>
                    </div>
                    <progress aria-label={`${weapon.name} · ${itemText.equipment_progress}`} max={5} value={Math.min(5, activePerks[recipe.weapon] ?? 0)} />
                    <strong className="survivors-evolution-status">{(activePerks[evoId as PerkId] ?? 0)>0 ? itemText.evolution_complete : (activePerks[recipe.weapon] ?? 0)>=5 && (activePerks[recipe.support] ?? 0)>=1 ? itemText.evolution_ready : itemText.evolution_progress}</strong>
                    <p>{evo.description}</p>
                  </div>
                );
              })}
            </div>

            <div className="survivors-actions-row">
              <button type="button" className="survivors-btn-primary" onClick={() => setShowArsenalModal(false)}>
                도감 닫기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LEVEL UP MODAL */}
      {phase === 'levelup' && (
        <div className="survivors-modal-backdrop">
          <div ref={upgradeDialogRef} className="survivors-modal-content survivors-upgrade-dialog" role="dialog" aria-modal="true" aria-labelledby="survivors-upgrade-title">
            <h2 id="survivors-upgrade-title" className="survivors-modal-title is-gold">⚡ 안전 장비 & 역량 강화</h2>
            <p className="survivors-modal-sub">
              {kitText.choice}<span className="kit-keys">　·　{kitText.keys}</span>
            </p>

            <div className="survivors-perk-cards">
              {perkOptions.map((perk, index) => {
                const isEvo = perk.category === 'evolution';
                const previousId=isEvo ? equipmentAppearance(perk.id,1)?.base ?? perk.id : perk.id;
                const previousLevel=activePerks[previousId];
                return (
                  <div className="survivors-perk-option" key={perk.id}><button
                    type="button"
                    aria-keyshortcuts={String(index + 1)}
                    className={`survivors-perk-card ${isEvo ? 'is-evolution' : ''}`}
                    onClick={() => handleSelectPerk(perk.id)}
                  >
                    <div className="survivors-perk-card-icon"><SurvivorsEquipmentIcon id={perk.id} level={perk.level} /></div>
                    <div className="survivors-perk-card-info">
                      <h4>
                        {index + 1}. {perk.name}
                        <span>{isEvo ? '★ SUPER EVOLUTION' : `LV ${perk.level}`}</span>
                      </h4>
                      <p>{perk.description}</p>
                      {engineRef.current && <SurvivorsUpgradeStats compact id={perk.id} level={perk.level} previousId={previousId} previousLevel={previousLevel ?? 0} player={engineRef.current.state.player} inFloodlight={Boolean(engineRef.current.state.inFloodlight)} />}
                    </div>
                  </button><details className="survivors-perk-detail"><summary>{itemText.choice_details} · {perk.name}</summary>
                    <p>{perk.description}</p><SurvivorsEvolutionPreview id={perk.id} level={perk.level} active={activePerks} />
                    {engineRef.current && <SurvivorsUpgradeStats id={perk.id} level={perk.level} previousId={previousId} previousLevel={previousLevel ?? 0} player={engineRef.current.state.player} inFloodlight={Boolean(engineRef.current.state.inFloodlight)} />}
                    {perk.category !== 'support' && <div className="survivors-upgrade-preview">{previousLevel>0&&<SurvivorsEquipmentIcon id={previousId} level={previousLevel} />}<span>{itemText.upgrade_preview} →</span><SurvivorsEquipmentIcon id={perk.id} level={perk.level} /></div>}
                  </details></div>
                );
              })}
            </div>

            {rerollsLeft > 0 && (
              <div className="survivors-reroll-wrap">
                <button type="button" className="survivors-btn-reroll" onClick={handleRerollPerks}>
                  🎲 퍽 새로고침 (REROLL) — 잔여 {rerollsLeft}회 [R]
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PAUSE MODAL */}
      {phase === 'paused' && !accountabilityCase && !showRdModal && !showArsenalModal && !showContainerShop && !ultimateCoachOpen && (
        <div className="survivors-modal-backdrop">
          <div className="survivors-modal-content">
            <h2 className="survivors-modal-title">일시 정지</h2><button type="button" className="survivors-btn-secondary" onClick={openEncounterIntel}>{encounterIntelTitle}</button>
            <p className="survivors-modal-sub">현장 순찰이 일시 중단되었습니다.</p>
            <details className="survivors-session-settings"><summary>{safeSupplyText.customization}</summary>
              <SurvivorsDisplaySettings settings={displaySettings} onChange={changeDisplaySettings} saved={displaySaved}/><SurvivorsFeelSettings value={feelSettings} onChange={setFeelSettings}/>
              <SurvivorsAudioMixer audio={audioRef.current}/>
            </details>

            {relay && <RelayRecord relay={relay}/>}
            <section className="survivors-mission-brief" aria-label={combatText.objective_progress}><h3>{combatText.objective_progress}</h3><p>{operationText.brief}</p><p>{tacticsText.brief}</p>{engineRef.current && (() => {const p=operationProgress(engineRef.current.state);return <p>{operationText.modes[p.mode]} · {operationText.boss} {p.boss?'✓':'—'} · {operationText.zones} {p.zonesSecured}/{p.zones} · {operationText.controls} {p.controlsDone}/{p.controls}</p>;})()}<ol>{missionProgress.map(goal => <li key={goal.starIndex}><strong>{goal.title} · {goal.isCompleted ? combatText.objective_done : `${goal.currentValue}/${goal.targetValue}`}</strong><span>{goal.description}</span></li>)}</ol></section>
            <SurvivorsSupplyGuide activePerks={activePerks} />
            {engineRef.current&&<SurvivorsWorksiteBrief stage={engineRef.current.state.stage} hazards={engineRef.current.state.interactiveHazards} terrain={engineRef.current.state.terrain}/>}
            <div className="survivors-actions-row">
              {availableContainerShopWave!==null&&<button type="button" className="survivors-btn-primary" onClick={openContainerShop}>WAVE {availableContainerShopWave} 정비 보급 열기</button>}
              <button type="button" className="survivors-btn-secondary" onClick={openStore}>{storeText.shopEntry}</button>
              <button type="button" className="survivors-btn-secondary" onClick={openArsenal}>{focusText.equipment}</button>
              <button type="button" className="survivors-btn-secondary" onClick={() => setShowManual(true)}>{gameManualText('open')}</button>
              <button
                type="button"
                className="survivors-btn-primary"
                onClick={() => {
                  if (engineRef.current) {
                    engineRef.current.setPaused(false);
                    setPhase('playing');
                    lastTimeRef.current = performance.now();
                  }
                }}
              >
                순찰 재개
              </button>
              <button type="button" className="survivors-btn-secondary" onClick={exitSession}>
                메인으로 나가기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DEFEAT MODAL */}
      {phase === 'defeat' && (
        <div className="survivors-modal-backdrop">
          <div ref={resultDialogRef} className="survivors-modal-content survivors-result-dialog" data-outcome="defeat" role="dialog" aria-modal="true" aria-labelledby="survivors-result-title">
            <div className="survivors-result-body" tabIndex={0}>
            {relay && <RelayRecord relay={relay}/>}
            <SurvivorsTerrainRecord record={engineRef.current?.state.terrainRecord} stage={selectedStage} difficulty={selectedDifficulty} victory={false}/>
            <h2 id="survivors-result-title" className="survivors-modal-title is-red"><ShieldAlert aria-hidden="true"/>{resultText.dangerTitle}</h2>
            {engineRef.current&&<SurvivorsOperationStoryResult record={operationHandoff(engineRef.current.state)} stage={engineRef.current.state.stage}/>}
            <p className="survivors-modal-sub">
              {resultText.defeat_description}
            </p>
            {lastDamage && <p className="survivors-modal-sub">{combatText.damage_prefix}: {combatText.damage_sources[lastDamage.source]} · −{lastDamage.amount} HP</p>}
            <p className="survivors-modal-sub">{lastDamage?.source==='RUNAWAY_CART'?terrainText.retryCart:lastDamage?.source==='GAS_LEAK'?terrainText.retryGas:lastDamage?.source==='FALLING_DEBRIS'||lastDamage?.source==='CRANE_DROP'?terrainText.retryFall:terrainText.retryDefault}</p>
            <p className="survivors-modal-sub">{combatText.retry_hint}</p>

            <SurvivorsResultSummary credits={engineRef.current?.state.psiCredits??0} stats={[
              {label:resultText.survival,value:formatTime(gameTime)},
              {label:resultText.score,value:score.toLocaleString()},
              {label:resultText.controlled,value:`${kills}건`},
            ]}/>

            </div>
            <div className="survivors-actions-row survivors-result-actions">
              <button type="button" className="survivors-btn-secondary" onClick={()=>setShowBonusStage(true)}>{bonusText.entry}</button>
              <button
                type="button"
                className="survivors-btn-primary"
                onClick={() => {
                  initGame(selectedChar, selectedStage);
                  if(engineRef.current)retryVoiceRunsRef.current.add(engineRef.current);
                }}
              >
                {resultText.retry_ready}
              </button>
              <button type="button" className="survivors-btn-secondary" onClick={exitSession}>
                현장 복귀
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY MODAL */}
      {phase === 'victory' && (
        <div className="survivors-modal-backdrop">
          <div ref={resultDialogRef} className="survivors-modal-content survivors-result-dialog" data-outcome="victory" role="dialog" aria-modal="true" aria-labelledby="survivors-result-title">
            <div className="survivors-result-body" tabIndex={0}>
            {relay && <RelayRecord relay={relay}/>}
            <SurvivorsTerrainRecord record={engineRef.current?.state.terrainRecord} stage={selectedStage} difficulty={selectedDifficulty} victory={phase==='victory'}/>
            <h2 id="survivors-result-title" className="survivors-modal-title is-green">
              <Trophy aria-hidden="true"/>{engineRef.current?.state.stage ? `STAGE ${String(engineRef.current.state.stage.stageNumber).padStart(2, '0')} 클리어!` : '야간 무사고 달성 완료!'}
            </h2>
            <p className="survivors-modal-sub">
              {engineRef.current?.state.stage ? `${engineRef.current.state.stage.name} (${engineRef.current.state.stage.subtitle}) 구역을 안전하게 사수했습니다!` : '3분간의 극한 야간 타설 현장을 단 한 건의 사고 없이 안전하게 사수했습니다!'}
            </p>

            <SurvivorsResultSummary credits={engineRef.current?.state.psiCredits??0} stats={[
              {label:resultText.grade,value:operationText.grades[engineRef.current?.state.starsEarned.filter(Boolean).length??0]??'',tone:'success'},
              {label:resultText.finalScore,value:score.toLocaleString()},
              {label:resultText.totalControlled,value:`${kills}건`},
              {label:resultText.environment,value:`${engineRef.current?.state.environmentalKills??0}건`,tone:'cyan'},
              {label:resultText.mastery,value:engineRef.current?.state.signatureMastery?.zeroDay?'ZERO DAY ×3':`BEST ×${engineRef.current?.state.signatureMastery?.best??0}`},
            ]}/>
            {clearReward&&<section className="survivors-clear-reward"><h3>{recreationText.stageReward} +{clearReward.total} PSI</h3><p>{challengeText[selectedDifficulty]} · {challengeText.bestRecord} ★{readDifficultyClearRecords()[selectedStage]?.[selectedDifficulty]??engineRef.current?.state.starsEarned.filter(Boolean).length??0}/3</p><p>{recreationText.clearPay} +{clearReward.clear} · {recreationText.firstClear} +{clearReward.first} · {recreationText.masteryPay} +{clearReward.mastery}</p><p>{recreationText.progress.replace('{count}',String(completedStages.length))}</p>{clearReward.first>0&&PINBALL_TABLE_IDS.filter(id=>id!=='factory'&&pinballTableProgress(id,completedStages).unlocked&&!pinballTableProgress(id,completedStages.filter(stage=>stage!==selectedStage)).unlocked).map(id=><p key={id}><strong>{recreationText.newTable} · {recreationText.themes[id].name}</strong><br/>{recreationText.themes[id].detail}</p>)}<SurvivorsPinballUnlockPreview completedStages={completedStages}/></section>}
            {settlementFailed&&<p role="alert">{recreationText.saveFailed}<button type="button" onClick={()=>engineRef.current&&settleRun(engineRef.current)}>{recreationText.retry}</button></p>}
            <p className="survivors-story-result">{operationText.handoff}</p>
            {clearGearWear.length>0&&<section className="survivors-clear-maintenance"><h3>{storeText.clearWear} · −{STORE_CLEAR_WEAR}</h3>{clearGearWear.map(id=><p key={id}>{storeText.items[id as keyof typeof storeText.items].name} · {storeText.durability} {itemDurability(storeInventory,id)}/100 {itemDurability(storeInventory,id)===0?storeText.broken:''}</p>)}</section>}
            {storeMessage===storeText.failure&&<p role="alert">{storeMessage}</p>}
            {/* 3-STAR CHALLENGES DEBRIEFING */}
            {engineRef.current?.state.stage && (
              <div className="survivors-stage-debriefing">
                <h4 className="survivors-debriefing-title">⭐ 스테이지 미션 달성 현황</h4>
                <div className="survivors-star-checklist">
                  {engineRef.current.state.stage.starChallenges.map((star, idx) => {
                    const isEarned = engineRef.current?.state.starsEarned[idx];
                    return (
                      <div key={star.starIndex} className={`survivors-star-item ${isEarned ? 'is-earned' : ''}`}>
                        <div className="survivors-star-badge">{isEarned ? '⭐' : '⚪'}</div>
                        <div className="survivors-star-info">
                          <strong>{star.title}</strong>
                          <p>{star.description}</p>
                        </div>
                        <span className="survivors-star-progress">
                          {isEarned ? '달성 완료' : `${star.currentValue} / ${star.targetValue}`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {PATROL_STAGES[selectedStage].narrative && <p className="survivors-story-result">{engineRef.current?.state.starsEarned[1] ? PATROL_STAGES[selectedStage].narrative!.success : PATROL_STAGES[selectedStage].narrative!.residual}</p>}
            <SurvivorsGrowthRecord records={growthRecords} characterId={selectedChar}/>
            <SurvivorsHandoffResult record={engineRef.current?operationHandoff(engineRef.current.state):null}/>
            {engineRef.current&&<SurvivorsOperationStoryResult record={operationHandoff(engineRef.current.state)} stage={engineRef.current.state.stage}/>}
            <p role={growthSaveFailed?'alert':'status'}>{growthSaveFailed?growthText.growth_unsaved:growthText.growth_saved}</p>
            {growthSaveFailed&&<button type="button" onClick={()=>persistGrowth(growthRecords)}>{growthText.growth_retry}</button>}
            {accountabilityMemory(accountability)&&<p className="survivors-story-result">{accountabilityMemory(accountability)}</p>}
            </div>
            <div className="survivors-actions-row survivors-result-actions">
              <button type="button" className="survivors-btn-secondary" onClick={()=>setShowBonusStage(true)}>{bonusText.entry}</button>
              {(() => {
                const stageList = STAGE_IDS;
                const currentIdx = stageList.indexOf(selectedStage);
                const nextStage = currentIdx >= 0 && currentIdx < stageList.length - 1 ? stageList[currentIdx + 1] : null;

                if (nextStage) {
                  return (
                    <button
                      type="button"
                      className="survivors-btn-primary"
                      onClick={() => {
                        setSelectedStage(nextStage);
                        setStageChapter(Math.floor(STAGE_IDS.indexOf(nextStage)/10));
                        initGame(selectedChar, nextStage);
                      }}
                    >
                      {resultText.next_ready}
                    </button>
                  );
                }
                return null;
              })()}
              <button
                type="button"
                className="survivors-btn-secondary"
                onClick={() => {
                  initGame(selectedChar, selectedStage);
                }}
              >
                {resultText.retry_ready}
              </button>
              <button type="button" className="survivors-btn-secondary" onClick={exitSession}>
                현장 복귀
              </button>
            </div>
          </div>
        </div>
      )}
      {showBonusStage&&<SurvivorsBonusStage completedStages={completedStages} characterId={selectedChar} audioMuted={audioMuted} onReward={earned=>saveMetaProgress(permanentUpgrades,settlePatrolCredits(creditsRef.current,earned,0))} onClose={()=>setShowBonusStage(false)}/>}
      {accountabilityCase&&<SurvivorsAccountabilityEvent key={accountabilityCase.id} incident={accountabilityCase} state={accountability} portraitUri={CHARACTER_PROFILES.kang_taesik.portraitUri}
        onEvidence={()=>audioRef.current.playDecisionCue('evidence')}
        onDecide={(action,evidence)=>{
          const next=decideAccountability(accountability,accountabilityCase,action,evidence);
          setAccountability(next);
          try{localStorage.setItem(ACCOUNTABILITY_SAVE_KEY,writeAccountability(next));}catch{/* Session memory remains available. */}
          const outcome=next.decisions.at(-1)!.outcome;
          audioRef.current.playDecisionCue(outcome==='site_excluded'?'exclude':outcome==='review_hold'?'hold':'record');
          return accountabilityResult(outcome);
        }}
        onContinue={()=>{setAccountabilityCase(null);audioRef.current.setDialogueFocus(false);audioRef.current.stopScore();engineRef.current?.setPaused(false);setPhase('playing');lastTimeRef.current=performance.now();}}
        onLeave={()=>{setAccountabilityCase(null);audioRef.current.setDialogueFocus(false);exitSession();}}
      />}
      {showContainerShop && engineRef.current && (
        <SurvivorsContainerShop
          completedWave={containerShopWave}
          gameState={engineRef.current.state}
          onContinue={() => {
            setShowContainerShop(false);
            setWaveSupplyNotice(null);
            if (engineRef.current) {
              engineRef.current.setPaused(false);
              setPhase('playing');
              lastTimeRef.current = performance.now();
            }
          }}
          playSfx={playSfx}
        />
      )}
    </div>
  );
}
