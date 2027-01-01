// CampaignAtlas — ordered runtime bootstrap
// This file stays as the single <script type="module"> entry point.
// Feature code is loaded in a fixed order from ./modules/ so existing
// cross-feature behavior remains unchanged while the codebase is split up.

import { app, aiLookupConfigured, db, storage, auth, provider, signInWithPopup, signOut }
  from "./firebase.js";

import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword, sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
  collection, getDocs, addDoc, doc, getDoc,
  setDoc, updateDoc, deleteDoc, query, where, limit, writeBatch, runTransaction, increment, orderBy, startAfter, documentId, onSnapshot
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

import { ref, getDownloadURL, uploadBytes, getBlob }
  from "https://www.gstatic.com/firebasejs/12.16.0/firebase-storage.js";

// AI Logic is loaded only when the user explicitly starts a lookup.
let aiLookupModel = null;
async function lookupAI(prompt) {
  if (!aiLookupConfigured) throw Error('Firebase AI Logic is not configured. Register App Check first.');
  if (!auth.currentUser) throw Error('Sign in before searching.');
  if (!aiLookupModel) {
    const { getAI, getGenerativeModel, GoogleAIBackend } =
      await import('https://www.gstatic.com/firebasejs/12.16.0/firebase-ai.js');
    aiLookupModel = getGenerativeModel(getAI(app, { backend: new GoogleAIBackend() }), {
      model: 'gemini-3.8-flash',
      tools: [{ googleSearch: {} }]
    });
  }
  const result = await aiLookupModel.generateContent(prompt);
  return {
    text: result.response.text(),
    metadata: result.response.candidates?.[0]?.groundingMetadata || null
  };
}

// The feature files are intentionally loaded as ordered browser scripts.
// This is the lowest-risk way to split the existing app without changing
// its shared runtime state or requiring a bundler.
window.__DND_VAULT_DEPS__ = Object.freeze({
  db, storage, auth, provider, signInWithPopup, signOut,
  onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendPasswordResetEmail,
  collection, getDocs, addDoc, doc, getDoc,
  setDoc, updateDoc, deleteDoc, query, where, limit, writeBatch, runTransaction, increment, orderBy, startAfter, documentId, onSnapshot,
  ref, getDownloadURL, uploadBytes, getBlob,
  lookupAI, aiLookupConfigured,
  notificationsAvailable:()=>window.AccountNotifications?.enabled===true,
});

const ASSET_VERSION = "20270101-arcana-necromancer-v1";

// Keep the optional character-engine styles cache-versioned with the scripts.
if (!document.querySelector('link[data-character-adobe-integration]')) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL(`../css/character-adobe-integration.css?v=${ASSET_VERSION}`, import.meta.url).href;
  link.dataset.characterAdobeIntegration = 'true';
  document.head.appendChild(link);
}

