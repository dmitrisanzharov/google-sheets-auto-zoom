import { setZoomFn } from "./helper/setZoomFn";
import {
  getGoogleWorkspaceFileFromUrl,
  getSavedZoomForDocument,
  getSavedZoomForSheet
} from "./helper/zoomStorage";
import { DEFAULT_ZOOM } from "./constants";

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "set-zoom" && typeof message.zoom === "number") {
    setZoomFn(message.zoom);
    sendResponse({ ok: true });
  }

  return true;
});

const googleFile = getGoogleWorkspaceFileFromUrl(window.location.href)

if (googleFile?.type === "sheet") {
  getSavedZoomForSheet(googleFile.id).then((zoom) => {
    setZoomFn(zoom ?? DEFAULT_ZOOM)
  })
} else if (googleFile?.type === "document") {
  getSavedZoomForDocument(googleFile.id).then((zoom) => {
    setZoomFn(zoom ?? DEFAULT_ZOOM)
  })
} else {
  setZoomFn(DEFAULT_ZOOM)
}