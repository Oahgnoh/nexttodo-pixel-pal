// nexttodo-plugin 1.5.0 builds pages but does not copy the stylesheets manifest.cards / manifest.badges name,
// so the package fails its own check. Copy those files next to the built pages and repack the zip without dates.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { crc32 } from "node:zlib";

const root = process.cwd();
const manifest = JSON.parse(readFileSync("plugin.json", "utf8"));
const extra = [...new Set([manifest.cards?.css, manifest.badges?.css].filter(Boolean))];

for (const file of extra) {
  if (!existsSync(file)) throw new Error("plugin.json names a missing stylesheet: " + file);
  const target = join(root, "dist", "plugin", file);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, readFileSync(join(root, file)));
}

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(relative(join(root, "dist", "plugin"), full).split(sep).join("/"));
  }
  return out;
}

/** Stored entries, UTF-8 names, 1980-01-01, so the same files make the same zip. */
function zip(files) {
  const parts = [];
  const central = [];
  let offset = 0;
  for (const name of files) {
    const data = readFileSync(join(root, "dist", "plugin", name));
    const path = Buffer.from(name);
    const sum = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(0x21, 12);
    local.writeUInt32LE(sum, 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(path.length, 26);
    const entry = Buffer.alloc(46);
    entry.writeUInt32LE(0x02014b50, 0);
    entry.writeUInt16LE(20, 4);
    entry.writeUInt16LE(20, 6);
    entry.writeUInt16LE(0x0800, 8);
    entry.writeUInt16LE(0x21, 14);
    entry.writeUInt32LE(sum, 16);
    entry.writeUInt32LE(data.length, 20);
    entry.writeUInt32LE(data.length, 24);
    entry.writeUInt16LE(path.length, 28);
    entry.writeUInt32LE(offset, 42);
    parts.push(local, path, data);
    central.push(entry, path);
    offset += local.length + path.length + data.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(central.reduce((n, b) => n + b.length, 0), 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, ...central, end]);
}

if (extra.length) {
  const files = walk(join(root, "dist", "plugin"));
  writeFileSync(join(root, "dist", "plugin.zip"), zip(files));
  console.log("Packed " + extra.join(", ") + " into dist/plugin.zip");
}
