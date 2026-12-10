import fs from "fs";
import path from "path";

import { ALLOWED_CONFIG_FILES } from "pages/api/admin/config";
import { withAuth } from "utils/auth";
import { CONF_DIR } from "utils/config/config";
import createLogger from "utils/logger";

const logger = createLogger("adminBackup");

async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }

  try {
    const files = {};
    for (const file of ALLOWED_CONFIG_FILES) {
      const filePath = path.join(CONF_DIR, file);
      if (fs.existsSync(filePath)) {
        files[file] = fs.readFileSync(filePath, "utf8");
      }
    }

    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      files,
    };

    const dateStamp = payload.exportedAt.slice(0, 10);
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="homepage-backup-${dateStamp}.json"`);
    return res.status(200).send(JSON.stringify(payload, null, 2));
  } catch (error) {
    logger.error("Failed to create backup: %s", error.message);
    return res.status(500).json({ error: error.message });
  }
}

export default withAuth(handler);
