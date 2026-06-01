// Rifts Actor Sheet

export class RiftsActorSheet extends ActorSheet {
  static get defaultOptions() {
    return mergeObject(super.defaultOptions, {
      classes: ["rifts", "actor-sheet"],
      template: "systems/rifts/templates/actors/character-sheet.html",
      editHeight: true,
      width: 1200,
      height: 800,
      tabs: [{
        navSelector: ".sheet-tabs a",
        contentSelector: ".sheet-body",
        initial: "attributes"
      }]
    });
  }

  getData() {
    const data = super.getData();
    const actor = this.actor;

    // Calculate derived values
    const bonuses = actor.getAttributeBonuses?.() ?? {};
    const combatStats = actor.getCombatStats?.() ?? {};
    const h2hBonuses = actor.getH2HBonuses?.() ?? {};

    data.system = duplicate(actor.system);

    // Derived combat stats
    data.combatStats = combatStats;
    data.bonuses = bonuses;
    data.h2hBonuses = h2hBonuses;

    // Attribute definitions for template
    const { RIFTS_ATTRIBUTES } = await import("../documents/actor.mjs");
    data.RIFTS_ATTRIBUTES = RIFTS_ATTRIBUTES;

    // Items grouped by type
    data.items = actor.itemTypes;
    data.weapons = actor.items.filter(i => i.type === "weapon");
    data.armor = actor.items.filter(i => i.type === "armor");
    data.spells = actor.items.filter(i => i.type === "spell");
    data.psychicPowers = actor.items.filter(i => i.type === "psychicpower");
    data.skills = actor.items.filter(i => i.type === "skill");
    data.equipment = actor.items.filter(i => i.type === "equipment");
    data.magicItems = actor.items.filter(i => i.type === "magicitem");

    return data;
  }

  activateListeners(html) {
    super.activateListeners(html);

    // Roll buttons
    html.find(".roll-attribute").click(async (event) => {
      const attr = event.currentTarget.dataset.attr;
      await this.rollAttribute(attr);
    });

    html.find(".roll-perception").click(async () => {
      await this.rollPerception();
    });

    html.find(".roll-bio-matrix").click(async () => {
      await this.rollBioMatrix();
    });

    html.find(".roll-aura-sensing").click(async () => {
      await this.rollAuraSensing();
    });

    // Health tracking
    html.find(".heal-sdc").click(async () => {
      await this.updateHealth("sdc", "heal");
    });

    html.find(".heal-hp").click(async () => {
      await this.updateHealth("hp", "heal");
    });

    html.find(".heal-mdc").click(async () => {
      await this.updateHealth("mdc", "heal");
    });

    // Energy tracking
    html.find(".restore-ppe").click(async () => {
      await this.restoreEnergy("ppe");
    });

    html.find(".restore-isp").click(async () => {
      await this.restoreEnergy("isp");
    });
  }

  async rollAttribute(attr) {
    const value = this.actor.system.attributes[attr]?.value ?? 10;
    const roll = new Roll("2d6", { attr: value });
    await roll.roll({ async: true });
    const total = roll.total;
    let result = "fail";
    let message = "";

    if (total <= value) {
      result = "success";
      message = "Success!";
      if (total <= Math.floor(value / 2)) {
        result = "critical";
        message = "Critical Success!";
      }
    }

    const chatData = {
      user: game.user.id,
      speaker: ChatMessage.getSpeaker(),
      content: `<div class="rifts-roll-result ${result}">
        <h4>${this.actor.name} - ${attr.toUpperCase()} Roll</h4>
        <p>Attribute: ${value} | Roll: ${total} | ${message}</p>
      </div>`,
      roll: roll
    };
    await ChatMessage.create(chatData);
  }

  async rollPerception() {
    const value = this.actor.system.perception ?? 10;
    const roll = new Roll("1d100", { perception: value });
    await roll.roll({ async: true });
    const total = roll.total;
    const success = total <= value;

    const chatData = {
      user: game.user.id,
      speaker: ChatMessage.getSpeaker(),
      content: `<div class="rifts-roll-result ${success ? "success" : "fail"}">
        <h4>${this.actor.name} - Perception Check</h4>
        <p>Perception: ${value} | Roll: ${total} | ${success ? "Success!" : "Failed"}</p>
      </div>`,
      roll: roll
    };
    await ChatMessage.create(chatData);
  }

  async rollBioMatrix() {
    const value = this.actor.system.bioMatrix ?? 0;
    const roll = new Roll("1d100", { bioMatrix: value });
    await roll.roll({ async: true });
    const total = roll.total;
    const success = total <= value;

    const chatData = {
      user: game.user.id,
      speaker: ChatMessage.getSpeaker(),
      content: `<div class="rifts-roll-result ${success ? "success" : "fail"}">
        <h4>${this.actor.name} - Bio-Matrix Check</h4>
        <p>Bio-Matrix: ${value} | Roll: ${total} | ${success ? "Success!" : "Failed"}</p>
      </div>`,
      roll: roll
    };
    await ChatMessage.create(chatData);
  }

  async rollAuraSensing() {
    const value = this.actor.system.auraSensing ?? 0;
    const roll = new Roll("1d100", { auraSensing: value });
    await roll.roll({ async: true });
    const total = roll.total;
    const success = total <= value;

    const chatData = {
      user: game.user.id,
      speaker: ChatMessage.getSpeaker(),
      content: `<div class="rifts-roll-result ${success ? "success" : "fail"}">
        <h4>${this.actor.name} - Aura Sensing Check</h4>
        <p>Aura Sensing: ${value} | Roll: ${total} | ${success ? "Success!" : "Failed"}</p>
      </div>`,
      roll: roll
    };
    await ChatMessage.create(chatData);
  }

  async updateHealth(type, action) {
    const current = this.actor.system.health[type]?.value ?? 0;
    const max = this.actor.system.health[`${type}Max`]?.value ?? 0;

    if (action === "heal") {
      const newValue = Math.min(current + 1, max);
      await this.actor.update({ [`system.health.${type}.value`]: newValue });
    }
  }

  async restoreEnergy(type) {
    const max = this.actor.system.energy[`${type}Max`]?.value ?? 0;
    await this.actor.update({ [`system.energy.${type}.value`]: max });
  }
}
