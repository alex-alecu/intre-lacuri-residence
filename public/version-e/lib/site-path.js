// Resolve site files relative to this page, so the viewer works under any sub-path (e.g. /intre-lacuri-residence/version-e/).
export function sitePath(path) {
    return new URL('.' + path, document.baseURI).href;
}
