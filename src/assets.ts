import * as vscode from "vscode";
import path from "node:path";
import fs from "node:fs";
import AdmZip from "adm-zip";

export async function assets(context: vscode.ExtensionContext) {
  const currentVersion = context.extension.packageJSON.version;
  const lastVersion = context.globalState.get<string>("version");

  if (lastVersion !== currentVersion) {
    await vscode.window.withProgress(
      {
        location: vscode.ProgressLocation.Notification,
        title: "Bedrock Samples",
        cancellable: false,
      },
      (progress) => progressFunc(progress, context, currentVersion),
    );
  }
}

async function progressFunc(
  progress: vscode.Progress<{
    message?: string;
    increment?: number;
  }>,
  context: vscode.ExtensionContext,
  currentVersion: any,
) {
  progress.report({ message: "Extracting files..." });

  const storage = context.globalStorageUri.fsPath;

  if (!fs.existsSync(storage)) {
    fs.mkdirSync(storage, { recursive: true });
  }

  const zips = ["snipetts.zip", "pickTexture.zip"];

  for (const zipName of zips) {
    const zip = new AdmZip(path.join(context.extensionPath, "assets", zipName));

    zip.extractAllTo(path.join(storage, path.basename(zipName, ".zip")), true);
  }

  await context.globalState.update("version", currentVersion);
  vscode.window.showInformationMessage("Files extracted successfully.");
}
