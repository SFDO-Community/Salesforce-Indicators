// JavaScript-only module (no .html/.js-meta.xml) shared by components that expose
// configurable icon colors as CSS custom properties on a single child element.

/**
 * Returns the classes that turn on the SLDS icon colour hooks for the colours that are set:
 * `iconBackground` and/or `iconForeground` (each component's CSS defines them). A colour left
 * blank gets no class, so that side of the icon keeps its own (theme) colour.
 *
 * @param {string} [background] - configured background colour
 * @param {string} [foreground] - configured foreground colour
 * @returns {string} space-separated class names, or '' when neither colour is set
 */
export function colorHookClasses(background, foreground) {
    return [background && 'iconBackground', foreground && 'iconForeground'].filter(Boolean).join(' ');
}

/**
 * Sets CSS custom properties (e.g. --backgroundColor) on the element matching `selector`.
 * If none of `vars` has a real value, no `defaults` are applied and any value left by an earlier
 * render is removed, so the element uses whatever default styling its own CSS already defines.
 *
 * @param {LightningElement} component - the component calling this from its own renderedCallback
 * @param {string} selector - CSS selector for the element to set the custom properties on
 * @param {Object} vars - map of CSS custom property name (without "--") to value
 * @param {Object} [defaults] - fallback value to use for a given name when vars[name] is empty
 */
export function applyColorVars(component, selector, vars, defaults = {}) {
    const hasOverride = Object.values(vars).some((value) => value);
    const target = component.template.querySelector(selector);
    if (!target) {
        return;
    }

    Object.entries(vars).forEach(([name, value]) => {
        const resolved = hasOverride ? value || defaults[name] : undefined;
        if (resolved) {
            target.style.setProperty(`--${name}`, resolved);
        } else {
            // Never write the text "undefined": Chrome stores it as the variable's value, which makes the SLDS icon hook that reads
            // it invalid, so the glyph falls back to the browser default (black) instead of the theme default. Removing the property
            // lets var(--name) stay unset and the hook's own fallback apply. It also clears a value left by an earlier render.
            target.style.removeProperty(`--${name}`);
        }
    });
}
