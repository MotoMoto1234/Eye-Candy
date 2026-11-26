# Eye Candy

[![Eye Candy 1.1.1](https://img.shields.io/badge/Eye%20Candy-1.1.1-435D8C?style=for-the-badge)](https://github.com/MotoMoto1234/Eye-Candy/releases)
[![Foundry VTT 13.351](https://img.shields.io/badge/Foundry%20VTT-13.351-287D3C?style=for-the-badge&logo=foundryvirtualtabletop&logoColor=white)](#compatibility)
[![D&D 5e 5.2.5](https://img.shields.io/badge/D%26D%205e-5.2.5-A12635?style=for-the-badge&logo=dungeonsanddragons&logoColor=white)](#compatibility)

[![Buy me a coffee on Ko-fi](https://img.shields.io/badge/Buy%20me%20a%20coffee-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white)](https://ko-fi.com/motomoto0295)

> [!IMPORTANT]
> **My release-testing pledge**  
> I test every build in my live Foundry games before releasing it. Hotfixes are the only exception. This pledge applies to all of my Foundry modules.

Eye Candy gives Foundry VTT macros and automations an API for screen effects. Shake the canvas for an impact, tint the screen with a colored halo, or apply a scene effect to selected players. The API supports local playback and delivery to specific connected clients through socketlib.

## Compatibility

- **Foundry VTT v13** with a minimum of **13.347**. Compatibility was checked against **13.351** source.
- **D&D 5e 5.2.5** is the system version declared in the manifest.
- **socketlib** is required. **Midi-QOL** and **Cauldron of Plentiful Resources** are optional ways to call the API from automations.

## Installation

In Foundry Setup, open **Add-on Modules → Install Module** and paste the manifest URL.

```text
https://github.com/MotoMoto1234/Eye-Candy/releases/latest/download/module.json
```

This installs the latest published release. For a manual install, extract `eye-candy.zip` into your Foundry User Data `Data/modules` directory. Enable **Eye Candy** and **socketlib** in your world.

If you are switching from Fluid Canvas or its v13 port, disable the previous module to avoid overlapping effects. Eye Candy stores settings and persistent effects in its own namespace. Recreate saved effects through the Eye Candy API if needed.

## Quick start

Run this in the Foundry console or a script macro to preview a short earthquake on your own client.

```js
EyeCandy.earthquake(1, 500, 3);
```

To send the same effect to connected players viewing the source scene, use this in a Midi-QOL On Use macro.

```js
const sceneId = workflow.token?.document?.parent?.id;
const playerIds = game.users.filter(user => user.active && !user.isGM).map(user => user.id);
if (sceneId && playerIds.length) {
    await EyeCandy.socket.executeForUsers("earthquake", playerIds, 1, 500, 3, sceneId);
}
```

### Available effects

- **Short animations** include Earthquake, Heartbeat, Spin, and Halo. Halo is available from Eye Candy **1.1.0**.
- **Scene effects** include Sepia, Negative, Blur, Fade, Drugged, and Blackout. A GM macro can toggle them for selected users and save them on the scene.
- **Custom effects** accept animation frames through the API.

Access local methods through `EyeCandy` or `game.modules.get("eye-candy").api`. See [API.md](API.md) for halo colors, scene targeting, effect options, and cleanup methods. See [CHANGELOG.md](CHANGELOG.md) for version history.

## Client preferences and scene effects

Each user can opt out in **Module Settings → Eye Candy**. On a client with core Photosensitivity Mode enabled, Eye Candy defaults to disabled. An explicitly saved Eye Candy preference takes precedence. Reload after changing the core Photosensitivity setting to reevaluate the default.

Pass the intended scene ID when asking the GM to toggle or reset a persistent effect, since that GM may be viewing a different scene. Use `reset` to clear saved effects, or `stop` to stop playback on your client until the next refresh.

Canvas transforms do not remap pointer coordinates. One short canvas transform and one halo can play at the same time. Effects from other modules that animate the same canvas properties may overlap.

## Development

Run the automated tests from the repository root.

```sh
node --test "Test Scripts/eyeCandy.test.cjs"
```

The tests use mocked Foundry, browser, and socket objects to cover registration, recipients, scene scope, persistence, opt-out, and animation cleanup.

To build release assets, run `python tools/build_release.py`. The builder validates the release metadata and writes `dist/eye-candy.zip` and `dist/module.json`. Attach both files to the GitHub release whose tag matches the manifest version.

## Credits and license

- **Kandashi** created the original Fluid Canvas module.
- **MotoMoto1234** maintains Eye Candy and its API-only distribution.
- Eye Candy is based on the local v13 port of Fluid Canvas. The documented upstream reference is commit `26d721198fbf37ff79df98d92121c75e9c43be75`.

Eye Candy is an independent derivative of Fluid Canvas, distributed under the [MIT License](LICENSE).
