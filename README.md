# Eye Candy

[![Eye Candy 2.0.0](https://img.shields.io/badge/Eye%20Candy-2.0.0-435D8C?style=for-the-badge)](https://github.com/MotoMoto1234/Eye-Candy/releases)
[![Foundry VTT 14.371](https://img.shields.io/badge/Foundry%20VTT-14.371-287D3C?style=for-the-badge&logo=foundryvirtualtabletop&logoColor=white)](#compatibility)
[![D&D 5e 6.1.2](https://img.shields.io/badge/D%26D%205e-6.1.2-A12635?style=for-the-badge&logo=dungeonsanddragons&logoColor=white)](#compatibility)

[![Buy me a coffee on Ko-fi](https://img.shields.io/badge/Buy%20me%20a%20coffee-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white)](https://ko-fi.com/motomoto0295)

> [!IMPORTANT]
> **My release-testing pledge**  
> I test every build in my live Foundry games before releasing it. Hotfixes are the only exception. This pledge applies to all of my Foundry modules.

Eye Candy gives Foundry VTT macros and automations an API for screen effects. Shake the canvas for an impact, tint the screen with a colored halo, or apply a scene effect to selected players. The API supports local playback and delivery to specific connected clients through socketlib.

## Compatibility

| Eye Candy build | Foundry VTT | D&D 5e |
| --- | --- | --- |
| **2.0.0** | V14, starting with **14.371** | **6.1.2** |
| **1.1.1** | V13, starting with **13.347** | **5.2.5** |

Both builds require **socketlib**. The V14 runtime was tested with socketlib **1.1.4**. Macros can call Eye Candy directly or through an automation such as Midi-QOL.

## Installation

In Foundry Setup, open **Add-on Modules → Install Module** and paste the manifest URL.

```text
https://github.com/MotoMoto1234/Eye-Candy/releases/latest/download/module.json
```

The manifest URL follows the latest published release. For a world staying on V13, use the **1.1.1** package. When upgrading an existing Eye Candy world to V14, use **2.0.0**. Existing macros, saved scene effects, and client preferences use the same API and storage keys.

For a manual install, extract the matching `eye-candy.zip` into your Foundry User Data `Data/modules` directory, then enable **Eye Candy** and **socketlib** in your world. In the 2.0.0 install, open `Data/modules/eye-candy/README.md` for this guide. The linked [macro API guide](API.md) and [changelog](CHANGELOG.md) are in the same folder.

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

Pass the intended scene ID when asking the GM to toggle or reset a persistent effect, since that GM may be viewing a different scene. Use `reset` to switch off the scene's saved effects. Use `stop` to end local playback until the next refresh.

Canvas transforms do not remap pointer coordinates. One short canvas transform and one halo can play at the same time. Effects from other modules that animate the same canvas properties may overlap.

## Development

Run the automated tests from the V14 workspace root.

```sh
node --test "Test Scripts/eyeCandy.test.cjs"
```

The tests use mocked Foundry, browser, and socket objects to cover registration, recipients, scene scope, persistence, opt-out, and animation cleanup.

The two-client test runs against the portable V14 installation. Start the `eye-candy-v14-test` world on local port 31826 with the release installed. With Playwright and Chrome available, run `node "Test Scripts/eyeCandyWorld.cjs"` from the workspace root. It logs in as the test GM and creates a temporary player and scene for playback and persistence checks.

To build release assets, run `python Tools/eye-candy/build_release.py`. The builder validates the release metadata and writes `eye-candy.zip` and `module.json` to `Modules/Releases/eye-candy/2.0.0/`. Attach both files to the GitHub release whose tag matches the manifest version.

## Credits and license

- **Kandashi** created the original Fluid Canvas module.
- **MotoMoto1234** maintains Eye Candy and its API-only distribution.
- Eye Candy is based on the local v13 port of Fluid Canvas. The documented upstream reference is commit `26d721198fbf37ff79df98d92121c75e9c43be75`.

Eye Candy is an independent derivative of Fluid Canvas, distributed under the [MIT License](LICENSE).