// Order matters: rules and stores precede their UI adapters; authentication starts last.
const FEATURE_FILES = [
  "./modules/shared-catalogue-policy.js",
  "./modules/campaign-rules.js",
  "./modules/campaign-deletion-store.js",
  "./modules/campaign-workspace-store.js",
  "./modules/campaign-information-store.js",
  "./modules/chapter-notes-store.js",
  "./modules/campaign-journal-store.js",
  "./modules/campaign-map-store.js",
  "./modules/campaign-map-media.js",
  "./modules/campaign-map-transfer.js",
  "./modules/campaign-one-shots-store.js",
  "./modules/campaign-creatures.js",
  "./modules/personal-creature-library.js",
  "./modules/campaign-encounters.js",
  "./modules/character-pinned-item-data.js",
  "./modules/character-pinned-items.js",
  "./modules/character-item-containers.js",
  "./modules/character-magic-item-choices.js",
  "./modules/character-equipment.js",
  "./modules/character-magic-armor.js",
  "./modules/character-magic-item-data.js",
  "./modules/character-magic-items.js",
  "./modules/account-notification-events.js",
  "./modules/campaign-store.js",
  "./modules/campaign-appearance.js",
  "./modules/campaign-appearance-store.js",
  "./modules/core.js",
  "./modules/character-legacy-options.js",
  "./modules/character-species-resource-data.js",
  "./modules/character-species-resources.js",
  "./modules/character-species-forms.js",
  "./modules/character-species-healing.js",
  "./modules/character-origin-facts.js",
  "./modules/character-origin-mechanics.js",
  "./modules/character-race-catalog.js",
  "./modules/character-expanded-race-data.js",
  "./modules/character-background-data.js",
  "./modules/character-expanded-background-data.js",
  "./modules/character-backgrounds.js",
    "./modules/character-background-features.js",
  "./modules/character-rules-2024.js",
  "./modules/character-species-feature-data.js",
  "./modules/character-species-descriptions.js",
  "./modules/character-rules.js",
  "./modules/character-race-size-data.js",
  "./modules/character-size-guidance.js",
  "./modules/character-subclass-data.js",
  "./modules/character-expanded-subclass-data.js",
  "./modules/character-srd-class-data.js",
  "./modules/character-subclass-feature-data.js",
  "./modules/character-class-progression.js",
  "./modules/character-rules-catalog-store.js",
  "./modules/character-feat-data.js",
  "./modules/character-feat-reference.js",
  "./modules/character-personal-feats.js",
  "./modules/character-feat-mechanics-data.js",
  "./modules/character-feat-rules.js",
  "./modules/character-feat-forms.js",
  "./modules/character-spell-effect-data.js",
  "./modules/character-spell-summaries.js",
  "./modules/character-catalog.js",
  "./modules/character-divine-channel.js",
  "./modules/character-class-feature-choices.js",
  "./modules/character-monk-martial-arts.js",
  "./modules/character-class-movement.js",
  "./modules/character-barbarian-rage.js",
  "./modules/character-barbarian-subclasses.js",
  "./modules/character-subclass-spell-data.js",
  "./modules/character-subclass-mechanics.js",
  "./modules/character-bard-subclasses.js",
  "./modules/character-cleric-subclasses.js",
  "./modules/character-druid-subclasses.js",
  "./modules/character-fighter-subclasses.js",
  "./modules/character-monk-subclasses.js",
  "./modules/character-paladin-subclasses.js",
  "./modules/character-ranger-subclasses.js",
  "./modules/character-rogue-subclasses.js",
  "./modules/character-sorcerer-subclasses.js",
  "./modules/character-subclass-expanded-spell-data.js",
  "./modules/character-warlock-subclasses.js",
  "./modules/character-wizard-subclasses.js",
  "./modules/character-artificer-subclasses.js",
  "./modules/character-subclass-runtime.js",
  "./modules/character-languages.js",
  "./modules/character-paladin-auras.js",
  "./modules/character-build-validation.js",
  "./modules/character-adobe-data.js",
  "./modules/character-play-rules.js",
  "./modules/character-actions.js",
  "./modules/character-attack-progression.js",
  "./modules/character-story.js",
  "./modules/character-journal-ui.js",
  "./modules/character-adventure-log-ui.js",
  "./modules/character-progression.js",
  "./modules/character-wild-shape.js",
  "./modules/character-druid-spellcasting.js",
  "./modules/character-wild-companion.js",
  "./modules/character-druid-conversions.js",
  "./modules/character-cleric-intervention.js",
  "./modules/character-companion-equipment.js",
  "./modules/character-carrying.js",
  "./modules/character-modifiers.js",
  "./modules/character-sheet-model.js",
  "./modules/character-sheet-store.js",
  "./modules/character-overview-ui.js",
  "./modules/character-languages-ui.js",
  "./modules/character-play-ui.js",
  "./modules/character-point-buy-ui.js",
  "./modules/character-inventory-ui.js",
  "./modules/character-action-ui.js",
  "./modules/character-sheet.js",
  "./modules/character-equipment-ui.js",
  "./modules/character-catalog-ui.js",
  "./modules/character-adventure-log.js",
  "./modules/character-feat-reactions.js",
  "./modules/character-feat-combat.js",
  "./modules/character-paper-attacks.js",
  "./modules/character-paper-magic.js",
  "./modules/character-paper-gear-rows.js",
  "./modules/character-paper-gear-layout.js",
  "./modules/character-paper-inventory.js",
  "./modules/character-paper-weight.js",
  "./modules/character-paper-weight-fields.js",
  "./modules/character-item-resources.js",
  "./modules/character-paper-resources.js",
  "./modules/character-paper-combat.js",
  "./modules/character-tool-checks.js",
  "./modules/character-hit-point-options.js",
  "./modules/character-companion-hit-points.js",
  "./modules/character-rest-recovery.js",
  "./modules/character-rule-choice-data.js",
  "./modules/character-subclass-planning.js",
  "./modules/character-adobe-stack-plan.js",
  "./modules/character-racial-trait-text.js",
  "./modules/character-sheet-settings.js",
  "./modules/character-adobe-engine.js",
  "./modules/character-additional-spells.js",
  "./modules/character-spellcasting.js",
  "./modules/images.js",
  "./modules/catalog-cache.js",
  "./modules/data.js",
  "./modules/dm-approval.js",
  "./modules/invitations.js",
  "./modules/library-state.js",
  "./modules/dashboard.js",
  "./modules/campaign-home.js",
  "./modules/campaign-items.js",
  "./modules/library.js",
  "./modules/admin.js",
  "./modules/player.js",
  "./modules/dm-tools.js",
  "./modules/campaign-workspace-ui.js",
  "./modules/campaign-journal-images.js",
  "./modules/campaign-world-builder-ui.js",
  "./modules/campaign-creatures-ui.js",
  "./modules/campaign-chapters-ui.js",
  "./modules/campaign-encounters-ui.js",
  "./modules/campaign-one-shots-ui.js",
  "./modules/campaign-rules-ui.js",
  "./modules/campaign-information.js",
  "./modules/chapter-notes-ui.js",
  "./modules/campaign-journal-ui.js",
  "./modules/campaign-map-ui.js",
  "./modules/site-help-data.js",
  "./modules/site-help.js",
  "./modules/ai-lookup.js",
  "./modules/site-confirmation.js",
  "./modules/sheet-navigation.js",
  "./modules/navigation-state.js",
  "./modules/app-shell.js",
  "./modules/campaign-appearance-ui.js",
  "./modules/dm-workspace-shell.js",
  "./modules/character-workspace.js",
  "./modules/page-editors.js",
  "./modules/account-notification-feed.js",
  "./modules/account-notifications.js",
  "./modules/ui-auth.js"
];

