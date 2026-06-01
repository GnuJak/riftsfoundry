// Rifts Actor Document
// Data model is defined in systemData.json

const RIFTS_ATTRIBUTES = {
  iq: { name: "I.Q.", label: "Intelligence Quotient", group: "mental" },
  me: { name: "M.E.", label: "Mental Endurance", group: "mental" },
  ma: { name: "M.A.", label: "Mental Affinity", group: "mental" },
  ps: { name: "P.S.", label: "Physical Strength", group: "physical" },
  pp: { name: "P.P.", label: "Physical Prowess", group: "physical" },
  pe: { name: "P.E.", label: "Physical Endurance", group: "physical" },
  pb: { name: "P.B.", label: "Physical Beauty", group: "physical" },
  spd: { name: "Spd", label: "Speed", group: "physical" }
};

const RIFTS_DAMAGE_TYPES = {
  sdc: { name: "S.D.C.", label: "Structural Damage Capacity" },
  hp: { name: "Hit Points", label: "Hit Points" },
  mdc: { name: "M.D.C.", label: "Mega Damage Capacity" }
};

export class RiftsActorDocument extends Actor {
  // Calculate attribute bonuses
  getAttributeBonuses() {
    const attrs = this.system.attributes;
    const bonuses = {};

    // I.Q. 16+: bonus to all skill percentages
    if (attrs.iq?.value >= 16) {
      bonuses.iqSkillBonus = Math.min((attrs.iq.value - 15) * 1, 16);
    } else {
      bonuses.iqSkillBonus = 0;
    }

    // P.S. 16+: damage bonus in hand-to-hand
    if (attrs.ps?.value >= 16) {
      bonuses.psDamageBonus = Math.min((attrs.ps.value - 15) * 1, 15);
    } else {
      bonuses.psDamageBonus = 0;
    }

    // P.P. 16+: strike, parry, dodge bonus
    if (attrs.pp?.value >= 16) {
      bonuses.ppCombatBonus = Math.min(Math.floor((attrs.pp.value - 15) / 2), 8);
    } else {
      bonuses.ppCombatBonus = 0;
    }

    // P.E. 16+: save vs coma/death, disease, poison, magic
    if (attrs.pe?.value >= 16) {
      bonuses.peSaveBonus = Math.min(Math.floor((attrs.pe.value - 15) / 2), 8);
    } else {
      bonuses.peSaveBonus = 0;
    }

    // M.E. 16+: save vs psionic, insanity
    if (attrs.me?.value >= 16) {
      bonuses.meSaveBonus = Math.min(Math.floor((attrs.me.value - 15) / 2), 8);
    } else {
      bonuses.meSaveBonus = 0;
    }

    // M.A. 16+: trust/intimidate bonus
    if (attrs.ma?.value >= 16) {
      bonuses.maCharismaBonus = Math.min(((attrs.ma.value - 15) * 5), 97);
    } else {
      bonuses.maCharismaBonus = 0;
    }

    // P.B. 16+: charm/impress bonus
    if (attrs.pb?.value >= 16) {
      bonuses.pbCharmBonus = Math.min(((attrs.pb.value - 15) * 5), 92);
    } else {
      bonuses.pbCharmBonus = 0;
    }

    return bonuses;
  }

