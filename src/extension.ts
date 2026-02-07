import * as vscode from "vscode";
import { snipetts } from "./snipetts";
import { pickTexture } from "./commands/pickTexture";
import { pickSound } from "./commands/pickSound";
import { assets } from "./assets";

export function activate(context: vscode.ExtensionContext) {
  assets(context);

  // snipetts
  const snipettsContext = vscode.languages.registerCompletionItemProvider(
    {
      language: "json",
      scheme: "file",
    },
    snipetts(context),
    "!",
  );

  context.subscriptions.push(snipettsContext);

  // pickTexture
  const pickTextureContext = vscode.commands.registerCommand(
    "bedrock-samples.getTexture",
    () => pickTexture(context),
  );

  context.subscriptions.push(pickTextureContext);

  // pick
  const pickSoundContext = vscode.commands.registerCommand(
    "bedrock-samples.getSound",
    () => pickSound(context),
  );

  context.subscriptions.push(pickSoundContext);
}
