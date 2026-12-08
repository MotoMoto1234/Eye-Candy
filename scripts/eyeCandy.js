let ID = "eye-candy";
let boardState;
let animations = new Map();
let activeHalo;
let persistent = ["sepia", "negative", "blur", "fade", "drug", "black"];
let number = (value, fallback, min, max) => Number.isFinite(Number(value))
    ? Math.min(max, Math.max(min, Number(value))) : fallback;

function repeatCount(value) {
    return value === "Infinity" || value === Infinity ? Infinity : number(value, 3, 1, 1000);
}

function board(sceneId) {
    if (!canvas.ready || !canvas.scene || (sceneId && canvas.scene.id !== sceneId)) return null;
    return canvas.app.view;
}

function cancel(name) {
    animations.get(name)?.cancel();
    animations.delete(name);
}

function clearHalo() {
    if (!activeHalo) return;
    const {overlay, animation} = activeHalo;
    activeHalo = undefined;
    animation.cancel();
    overlay.remove();
}

function animate(name, frames, duration, iterations = 3, sceneId) {
    let element = board(sceneId);
    if (!element || !game.settings.get(ID, "enabled")) return false;
    cancel(name);
    let animation = element.animate(frames, {
        duration: number(duration, 1000, 16, 3600000),
        iterations: repeatCount(iterations),
        easing: "ease-in-out", id: `${ID}-${name}`
    });
    animations.set(name, animation);
    animation.finished.then(() => {
        if (animations.get(name) === animation) animations.delete(name);
    }).catch(() => {});
    return true;
}

function originalStyle(property) {
    let state = boardState;
    if (state.element.style[property] !== state.written[property]) {
        state.original[property] = state.element.style[property];
    }
    return state.original[property];
}

function setStyle(property, value) {
    boardState.element.style[property] = value;
    boardState.written[property] = boardState.element.style[property];
}

export class EyeCandy {
    static stop(sceneId) {
        if (sceneId && canvas.scene?.id !== sceneId) return;
        for (let name of animations.keys()) cancel(name);
        clearHalo();
        if (boardState) {
            for (let key of ["filter", "opacity"]) {
                if (boardState.element.style[key] === boardState.written[key]) {
                    boardState.element.style[key] = boardState.original[key];
                }
            }
        }
        boardState = undefined;
    }

    static earthquake(intensity = 1, duration = 500, iteration = 3, sceneId) {
        let a = number(intensity, 1, 0.05, 10);
        let offsets = [[1,1,0],[-1,-2,-1],[-3,0,1],[3,2,0],[1,-1,1],[-1,2,-1],[-3,1,0],[3,1,-1],[-1,-1,1],[1,2,0],[0,0,0]];
        return animate("transient", offsets.map(([x,y,r]) => ({
            transform: `translate(${x*a}px, ${y*a}px) rotate(${r*a}deg)`
        })), duration, iteration, sceneId);
    }

    static heartBeat(intensity = 1, duration = 1500, iteration = 3, sceneId) {
        let a = number(intensity, 1, 0.05, 10);
        let peak = a > 1 ? 1.2 : a < 1 ? 1.05 : 1.1;
        return animate("transient", [1, peak, 1, 1 + (peak - 1) / 2, 1].map(scale => ({
            transform: `scale(${scale})`
        })), duration, iteration, sceneId);
    }

    static spin(intensity = 1, duration = 400, iteration = 3, sceneId) {
        return animate("transient", [{transform: "rotate(0deg)"}, {transform: "rotate(360deg)"}],
            duration / number(intensity, 1, 0.05, 10), iteration, sceneId);
    }

    static drugged(users, active, intensity = 1, duration = 10000, iteration = Infinity) {
        if (!active || !users?.includes(game.user.id)) {
            cancel("drugged");
            return false;
        }
        let a = number(intensity, 1, 0.05, 10);
        let base = board()?.style.filter ?? "";
        if (base === "none") base = "";
        return animate("drugged", [1, -1, 1].map(sign => ({
            filter: `${base} hue-rotate(${sign * 45}deg) blur(${a}px)`.trim(),
            transform: `rotate(${sign * a}deg)`
        })), duration, iteration);
    }

    static customFilter(frames, duration = 1000, iterations = 1) {
        return animate("custom", frames, duration, iterations);
    }

