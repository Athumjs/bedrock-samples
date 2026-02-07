import * as vscode from "vscode";
import path from "node:path";
import fs from "node:fs";

interface Sounds {
  sound_definitions: Record<string, object>;
}

export async function pickSound(context: vscode.ExtensionContext) {
  const sounds: Sounds = JSON.parse(
    fs.readFileSync(
      path.join(
        context.globalStorageUri.fsPath,
        "snipetts",
        "resource_pack",
        "sounds",
        "sound_definitions.json",
      ),
      "utf-8",
    ),
  );

  const picker = await vscode.window.showQuickPick(
    Object.keys(sounds.sound_definitions),
    {
      placeHolder: "Name of sound...",
    },
  );

  if (!picker) {
    return;
  }

  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    vscode.window.showWarningMessage("Editor not found.");
    return;
  }

  editor.edit((editBuilder) => {
    const position = editor.selection.active;
    editBuilder.insert(position, `minecraft:${picker}`);
  });
}
