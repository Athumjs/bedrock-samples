import * as vscode from "vscode";
import fs from "node:fs";
import path from "node:path";

export function snipetts(
  context: vscode.ExtensionContext,
): vscode.CompletionItemProvider {
  return {
    provideCompletionItems(doc, pos) {
      if (doc.lineCount > 1) {
        return;
      }

      const line = doc.lineAt(pos).text;

      if (!line.trim().startsWith("!")) {
        return;
      }

      const pathDir = path.join(context.globalStorageUri.fsPath, "snipetts");
      const folder = doc.uri.fsPath.toLowerCase();

      return getFile(pathDir, pos, folder);
    },
  };
}

interface Manifest {
  modules: {
    type: string;
  }[];
}

function getFile(
  pathDir: string,
  pos: vscode.Position,
  folder: string,
): vscode.CompletionItem[] {
  const files = fs.readdirSync(pathDir);

  const items: vscode.CompletionItem[] = [];

  const folders = vscode.workspace.workspaceFolders;

  if (
    !folders ||
    !fs.existsSync(path.join(folders[0].uri.fsPath, "manifest.json"))
  ) {
    return [];
  }

  const manifest: Manifest = JSON.parse(
    fs.readFileSync(path.join(folders[0].uri.fsPath, "manifest.json"), "utf-8"),
  );

  let folderName = "behavior_pack";

  if (manifest.modules.find((module) => module.type === "resources")) {
    folderName = "resource_pack";
  }

  for (const file of files) {
    const filePath = path.join(pathDir, file);

    if (fs.statSync(filePath).isDirectory()) {
      if (!folder.includes(file) && file !== folderName) {
        continue;
      }
      items.push(...getFile(filePath, pos, folder));
    } else if (file.endsWith(".json")) {
      const fileName = file.replace(".json", "");
      const item = new vscode.CompletionItem(fileName);

      item.filterText = `!${fileName}`;

      const content = fs.readFileSync(filePath, "utf8");
      item.insertText = new vscode.SnippetString(content);

      const startPos = pos.translate(0, -1);
      item.range = new vscode.Range(startPos, pos);

      items.push(item);
    }
  }

  return items;
}
