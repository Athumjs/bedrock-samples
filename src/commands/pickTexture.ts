import * as vscode from "vscode";
import path from "node:path";
import fs from "node:fs";
import { copyImg } from "img-clipboard";

export async function pickTexture(context: vscode.ExtensionContext) {
  const pathDir = path.join(context.globalStorageUri.fsPath, "pickTexture");
  const items = getItems(pathDir);

  const picker = await vscode.window.showQuickPick(items, {
    placeHolder: "Name of texture...",
  });

  if (!picker) {
    return;
  }

  const option = await vscode.window.showQuickPick([
    "Copy to clipboard",
    "Save file",
  ]);

  if (!option) {
    return;
  }

  if (option === "Copy to clipboard") {
    const content = fs.readFileSync(picker.path);
    await copyImg(content);
    vscode.window.showInformationMessage("Image copied successfully.");
    return;
  }

  const folders = vscode.workspace.workspaceFolders;

  if (!folders) {
    vscode.window.showErrorMessage("Folder was not found.");
    return;
  }

  const filePath = await vscode.window.showSaveDialog({
    title: "Where do you want to save the file?",
  });

  if (!filePath) {
    return;
  }

  const content = fs.readFileSync(picker.path);

  await vscode.workspace.fs.writeFile(filePath, content);
}

interface Items {
  label: string;
  path: string;
}

function getItems(pathDir: string): Items[] {
  const files = fs.readdirSync(pathDir);

  const items: Items[] = [];

  for (const file of files) {
    const filePath = path.join(pathDir, file);

    if (fs.statSync(filePath).isDirectory()) {
      items.push(...getItems(filePath));
    } else if (file.endsWith(".png") || file.endsWith(".tga")) {
      items.push({
        label: file.replace(".png", ""),
        path: filePath,
      });
    }
  }

  return items;
}
