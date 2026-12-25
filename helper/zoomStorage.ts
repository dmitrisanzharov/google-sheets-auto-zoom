export const SHEET_ZOOM_STORAGE_KEY = "dmitri-google-sheets-zoom"
export const DOCUMENT_ZOOM_STORAGE_KEY = "dmitri-google-docs-zoom"

export type GoogleSheetZoomEntry = {
  googleSheetId: string
  zoomSet: number
}

export type GoogleDocumentZoomEntry = {
  googleDocumentId: string
  zoomSet: number
}

export type GoogleWorkspaceFile = {
  id: string
  type: "sheet" | "document"
}

export function getGoogleWorkspaceFileFromUrl(
  url?: string
): GoogleWorkspaceFile | null {
  if (!url) return null

  const sheetMatch = url.match(/\/spreadsheets\/d\/([A-Za-z0-9-_]+)/i)
  if (sheetMatch) return { id: sheetMatch[1], type: "sheet" }

  const documentMatch = url.match(
    /\/document\/(?:u\/\d+\/)?d\/([A-Za-z0-9-_]+)/i
  )
  return documentMatch
    ? { id: documentMatch[1], type: "document" }
    : null
}

export function getGoogleSheetIdFromUrl(url?: string): string | null {
  const file = getGoogleWorkspaceFileFromUrl(url)
  return file?.type === "sheet" ? file.id : null
}

export function getStoredSheetZoomEntries(): Promise<GoogleSheetZoomEntry[]> {
  return new Promise((resolve) => {
    chrome.storage.local.get(SHEET_ZOOM_STORAGE_KEY, (result) => {
      const value = result[SHEET_ZOOM_STORAGE_KEY]
      resolve(Array.isArray(value) ? value : [])
    })
  })
}

export async function getSavedZoomForSheet(
  googleSheetId: string
): Promise<number | null> {
  const entries = await getStoredSheetZoomEntries()
  const match = entries.find((entry) => entry.googleSheetId === googleSheetId)
  return match ? match.zoomSet : null
}

export function setStoredSheetZoomEntry(
  googleSheetId: string,
  zoomSet: number
): Promise<void> {
  return new Promise((resolve) => {
    getStoredSheetZoomEntries().then((entries) => {
      const nextEntries = entries.filter(
        (entry) => entry.googleSheetId !== googleSheetId
      )

      nextEntries.push({ googleSheetId, zoomSet })

      chrome.storage.local.set(
        {
          [SHEET_ZOOM_STORAGE_KEY]: nextEntries
        },
        () => resolve()
      )
    })
  })
}

export function getSavedZoomForDocument(
  googleDocumentId: string
): Promise<number | null> {
  return new Promise((resolve) => {
    chrome.storage.local.get(DOCUMENT_ZOOM_STORAGE_KEY, (result) => {
      const entries = result[DOCUMENT_ZOOM_STORAGE_KEY]
      const match = Array.isArray(entries)
        ? entries.find(
            (entry: GoogleDocumentZoomEntry) =>
              entry.googleDocumentId === googleDocumentId
          )
        : null
      resolve(match ? match.zoomSet : null)
    })
  })
}

export function setStoredDocumentZoomEntry(
  googleDocumentId: string,
  zoomSet: number
): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.get(DOCUMENT_ZOOM_STORAGE_KEY, (result) => {
      const value = result[DOCUMENT_ZOOM_STORAGE_KEY]
      const entries: GoogleDocumentZoomEntry[] = Array.isArray(value)
        ? value
        : []
      const nextEntries = entries.filter(
        (entry) => entry.googleDocumentId !== googleDocumentId
      )
      nextEntries.push({ googleDocumentId, zoomSet })

      chrome.storage.local.set(
        { [DOCUMENT_ZOOM_STORAGE_KEY]: nextEntries },
        () => resolve()
      )
    })
  })
}
