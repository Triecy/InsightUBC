"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const project_support_1 = require("@ubccpsc310/project-support");
const Server_1 = __importDefault(require("./rest/Server"));
project_support_1.Log.info("App - starting");
(async () => {
    try {
        const port = 4321;
        const server = new Server_1.default(port);
        await server.start();
        project_support_1.Log.info(`App - server starts on port: ${port}`);
    }
    catch (err) {
        project_support_1.Log.error(`App - Error: ${err}`);
        process.exit(1);
    }
})();
//# sourceMappingURL=App.js.map