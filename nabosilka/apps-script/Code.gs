/**
 * Mathesso Online — zápisový endpoint (po migraci frontendu na nabosilka.zsvilekula.cz)
 *
 * Herní logika (karty, párování, skóre) už běží v prohlížeči na vlastní doméně.
 * Na Google Apps Scriptu zůstává JEN zápis výsledku do tabulky.
 *
 * Skript je svázaný s tabulkou (container-bound), takže SpreadsheetApp
 * .getActiveSpreadsheet() míří na "Game Log" ve stejném sešitu jako dřív.
 * Kdybys někdy skript odpojil od tabulky, nahraď getActiveSpreadsheet()
 * za SpreadsheetApp.openById("<ID_TABULKY>").
 *
 * NASAZENÍ: Spravovat nasazení → (stávající) → tužka → Verze: Nová verze → Nasadit.
 * URL /exec tím zůstane stejná, takže SAVE_ENDPOINT v index.html měnit nemusíš.
 * Přístup ponech "Spustit jako: já" a "Má přístup: Kdokoli".
 */

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var result = saveGameResult(data);
    return ContentService
      .createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Když někdo otevře /exec v prohlížeči, ať nevidí chybu.
function doGet() {
  return ContentService.createTextOutput("Mathesso — zápisový endpoint běží.");
}

/**
 * Zápis výsledku hry do listu "Game Log" (beze změny oproti původnímu backendu).
 */
function saveGameResult(data) {
  try {
    var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = spreadsheet.getSheetByName("Game Log");

    if (!sheet) {
      sheet = spreadsheet.insertSheet("Game Log");
      sheet.appendRow(["Datum", "Čas", "Hráč 1", "Hráč 2", "Varianta", "Skóre 1", "Skóre 2", "Vítěz", "Trvání"]);
    }

    var now = new Date();
    var date = Utilities.formatDate(now, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    var time = Utilities.formatDate(now, Session.getScriptTimeZone(), 'HH:mm:ss');

    var winner = "Remíza";
    if (data.score1 > data.score2) winner = data.player1;
    if (data.score2 > data.score1) winner = data.player2;

    sheet.appendRow([
      date,
      time,
      data.player1 || "Hráč 1",
      data.player2 || "Hráč 2",
      data.variant,
      data.score1,
      data.score2,
      winner,
      data.duration || "-"
    ]);

    return { success: true, message: "Výsledek uložen" };
  } catch (error) {
    return { success: false, error: error.toString() };
  }
}
