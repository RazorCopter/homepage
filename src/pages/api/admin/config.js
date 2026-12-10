import fs from "fs";
import path from "path";

import * as yaml from "js-yaml";

import { withAuth } from "utils/auth";
import checkAndCopyConfig, { CONF_DIR } from "utils/config/config";
import { loadYaml } from "utils/config/yaml";
import createLogger from "utils/logger";

const logger = createLogger("adminConfig");

export const ALLOWED_CONFIG_FILES = [
  "settings.yaml",
  "services.yaml",
  "widgets.yaml",
  "bookmarks.yaml",
  "docker.yaml",
  "kubernetes.yaml",
  "proxmox.yaml",
];

function isAllowedFile(file) {
  return typeof file === "string" && ALLOWED_CONFIG_FILES.includes(file);
}

async function handler(req, res) {
  if (req.method === "GET") {
    const { file } = req.query;

    if (!file) {
      return res.status(200).json({ files: ALLOWED_CONFIG_FILES });
    }

    if (!isAllowedFile(file)) {
      return res.status(400).json({ error: `Unsupported config file: ${file}` });
    }

    try {
      checkAndCopyConfig(file);
      const filePath = path.join(CONF_DIR, file);
      const raw = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
      const parsed = raw ? loadYaml(raw) : null;
      return res.status(200).json({ file, raw, parsed });
    } catch (error) {
      logger.error("Failed to read config %s: %s", file, error.message);
      return res.status(500).json({ error: error.message });
    }
  }

  if (req.method === "PUT") {
    const { file, parsed, raw } = req.body || {};

    if (!isAllowedFile(file)) {
      return res.status(400).json({ error: `Unsupported config file: ${file}` });
    }

    try {
      let contentToWrite = "";
      if (typeof raw === "string") {
        // Validate YAML syntax before writing
        loadYaml(raw);
        contentToWrite = raw;
      } else if (parsed !== undefined) {
        contentToWrite =
          parsed === null
            ? ""
            : yaml.dump(parsed, {
                lineWidth: -1,
                noRefs: true,
                quotingType: '"',
              });
      } else {
        return res.status(400).json({ error: "Request body must include 'raw' or 'parsed'" });
      }

      if (!fs.existsSync(CONF_DIR)) {
        fs.mkdirSync(CONF_DIR, { recursive: true });
      }

      const filePath = path.join(CONF_DIR, file);
      fs.writeFileSync(filePath, contentToWrite, "utf8");

      const updatedParsed = contentToWrite ? loadYaml(contentToWrite) : null;
      return res.status(200).json({ file, raw: contentToWrite, parsed: updatedParsed });
    } catch (error) {
      logger.error("Failed to write config %s: %s", file, error.message);
      return res.status(400).json({ error: error.message });
    }
  }

  res.setHeader("Allow", ["GET", "PUT"]);
  return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
}

export default withAuth(handler);
