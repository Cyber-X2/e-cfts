const ROOT_FOLDER_NAME = "CFTS_Scanned_Files";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const fileNo = (data.fileNo || "General").replace(/[\/\\:*?"<>|]/g, "_");
    const fileName = data.fileName || ("scan_" + Date.now() + ".pdf");
    const mimeType = data.mimeType || "application/pdf";
    const bytes = Utilities.base64Decode(data.base64);
    const blob = Utilities.newBlob(bytes, mimeType, fileName);

    let rootIter = DriveApp.getFoldersByName(ROOT_FOLDER_NAME);
    let rootFolder = rootIter.hasNext() ? rootIter.next() : DriveApp.createFolder(ROOT_FOLDER_NAME);
    let subIter = rootFolder.getFoldersByName(fileNo);
    let subFolder = subIter.hasNext() ? subIter.next() : rootFolder.createFolder(fileNo);

    let uploaded = subFolder.createFile(blob);
    return ContentService.createTextOutput(JSON.stringify({
      ok: true, fileId: uploaded.getId(), fileName: uploaded.getName(), fileUrl: uploaded.getUrl()
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
