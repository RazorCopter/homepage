import fs from "fs";
import path from "path";

import { ALLOWED_CONFIG_FILES } from "pages/api/admin/config";
import { withAuth } from "utils/auth";
import { CONF_DIR } from "utils/config/config";
import { loadYaml } from "utils/config/yaml";
import createLogger from "utils/logger";

const logger = createLogger("adminRestore");

async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  const { files } = req.body || {};
  if (!files || typeof files !== "object" || Array.isArray(files)) {
    return res.status(400).json({ error: "Invalid backup payload: 'files' object is required" });
  }

  const entries = Object.entries(files);
  if (entries.length === 0) {
    return res.status(400).json({ error: "No files provided to restore" });
  }

  // Validate all files and YAML syntax before writing anything
  const validationErrors = [];
  for (const [file, content] of entries) {
    if (!ALLOWED_CONFIG_FILES.includes(file)) {
      validationErrors.push({ file, error: `Unsupported config file: ${file}` });
      continue;
    }
    if (typeof content !== "string") {
      validationErrors.push({ file, error: "File content must be a string" });
      continue;
    }
    try {
      loadYaml(content);
    } catch (err) {
      validationErrors.push({ file, error: `Invalid YAML: ${err.message}` });
    }
  }

  if (validationErrors.length > 0) {
    return res.status(400).json({ error: "Validation failed", details: validationErrors });
  }

  try {
    if (!fs.existsSync(CONF_DIR)) {
      fs.mkdirSync(CONF_DIR, { recursive: true });
    }

    const restored = [];
    for (const [file, content] of entries) {
      const filePath = path.join(CONF_DIR, file);
      fs.writeFileSync(filePath, content, "utf8");
      restored.push(file);
    }

    return res.status(200).json({ restored });
  } catch (error) {
    logger.error("Failed to restore backup: %s", error.message);
    return res.status(500).json({ error: error.message });
  }
}

export default withAuth(handler);
