import { readTags } from "./metadata";
self.onmessage = async (e) => {
  try {
    postMessage(await readTags(e.data));
  } catch {
    postMessage(null);
  }
};
