import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputRoot = path.join(repositoryRoot, "site", "content");
const docsRoot = path.join(outputRoot, "docs");
const markdownAndImage = /\.(md|png|jpe?g|gif|svg|webp)$/i;
const trackOrder = ["network", "os", "sql", "hld", "lld"];

const titleFromMarkdown = (markdown, fallback) => {
  const heading = markdown.match(/^#\s+(.+)$/m)?.[1];
  return (heading || fallback).replace(/^\d+[.)]?\s*/, "").trim();
};

const introFromMarkdown = (markdown) => {
  const body = markdown.replace(/^#\s+.+\n?/, "");
  const paragraph = body.split(/\n\s*\n/).map((block) => block.trim()).find((block) => (
    block && !/^(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|>|`{3}|\|)/.test(block)
  ));
  return paragraph?.replace(/\s+/g, " ").trim() || "";
};

const roadmapTopics = (markdown) => [...markdown.matchAll(/^##\s+(.+)$/gm)]
  .map((match) => match[1].replace(/^\d+[.)]?\s*/, "").trim())
  .filter((topic) => !/^(key topics|quick reference|sql cheat sheet)$/i.test(topic));

const collectFiles = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectFiles(absolute));
    else if (entry.isFile() && markdownAndImage.test(entry.name)) files.push(absolute);
  }
  return files;
};

const trackFiles = (directory) => readdir(directory, { withFileTypes: true });
const topicDirectory = path.join(repositoryRoot, "topics");
const topicFiles = (await readdir(topicDirectory))
  .filter((name) => name.endsWith(".md"))
  .sort((left, right) => {
    const leftKey = path.basename(left, ".md");
    const rightKey = path.basename(right, ".md");
    const leftOrder = trackOrder.indexOf(leftKey);
    const rightOrder = trackOrder.indexOf(rightKey);
    return (leftOrder < 0 ? trackOrder.length : leftOrder) - (rightOrder < 0 ? trackOrder.length : rightOrder)
      || left.localeCompare(right);
  });
const tracks = [];

await rm(docsRoot, { recursive: true, force: true });
await mkdir(docsRoot, { recursive: true });

for (const topicFile of topicFiles) {
  const key = path.basename(topicFile, ".md");
  const sourceTrack = path.join(repositoryRoot, key);
  let entries;
  try {
    entries = await trackFiles(sourceTrack);
  } catch (error) {
    if (error.code === "ENOENT") continue;
    throw error;
  }

  const topicMarkdown = await readFile(path.join(topicDirectory, topicFile), "utf8");
  const lessonFolders = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right, undefined, { numeric: true }));
  const modules = [];

  for (const folder of lessonFolders) {
    const sourceFolder = path.join(sourceTrack, folder);
    const files = await readdir(sourceFolder, { withFileTypes: true });
    const markdownFiles = files.filter((entry) => entry.isFile() && entry.name.endsWith(".md"));
    const lessonFile = markdownFiles.find((entry) => entry.name === "lessons.md")
      || markdownFiles.find((entry) => entry.name === "README.md")
      || markdownFiles[0];
    if (!lessonFile) continue;

    const sourcePath = path.join(sourceFolder, lessonFile.name);
    const markdown = await readFile(sourcePath, "utf8");
    const relativePath = path.relative(repositoryRoot, sourcePath).split(path.sep).join("/");
    modules.push({
      id: `${key}/${folder}`,
      title: titleFromMarkdown(markdown, folder.replace(/^\d+-/, "").replace(/-/g, " ")),
      path: `content/docs/${relativePath}`,
      folder,
    });
  }

  if (!modules.length) continue;

  const filesToCopy = await collectFiles(sourceTrack);
  for (const file of filesToCopy) {
    const destination = path.join(docsRoot, path.relative(repositoryRoot, file));
    await mkdir(path.dirname(destination), { recursive: true });
    await cp(file, destination);
  }

  const topicTitle = titleFromMarkdown(topicMarkdown, key);
  const topics = roadmapTopics(topicMarkdown);
  const description = introFromMarkdown(topicMarkdown)
    || `Explore ${modules.length} lessons covering ${topics.slice(0, 3).join(", ")}.`;
  tracks.push({
    id: key,
    title: topicTitle.replace(/\s+Roadmap$/i, ""),
    category: key === "hld" ? "Architecture" : key === "lld" ? "Implementation" : "Foundations",
    description,
    topics,
    modules,
  });
}

await writeFile(path.join(outputRoot, "catalog.json"), `${JSON.stringify({ tracks }, null, 2)}\n`);
console.log(`Built lesson catalog with ${tracks.length} tracks and ${tracks.reduce((sum, track) => sum + track.modules.length, 0)} lessons.`);