  // Calculate combat bonuses from H2H skill
  getH2HBonuses() {
    const h2h = this.system.h2h;
    const level = h2h?.level ?? 0;
    if (level === 0) return {};

    const bonuses = {
      strike: 0, parry: 0, dodge: 0, damage: 0,
      disarm: 0, pullPunch: 0, rollWithImpact: 0,
      entangle: 0, initiative: 0, attacksPerMelee: 0,
      criticalThreshold: 20, knockoutThreshold: 20,
      deathBlowThreshold: 20,
      moves: []
    };

    // Hand to Hand: Basic
    if (h2h?.type === "basic") {
      if (level >= 1) { bonuses.pullPunch += 2; bonuses.rollWithImpact += 2; bonuses.attacksPerMelee = 4; }
      if (level >= 2) { bonuses.parry += 2; bonuses.dodge += 2; }
      if (level >= 4) { bonuses.attacksPerMelee += 1; }
      if (level >= 5) { bonuses.strike += 1; bonuses.disarm += 1; }
      if (level >= 6) { bonuses.criticalThreshold = 19; }
      if (level >= 7) { bonuses.damage += 2; }
      if (level >= 9) { bonuses.attacksPerMelee += 1; }
      if (level >= 10) { bonuses.pullPunch += 2; bonuses.rollWithImpact += 2; }
      if (level >= 11) { bonuses.parry += 1; bonuses.dodge += 1; }
      if (level >= 12) { bonuses.strike += 1; }
      if (level >= 13) { bonuses.moves.push("critFromBehind"); }
      if (level >= 14) { bonuses.damage += 2; }
      if (level >= 15) { bonuses.attacksPerMelee += 1; }
    }

    // Hand to Hand: Expert
    if (h2h?.type === "expert") {
      if (level >= 1) { bonuses.pullPunch += 2; bonuses.rollWithImpact += 2; bonuses.attacksPerMelee = 4; bonuses.moves.push("kick1d8"); }
      if (level >= 2) { bonuses.parry += 3; bonuses.dodge += 3; bonuses.pullPunch += 1; }
      if (level >= 3) { bonuses.strike += 2; bonuses.disarm += 2; bonuses.moves.push("karatePunch"); }
      if (level >= 4) { bonuses.attacksPerMelee += 1; }
      if (level >= 5) { bonuses.moves.push("karateKick"); }
      if (level >= 6) { bonuses.criticalThreshold = 18; }
      if (level >= 7) { bonuses.moves.push("pairedWeapons", "backhandStrike"); }
      if (level >= 8) { bonuses.moves.push("bodyFlip"); }
      if (level >= 9) { bonuses.attacksPerMelee += 1; bonuses.disarm += 1; }
      if (level >= 10) { bonuses.damage += 3; }
      if (level >= 11) { bonuses.knockoutThreshold = 18; }
      if (level >= 12) { bonuses.parry += 2; bonuses.dodge += 2; }
      if (level >= 13) { bonuses.moves.push("critFromBehind", "tripleDamage"); }
      if (level >= 14) { bonuses.attacksPerMelee += 1; }
      if (level >= 15) { bonuses.deathBlowThreshold = 20; bonuses.moves.push("deathBlow"); }
    }

    // Hand to Hand: Martial Arts
    if (h2h?.type === "martialArts") {
      if (level >= 1) { bonuses.pullPunch += 3; bonuses.rollWithImpact += 3; bonuses.attacksPerMelee = 4; bonuses.moves.push("bodyFlip"); }
      if (level >= 2) { bonuses.parry += 3; bonuses.dodge += 3; bonuses.strike += 2; bonuses.moves.push("karatePunch"); }
      if (level >= 3) { bonuses.initiative += 1; bonuses.moves.push("karateKick"); }
      if (level >= 4) { bonuses.attacksPerMelee += 1; }
      if (level >= 5) { bonuses.moves.push("leapKick"); bonuses.entangle += 2; }
      if (level >= 6) { bonuses.criticalThreshold = 18; }
      if (level >= 7) { bonuses.moves.push("pairedWeapons", "holds"); bonuses.disarm += 2; }
      if (level >= 8) { bonuses.moves.push("backFlip", "backFlipEscape"); }
      if (level >= 9) { bonuses.attacksPerMelee += 1; }
      if (level >= 10) { bonuses.moves.push("backFlipAttack"); bonuses.disarm += 2; }
      if (level >= 11) { bonuses.damage += 4; bonuses.initiative += 1; }
      if (level >= 12) { bonuses.parry += 2; bonuses.dodge += 2; }
      if (level >= 13) { bonuses.knockoutThreshold = 18; }
      if (level >= 14) { bonuses.attacksPerMelee += 1; }
      if (level >= 15) { bonuses.deathBlowThreshold = 20; bonuses.moves.push("deathBlow"); }
    }

    // Hand to Hand: Assassin
    if (h2h?.type === "assassin") {
      if (level >= 1) { bonuses.strike += 2; bonuses.attacksPerMelee = 3; bonuses.moves.push("pairedWeapons"); }
      if (level >= 2) { bonuses.initiative += 1; bonuses.attacksPerMelee += 2; }
      if (level >= 3) { bonuses.moves.push("karatePunch"); bonuses.pullPunch += 3; bonuses.rollWithImpact += 2; }
      if (level >= 4) { bonuses.moves.push("karateKick"); bonuses.damage += 4; bonuses.initiative += 1; }
      if (level >= 5) { bonuses.attacksPerMelee += 1; bonuses.moves.push("thrownWeaponStrike"); }
      if (level >= 6) { bonuses.parry += 3; bonuses.dodge += 3; bonuses.entangle += 2; bonuses.moves.push("backhandStrike"); }
      if (level >= 7) { bonuses.knockoutThreshold = 17; bonuses.moves.push("leapKick"); }
      if (level >= 8) { bonuses.attacksPerMelee += 1; bonuses.moves.push("gunStrike"); bonuses.initiative += 1; }
      if (level >= 9) { bonuses.initiative += 1; bonuses.moves.push("backFlip"); }
      if (level >= 10) { bonuses.criticalThreshold = 19; }
      if (level >= 11) { bonuses.strike += 2; bonuses.moves.push("backFlipAttack"); }
      if (level >= 12) { bonuses.pullPunch += 2; bonuses.deathBlowThreshold = 19; bonuses.moves.push("deathBlow"); }
      if (level >= 13) { bonuses.attacksPerMelee += 1; }
      if (level >= 14) { bonuses.damage += 2; bonuses.moves.push("holds"); }
      if (level >= 15) { bonuses.strike += 2; bonuses.moves.push("gunStrikeBonus"); }
    }

    // Hand to Hand: Commando
    if (h2h?.type === "commando") {
      if (level >= 1) { bonuses.attacksPerMelee = 4; bonuses.moves.push("pairedWeapons", "bodyFlip", "bodyBlock"); }
      if (level >= 2) { bonuses.initiative += 1; bonuses.strike += 1; bonuses.parry += 2; bonuses.dodge += 2; bonuses.rollWithImpact += 3; bonuses.pullPunch += 3; bonuses.moves.push("backwardSweepKick"); }
      if (level >= 3) { bonuses.initiative += 1; bonuses.disarm += 1; bonuses.moves.push("karatePunch"); }
      if (level >= 4) { bonuses.attacksPerMelee += 1; bonuses.moves.push("karateKick"); }
      if (level >= 5) { bonuses.moves.push("autoDodge", "footStrike"); }
      if (level >= 6) { bonuses.initiative += 2; bonuses.strike += 1; bonuses.parry += 1; bonuses.dodge += 1; bonuses.moves.push("bodyFlipBonus"); }
      if (level >= 7) { bonuses.damage += 2; bonuses.disarm += 1; bonuses.pullPunch += 2; bonuses.moves.push("autoDodgeBonus"); }
      if (level >= 8) { bonuses.attacksPerMelee += 1; bonuses.moves.push("jumpKick", "bodyFlipBonus2", "rollWithImpactBonus"); }
      if (level >= 9) { bonuses.deathBlowThreshold = 18; bonuses.pullPunch += 2; bonuses.moves.push("deathBlow"); }
      if (level >= 10) { bonuses.initiative += 1; bonuses.strike += 1; }
      if (level >= 11) { bonuses.disarm += 1; bonuses.pullPunch += 1; bonuses.moves.push("bodyFlipBonus3"); }
      if (level >= 12) { bonuses.damage += 2; bonuses.parry += 2; bonuses.dodge += 2; bonuses.moves.push("autoDodgeBonus2"); }
      if (level >= 13) { bonuses.attacksPerMelee += 1; }
      if (level >= 14) { bonuses.moves.push("holds"); bonuses.initiative += 1; }
      if (level >= 15) { bonuses.criticalThreshold = 17; }
    }

    return bonuses;
  }

