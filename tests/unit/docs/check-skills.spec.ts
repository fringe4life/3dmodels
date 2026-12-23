import "../../setup/test-globals";
import { describe, expect, it } from "bun:test";

import { skillTrackFailures } from "../../../scripts/docs/check-skills.mjs";

const deny = `.agents/*\n!.agents/skills/\n.agents/skills/*\n`;
const own = (name: string) =>
  `!.agents/skills/${name}/\n!.agents/skills/${name}/SKILL.md\n`;

describe("skillTrackFailures", () => {
  it("accepts an allow-list that matches the index", () => {
    const { failures, owned } = skillTrackFailures({
      gitignore: deny + own("feature-blueprint") + own("see-pr-through"),
      lockSkills: ["drizzle"],
      tracked: [
        ".agents/skills/feature-blueprint/SKILL.md",
        ".agents/skills/see-pr-through/SKILL.md",
      ],
      unlistedIgnored: true,
    });

    expect(failures).toEqual([]);
    expect(owned).toEqual(["feature-blueprint", "see-pr-through"]);
  });

  it("rejects a tracked skill that is not un-ignored", () => {
    const { failures } = skillTrackFailures({
      gitignore: deny + own("feature-blueprint"),
      lockSkills: [],
      tracked: [
        ".agents/skills/brands/SKILL.md",
        ".agents/skills/feature-blueprint/SKILL.md",
      ],
      unlistedIgnored: true,
    });

    expect(failures).toEqual([
      ".agents/skills/brands/SKILL.md is tracked; add two un-ignore lines in .gitignore to own it, or git rm --cached to drop it.",
    ]);
  });

  it("rejects a lockfile skill on the allow-list", () => {
    const { failures } = skillTrackFailures({
      gitignore: deny + own("drizzle"),
      lockSkills: ["drizzle"],
      tracked: [".agents/skills/drizzle/SKILL.md"],
      unlistedIgnored: true,
    });

    expect(failures).toContain(
      "drizzle is in skills-lock.json and on the allow-list; installed vendor skills stay ignored."
    );
  });
});