    static halo(color, {sceneId, duration, intensity, reach} = {}) {
        if (!board(sceneId) || !game.settings.get(ID, "enabled") ||
            typeof color !== "string" || !/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color)) return false;
        clearHalo();
        const depth = number(reach, 7, 1, 12);
        const overlay = document.createElement("div");
        overlay.className = "eye-candy-halo";
        overlay.setAttribute("aria-hidden", "true");
        const animation = overlay.animate([
            {opacity: 0, boxShadow: `inset 0 0 1vmin 0 ${color}`},
            {offset: 0.55, opacity: number(intensity, 0.95, 0, 1), boxShadow: `inset 0 0 ${depth * 3.2}vmin ${depth}vmin ${color}`},
            {opacity: 0, boxShadow: `inset 0 0 ${depth * 4}vmin ${depth * 1.4}vmin ${color}`}
        ], {duration: number(duration, 1600, 100, 10000), easing: "ease-in-out"});
        activeHalo = {overlay, animation};
        document.body.append(overlay);
        const cleanup = () => {
            if (activeHalo?.overlay === overlay) activeHalo = undefined;
            overlay.remove();
        };
        void animation.finished.then(cleanup, cleanup);
        return true;
    }

    static async setEffect(type, users, intensity = 1, duration = 10000, iteration = "Infinity", sceneId = canvas.scene?.id) {
        if (!game.user.isGM || !persistent.includes(type)) return false;
        let scene = game.scenes.get(sceneId);
        if (!scene) return false;
        users = (Array.isArray(users) ? users : game.users.map(user => user.id)).filter(id => game.users.get(id));
        let active = !scene.getFlag(ID, type)?.active;
        let iterations = repeatCount(iteration);
        await scene.setFlag(ID, type, {
            active, users, intensity: number(intensity, 1, 0.05, 10),
            duration: number(duration, 10000, 16, 3600000),
            iteration: iterations === Infinity ? "Infinity" : iterations
        });
        return active;
    }

    static drug(users, intensity, duration, iteration, sceneId) {
        return EyeCandy.setEffect("drug", users, intensity, duration, iteration, sceneId);
    }
    static sepia(users, intensity, sceneId) { return EyeCandy.setEffect("sepia", users, intensity, undefined, undefined, sceneId); }
    static negative(users, intensity, sceneId) { return EyeCandy.setEffect("negative", users, intensity, undefined, undefined, sceneId); }
    static blur(users, intensity, sceneId) { return EyeCandy.setEffect("blur", users, intensity, undefined, undefined, sceneId); }
    static black(users, intensity, sceneId) { return EyeCandy.setEffect("black", users, intensity, undefined, undefined, sceneId); }

    static fade(users, intensity, sceneId) {
        if (Array.isArray(users)) return EyeCandy.setEffect("fade", users, intensity, undefined, undefined, sceneId);
        let element = board();
        if (!element || !game.settings.get(ID, "enabled")) return false;
        EyeCandy.capture(element);
        let opacity = originalStyle("opacity");
        setStyle("opacity", element.style.opacity === "0" ? opacity : "0");
        return true;
    }

    static capture(element) {
        if (boardState?.element === element) return;
        if (boardState) EyeCandy.stop();
        let original = {filter: element.style.filter, opacity: element.style.opacity};
        boardState = {element, original, written: {...original}};
    }

    static updateFilters() {
        let element = board();
        if (!element || !game.settings.get(ID, "enabled")) {
            EyeCandy.stop();
            return;
        }
        EyeCandy.capture(element);
        let flags = canvas.scene.flags[ID] ?? {};
        let active = type => flags[type]?.active && flags[type]?.users?.includes(game.user.id);
        let base = originalStyle("filter");
        let filters = [];
        if (active("sepia")) filters.push("sepia(1)");
        if (active("negative")) filters.push("invert(1)");
        if (active("blur")) {
            let oldIntensity = Number(flags.blur.value?.match(/blur\(([\d.]+)px\)/)?.[1]) / 2;
            filters.push(`blur(${2 * number(flags.blur.intensity ?? (oldIntensity || 1), 1, 0.05, 10)}px)`);
        }
        if (active("black")) filters.push("brightness(0)");
        if (filters.length && base && base !== "none") filters.unshift(base);
        setStyle("filter", filters.length ? filters.join(" ") : base);
        let opacity = originalStyle("opacity");
        setStyle("opacity", active("fade") ? "0" : opacity);
        let drug = flags.drug ?? {};
        EyeCandy.drugged(drug.users, active("drug"), drug.intensity, drug.duration, drug.iteration ?? "Infinity");
    }

    static async reset(sceneId = canvas.scene?.id) {
        if (!game.user.isGM) return false;
        let scene = game.scenes.get(sceneId);
        if (!scene) return false;
        await scene.update(Object.fromEntries(persistent.map(type => [`flags.${ID}.${type}.active`, false])));
        await EyeCandy.socket?.executeForEveryone("stop", sceneId);
        return true;
    }

}

Hooks.once("setup", () => {
    game.settings.register(ID, "enabled", {
        name: "Enable Eye Candy effects on this client", scope: "client", config: true,
        hint: "Defaults to disabled when core Photosensitivity Mode is enabled. You can override this for this client.",
        type: Boolean, default: !game.settings.get("core", "photosensitiveMode"),
        onChange: () => EyeCandy.updateFilters()
    });
});

Hooks.once("socketlib.ready", () => {
    let socket = EyeCandy.socket = socketlib.registerModule(ID);
    for (let name of ["earthquake", "heartBeat", "spin", "drug", "drugged", "fade", "sepia",
        "negative", "blur", "black", "customFilter", "halo", "setEffect", "stop", "reset"]) {
        socket.register(name, EyeCandy[name]);
    }
    socket.register("heartbeat", EyeCandy.heartBeat);
    socket.register("filters", EyeCandy.updateFilters);
});

Hooks.on("canvasTearDown", () => EyeCandy.stop());
Hooks.on("canvasReady", () => EyeCandy.updateFilters());
Hooks.on("updateScene", (scene, changes) => {
    if (scene.id !== canvas.scene?.id) return;
    if (changes.flags?.[ID] || Object.keys(changes).some(key => key.startsWith(`flags.${ID}.`))) {
        EyeCandy.updateFilters();
    }
});

globalThis.EyeCandy = EyeCandy;
Hooks.once("ready", () => { game.modules.get(ID).api = EyeCandy; });
