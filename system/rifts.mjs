// Rifts Ultimate Edition - Foundry VTT System v14
import { RiftsActorDocument } from "./documents/actor.mjs";
import { RiftsItemDocument } from "./documents/item.mjs";
import { RiftsActorSheet } from "./sheets/actor-sheet.mjs";
import { RiftsItemSheet } from "./sheets/item-sheet.mjs";

Hooks.on("init", () => {
  // Register Handlebars helpers
  Handlebars.registerHelper("eq", (a, b, options) => {
    if (a === b) return options.fn(this);
    return options.inverse(this);
  });

  Handlebars.registerHelper("concat", (a, b) => {
    return a + b;
  });

  Handlebars.registerHelper("lookup", (obj, key) => {
    return obj[key];
  });

  // Register custom document classes
  CONFIG.Actor.documentClass = RiftsActorDocument;
  CONFIG.Item.documentClass = RiftsItemDocument;

  // Register sheet classes
  ActorSheetConfig.registerSheet("rifts", RiftsActorSheet, {
    types: ["character", "npc", "vehicle"],
    makeDefault: true
  });

  ItemSheetConfig.registerSheet("rifts", RiftsItemSheet, {
    types: ["weapon", "armor", "spell", "psychicpower", "skill", "occ", "equipment", "magicitem"],
    makeDefault: true
  });

  // System configuration
  CONFIG.Rifts = {
    attributes: ["iq", "me", "ma", "ps", "pp", "pe", "pb", "spd"],
    damageTypes: ["sdc", "hp", "mdc"],
    combatStats: ["initiative", "strike", "parry", "dodge", "disarm", "pullPunch", "rollWithImpact", "entangle", "attacksPerMelee"],
    saves: ["comaDeath", "disease", "poisonLethal", "poisonNonLethal", "drugs", "insanity", "curses", "magic", "horrorFactor"]
  };
});

Hooks.on("ready", () => {
  console.log("Rifts Ultimate Edition system loaded");
});
