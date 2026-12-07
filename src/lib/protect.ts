/**
 * Copy protection for the rendered page.
 *
 * Honest about its limits: anything a browser can display can be captured
 * (devtools, view-source, screenshots, a script). This stops casual copying
 * and makes the terms unavoidable at the moment someone tries; it is not DRM.
 *
 *  - Selecting text is off (CSS, see `user-select` in index.css), except where
 *    an element opts in with `data-allow-copy`: the email address, inputs.
 *  - A copy or cut that gets through anyway puts the copyright notice and the
 *    link on the clipboard instead of the content.
 *  - Images and canvases cannot be dragged out or saved from the context menu.
 *
 * Copy buttons that write with navigator.clipboard (the command lines) are
 * unaffected: that API does not fire a `copy` event.
 */
const NOTICE = (url: string) =>
    `© ${new Date().getFullYear()} Diwas Kunwar. All rights reserved.\n` +
    `This content is not licensed for reuse. Read it at ${url}`;

const allowed = (node: Node | null) =>
    !!(node && (node instanceof Element ? node : node.parentElement)?.closest('[data-allow-copy], input, textarea'));

export const installProtection = () => {
    const onCopy = (e: ClipboardEvent) => {
        const sel = document.getSelection();
        if (sel && sel.rangeCount && allowed(sel.anchorNode) && allowed(sel.focusNode)) return;
        e.preventDefault();
        e.clipboardData?.setData('text/plain', NOTICE(window.location.origin));
    };
    const onMenu = (e: MouseEvent) => {
        const t = e.target as Element | null;
        if (t?.closest('img, canvas, video, svg')) e.preventDefault();
    };
    const onDrag = (e: DragEvent) => {
        const t = e.target as Element | null;
        if (t?.closest('img, canvas, svg')) e.preventDefault();
    };

    document.addEventListener('copy', onCopy);
    document.addEventListener('cut', onCopy);
    document.addEventListener('contextmenu', onMenu);
    document.addEventListener('dragstart', onDrag);
    return () => {
        document.removeEventListener('copy', onCopy);
        document.removeEventListener('cut', onCopy);
        document.removeEventListener('contextmenu', onMenu);
        document.removeEventListener('dragstart', onDrag);
    };
};
