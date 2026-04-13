import { action } from "./_generated/server";
import { v } from "convex/values";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs";
import path from "path";

const execAsync = promisify(exec);

export const runPython = action({
  args: {
    code: v.string(),
  },
  returns: v.object({
    stdout: v.string(),
    stderr: v.string(),
    success: v.boolean(),
  }),
  handler: async (ctx, args) => {
    // We'll create a temporary script that imports our modernized chempy
    // The lib is at /home/engine/project/app/src/lib/chempy
    // We need to add src/lib to PYTHONPATH
    
    const projectRoot = "/home/engine/project/app";
    const libPath = path.join(projectRoot, "src/lib");
    
    const script = `
import sys
sys.path.append("${libPath}")
try:
${args.code.split('\n').map(line => '    ' + line).join('\n')}
except Exception as e:
    import traceback
    print(traceback.format_exc(), file=sys.stderr)
    sys.exit(1)
`;

    const tempFilePath = path.join(projectRoot, `temp_script_${Date.now()}.py`);
    fs.writeFileSync(tempFilePath, script);

    try {
      const { stdout, stderr } = await execAsync(`python3 ${tempFilePath}`);
      return {
        stdout: stdout || "",
        stderr: stderr || "",
        success: true,
      };
    } catch (error: any) {
      return {
        stdout: error.stdout || "",
        stderr: error.stderr || "",
        success: false,
      };
    } finally {
      if (fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath);
      }
    }
  },
});
