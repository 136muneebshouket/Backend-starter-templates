import Piscina from "piscina";
import os from "os";
import path from "path";

const cpuCount = os.cpus().length;
const workerPool = new Piscina({
  // With clustering active, each process already owns ~1 core.
  // Keep worker threads low to avoid oversubscription.
  maxThreads: Math.min(2, Math.max(cpuCount - 1, 1)),
  idleTimeout: 30000,
  execArgv: ['-r', 'ts-node/register'],
});


export default workerPool;