/** Load one shared-scope feature script and fail startup if it cannot be fetched. */
function loadFeatureScript(relativePath) {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const moduleUrl = new URL(relativePath, import.meta.url);
    moduleUrl.searchParams.set("v", ASSET_VERSION);
    script.src = moduleUrl.href;
    script.async = false;
    script.dataset.dndVaultModule = relativePath;
    script.onload = () => resolve();
    script.onerror = () => {script.remove();reject(new Error(`Failed to load ${relativePath}`));};
    document.head.appendChild(script);
  });
}

// Code assets are public and contain no account data. Reuse one in-flight load.
function createOptionalFeatureLoader(features) {
  const requests=new Map(),preloads=new Map();
  function preload(file) {
    if(requests.has(file)||preloads.has(file))return;
    const link=document.createElement('link'),url=new URL(file,import.meta.url);
    url.searchParams.set('v',ASSET_VERSION);link.rel='preload';link.as='script';link.href=url.href;
    link.onerror=()=>{if(preloads.get(file)===link)preloads.delete(file);link.remove();};
    preloads.set(file,link);document.head.appendChild(link);
  }
  function loadOnce(file) {
    if(!requests.has(file)) {
      const request=loadFeatureScript(file).catch(error=>{
        requests.delete(file);preloads.get(file)?.remove();preloads.delete(file);console.warn('[CampaignAtlas] Optional tool failed to load:',error);
        throw new Error('Character tools could not load. Try opening the sheet again.');
      });
      requests.set(file,request);
    }
    return requests.get(file);
  }
  return Object.freeze({async ensure(key){
    if(!Object.hasOwn(features,key))throw new Error('Unknown character tool.');
    // Preserve wrapper order and retain completed scripts when a later file fails.
    const files=Array.isArray(features[key])?features[key]:[features[key]];
    // Fetch only after an explicit tool request. The first script starts below;
    // the rest download together, while successful execution stays strictly ordered.
    for(const file of files.slice(1))preload(file);
    for(const file of files)await loadOnce(file);
  }});
}
window.CampaignOptionalFeatures=createOptionalFeatureLoader({
  creatureCatalogue:"./modules/campaign-monster-catalog-ui.js",
  sheetPrint:"./modules/character-sheet-print.js",
  sheetTools:[
    "./modules/character-item-resource-data.js",
    "./modules/character-creature-data.js",
    "./modules/character-creature-data-1.js",
    "./modules/character-creature-data-2.js",
    "./modules/character-creature-data-3.js",
    "./modules/character-creature-data-4.js",
    "./modules/character-mascot-data.js",
    "./modules/character-adobe-builder-ui.js",
    "./modules/character-hit-point-ui.js",
    "./modules/character-companion-rules.js",
    "./modules/character-adobe-pages.js",
    "./modules/character-rest-recovery-ui.js",
    "./modules/character-companion-hp-ui.js",
    "./modules/character-paper-combat-ui.js",
    "./modules/character-tool-check-ui.js",
  "./modules/character-carrying-ui.js",
    "./modules/character-item-resource-ui.js",
    "./modules/character-paper-resource-ui.js",
  "./modules/character-magic-variant-ui.js",
  "./modules/character-paper-magic-ui.js",
  "./modules/character-paper-inventory-ui.js",
  "./modules/character-paper-gear-catalog.js",
  "./modules/character-paper-gear-catalog-ui.js",
  "./modules/character-paper-gear-ui.js",
  "./modules/character-companion-equipment-ui.js",
  "./modules/character-item-containers-ui.js",
    "./modules/character-named-equipment-ui.js",
    "./modules/character-adobe-fields.js",
    "./modules/character-adobe-print-plan.js",
    "./modules/character-adobe-print-overflow.js",
    "./modules/character-paper-log-ui.js",
    "./modules/character-paper-icons-ui.js",
    "./modules/character-modifier-ui.js",
    "./modules/character-adobe-build-plan.js",
    "./modules/character-story-selections.js",
    "./modules/character-adobe-flyout-menu.js",
    "./modules/character-adobe-skill-help.js",
    "./modules/character-attack-access.js",
    "./modules/character-adobe-attack-menu.js",
    "./modules/character-adobe-background-choice-ui.js",
    "./modules/character-adobe-background-feature-ui.js",
  "./modules/character-adobe-inline-build.js",
  "./modules/character-starting-equipment.js",
    "./modules/character-adobe-equipment-ui.js",
    "./modules/character-adobe-druid-forms-ui.js",
    "./modules/character-sheet-settings-ui.js",
    "./modules/character-adobe-class-ui.js",
    "./modules/character-adobe-ability-ui.js",
    "./modules/character-size-guidance-ui.js",
    "./modules/character-personal-feat-ui.js",
    "./modules/character-adobe-feat-ui.js",
    "./modules/character-feat-forms-ui.js",
    "./modules/character-species-forms-ui.js",
    "./modules/character-species-healing-ui.js",
    "./modules/character-adobe-spell-ui.js",
    "./modules/character-adobe-additional-spell-ui.js",
    "./modules/character-adobe-spell-list-ui.js",
    "./modules/character-paper-weight-ui.js",
    "./modules/character-adobe-choice-ui.js",
    "./modules/character-dm-notes-ui.js",
    "./modules/character-adobe-stack-ui.js",
    "./modules/character-adobe-view.js",
    "./modules/character-creature-ui.js",
    "./modules/character-spell-component-data.js",
    "./modules/character-wild-shape-ui.js",
    "./modules/character-wild-companion-ui.js",
    "./modules/character-druid-conversions-ui.js",
    "./modules/character-spellcasting-ui.js",
    "./modules/character-cleric-blessed-strikes-ui.js",
    "./modules/character-cleric-intervention-ui.js"
  ]
});

// Preload downloads in parallel; execution below stays ordered for shared-scope dependencies.
for (const file of FEATURE_FILES) {
  const preload=document.createElement('link');preload.rel='preload';preload.as='script';
  const url=new URL(file,import.meta.url);url.searchParams.set('v',ASSET_VERSION);preload.href=url.href;document.head.append(preload);
}
try {
  for (const file of FEATURE_FILES) {
    await loadFeatureScript(file);
  }
  delete window.__DND_VAULT_DEPS__;
  document.dispatchEvent(new Event('campaignatlas:ready'));
} catch (error) {
  console.error("[CampaignAtlas] Modular bootstrap failed:", error);
  document.dispatchEvent(new Event('campaignatlas:failed'));
  const display = document.getElementById("userDisplay");
  if (display) display.textContent = "App failed to load";
}
