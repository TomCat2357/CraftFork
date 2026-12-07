/**
 * VectorCraft Web for Google Apps Script — server side.
 *
 * Serves the editor (HtmlService) and stores documents in the user's Google Drive.
 * The document format is VectorCraft's own `.vectorcraft` JSON (format "vectorcraft", version 4),
 * so files made here open in the desktop VectorCraft app and vice versa (for the supported subset).
 */

var APP_FOLDER_NAME = 'VectorCraft';
var DOC_MIME = 'application/json';

/** Web app entry point. */
function doGet(e) {
  var t = HtmlService.createTemplateFromFile('Index');
  t.initialFileId = (e && e.parameter && e.parameter.file) || '';
  return t.evaluate()
    .setTitle('VectorCraft Web')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

/** Inlines another project file (Styles, Model, ...) into the template. */
function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

/** The app's folder in My Drive, created on first use. */
function getAppFolder_() {
  var it = DriveApp.getFoldersByName(APP_FOLDER_NAME);
  if (it.hasNext()) return it.next();
  return DriveApp.createFolder(APP_FOLDER_NAME);
}

function fileInfo_(f) {
  return {
    id: f.getId(),
    name: f.getName(),
    modified: f.getLastUpdated().getTime(),
    size: f.getSize(),
    url: f.getUrl()
  };
}

/** Lists the user's .vectorcraft files (newest first, up to 200). */
function listDocuments() {
  var out = [];
  var it = DriveApp.searchFiles("title contains '.vectorcraft' and trashed = false");
  while (it.hasNext() && out.length < 200) {
    var f = it.next();
    if (/\.vectorcraft$/i.test(f.getName())) out.push(fileInfo_(f));
  }
  out.sort(function (a, b) { return b.modified - a.modified; });
  return out;
}

/** Reads one document. Returns {info, content}. */
function loadDocument(fileId) {
  var f = DriveApp.getFileById(fileId);
  return { info: fileInfo_(f), content: f.getBlob().getDataAsString('UTF-8') };
}

/**
 * Saves a document. With a fileId the file is overwritten (and renamed if the name changed);
 * without one a new file is made in the app folder. Returns the file's info.
 */
function saveDocument(fileId, name, content) {
  name = normalizeName_(name, '.vectorcraft');
  var f;
  if (fileId) {
    f = DriveApp.getFileById(fileId);
    f.setContent(content);
    if (f.getName() !== name) f.setName(name);
  } else {
    f = getAppFolder_().createFile(name, content, DOC_MIME);
  }
  return fileInfo_(f);
}

/** Saves an exported SVG to the app folder. */
function exportSvgToDrive(name, svg) {
  var f = getAppFolder_().createFile(normalizeName_(name, '.svg'), svg, 'image/svg+xml');
  return fileInfo_(f);
}

/** Saves an exported PNG (a data: URL) to the app folder. */
function exportPngToDrive(name, dataUrl) {
  var b64 = String(dataUrl).replace(/^data:image\/png;base64,/, '');
  var blob = Utilities.newBlob(Utilities.base64Decode(b64), 'image/png', normalizeName_(name, '.png'));
  return fileInfo_(getAppFolder_().createFile(blob));
}

/** Moves a document to the trash. */
function trashDocument(fileId) {
  DriveApp.getFileById(fileId).setTrashed(true);
  return true;
}

function normalizeName_(name, ext) {
  name = String(name || 'Untitled').replace(/[\\\/:*?"<>|]/g, '_').trim() || 'Untitled';
  var re = new RegExp(ext.replace('.', '\\.') + '$', 'i');
  return re.test(name) ? name : name + ext;
}