  // Get total combat stats (base + attribute bonuses + H2H bonuses + OCC bonuses)
  getCombatStats() {
    const bonuses = this.getAttributeBonuses();
    const h2hBonuses = this.getH2HBonuses();
    const combat = this.system.combat;

    return {
      initiative: (combat?.initiative ?? 0) + bonuses.ppCombatBonus + h2hBonuses.initiative,
      strike: (combat?.strike ?? 0) + bonuses.ppCombatBonus + h2hBonuses.strike,
      parry: (combat?.parry ?? 0) + bonuses.ppCombatBonus + h2hBonuses.parry,
      dodge: (combat?.dodge ?? 0) + bonuses.ppCombatBonus + h2hBonuses.dodge,
      disarm: (combat?.disarm ?? 0) + h2hBonuses.disarm,
      pullPunch: (combat?.pullPunch ?? 0) + h2hBonuses.pullPunch,
      rollWithImpact: (combat?.rollWithImpact ?? 0) + h2hBonuses.rollWithImpact,
      entangle: (combat?.entangle ?? 0) + h2hBonuses.entangle,
      attacksPerMelee: Math.max(1, (combat?.attacksPerMelee ?? 1) + h2hBonuses.attacksPerMelee),
      damageBonus: bonuses.psDamageBonus + h2hBonuses.damage,
      criticalThreshold: h2hBonuses.criticalThreshold,
      knockoutThreshold: h2hBonuses.knockoutThreshold,
      deathBlowThreshold: h2hBonuses.deathBlowThreshold,
      moves: h2hBonuses.moves
    };
  }
}

export { RIFTS_ATTRIBUTES, RIFTS_DAMAGE_TYPES };
