// Rifts Item Sheet

export class RiftsItemSheet extends ItemSheet {
  static get defaultOptions() {
    return mergeObject(super.defaultOptions, {
      classes: ["rifts", "item-sheet"],
      template: "systems/rifts/templates/items/item-sheet.html",
      width: 800,
      height: "auto",
      tabs: [{
        navSelector: ".item-tabs a",
        contentSelector: ".sheet-body",
        initial: "description"
      }]
    });
  }

  getData() {
    const data = super.getData();
    data.system = duplicate(this.item.system);
    return data;
  }

  activateListeners(html) {
    super.activateListeners(html);

    // Roll weapon attack
    html.find(".roll-weapon-attack").click(async (event) => {
      event.preventDefault();
      await this.rollWeaponAttack();
    });

    // Roll spell
    html.find(".roll-spell").click(async (event) => {
      event.preventDefault();
      await this.rollSpell();
    });

    // Roll psychic power
    html.find(".roll-psychic-power").click(async (event) => {
      event.preventDefault();
      await this.rollPsychicPower();
    });

    // Roll skill
    html.find(".roll-skill").click(async (event) => {
      event.preventDefault();
      await this.rollSkill();
    });
  }

  async rollWeaponAttack() {
    const weapon = this.item.system.weapon;
    const actor = this.actor;

    let formula = "2d6";
    const strikeBonus = (weapon?.strikeBonus ?? 0) + (actor.system.combat?.strike ?? 0);
    if (strikeBonus > 0) formula = `2d6+${strikeBonus}`;
    else if (strikeBonus < 0) formula = `2d6${strikeBonus}`;

    const roll = new Roll(formula, { weaponName: this.item.name });
    await roll.roll({ async: true });
    const total = roll.total;
    const hit = total <= 18;

    const chatData = {
      user: game.user.id,
      speaker: ChatMessage.getSpeaker(),
      content: `<div class="rifts-roll-result ${hit ? "success" : "fail"}">
        <h4>${actor.name} - ${this.item.name} Attack</h4>
        <p>Strike Bonus: +${strikeBonus} | Roll: ${total} | ${hit ? "Hit!" : "Miss"}</p>
        ${total === 20 ? "<p class='critical'>CRITICAL HIT!</p>" : ""}
      </div>`,
      roll: roll
    };
    await ChatMessage.create(chatData);

    // If hit, roll damage
    if (hit) {
      await this.rollWeaponDamage(weapon);
    }
  }

  async rollWeaponDamage(weapon) {
    const actor = this.actor;
    const damageBonus = actor.system.combat?.damageBonus ?? 0;

    let formula = weapon?.damage ?? "1d6";
    if (damageBonus > 0) formula = `${weapon.damage}+${damageBonus}`;

    const roll = new Roll(formula, { weaponName: this.item.name });
    await roll.roll({ async: true });

    const chatData = {
      user: game.user.id,
      speaker: ChatMessage.getSpeaker(),
      content: `<div class="rifts-roll-result damage">
        <h4>${this.item.name} Damage</h4>
        <p>Damage: ${roll.total} ${weapon?.damageType?.toUpperCase() ?? "SDC"}</p>
        <p>Type: ${weapon?.damageType === "mdc" ? "Mega Damage" : weapon?.damageType === "sdc" ? "Structural Damage" : "Hit Points"}</p>
      </div>`,
      roll: roll
    };
    await ChatMessage.create(chatData);
  }

  async rollSpell() {
    const spell = this.item.system.spell;
    const actor = this.actor;

    const chatData = {
      user: game.user.id,
      speaker: ChatMessage.getSpeaker(),
      flavor: `${actor.name} casts ${this.item.name}`,
      content: `<div class="rifts-roll-result spell">
        <h4>${this.item.name}</h4>
        <p>School: ${spell?.school ?? "Unknown"} | Level: ${spell?.level ?? 1}</p>
        <p>P.P.E. Cost: ${spell?.ppeCost ?? 0} | Duration: ${spell?.duration ?? "—"}</p>
        <p>Range: ${spell?.range ?? "—" } | Area: ${spell?.areaOfEffect ?? "—"}</p>
      </div>`,
      roll: new Roll("1d20")
    };
    await ChatMessage.create(chatData);
  }

  async rollPsychicPower() {
    const power = this.item.system.psychicpower;
    const actor = this.actor;

    const chatData = {
      user: game.user.id,
      speaker: ChatMessage.getSpeaker(),
      flavor: `${actor.name} uses ${this.item.name}`,
      content: `<div class="rifts-roll-result psychic">
        <h4>${this.item.name}</h4>
        <p>School: ${power?.school ?? "Unknown"} | Level: ${power?.level ?? 1}</p>
        <p>I.S.P. Cost: ${power?.ispCost ?? 0} | Duration: ${power?.duration ?? "—"}</p>
        <p>Range: ${power?.range ?? "—"} | Area: ${power?.areaOfEffect ?? "—"}</p>
      </div>`,
      roll: new Roll("1d20")
    };
    await ChatMessage.create(chatData);
  }

  async rollSkill() {
    const skill = this.item.system.skill;
    const actor = this.actor;

    let percentage = skill?.percentage ?? 0;
    // Apply I.Q. bonus if applicable
    if (actor.system.attributes.iq?.value >= 16) {
      const iqBonus = Math.min((actor.system.attributes.iq.value - 15) * 1, 16);
      percentage = Math.min(percentage + iqBonus, 100);
    }

    const roll = new Roll("1d100", { skillName: this.item.name });
    await roll.roll({ async: true });
    const total = roll.total;
    const success = total <= percentage;

    const chatData = {
      user: game.user.id,
      speaker: ChatMessage.getSpeaker(),
      content: `<div class="rifts-roll-result ${success ? "success" : "fail"}">
        <h4>${actor.name} - ${this.item.name}</h4>
        <p>Skill: ${percentage}% | Roll: ${total} | ${success ? "Success!" : "Failed"}</p>
      </div>`,
      roll: roll
    };
    await ChatMessage.create(chatData);
  }
}
