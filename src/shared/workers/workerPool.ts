import Piscina from "piscina";
import os from "os";
import path from "path";


const workerPool = new Piscina({
  maxThreads: Math.max(os.cpus().length - 1, 2), // Use all but one CPU core
  idleTimeout: 30000,
  execArgv: ['-r', 'ts-node/register'],
});


export default workerPool;