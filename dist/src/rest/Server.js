"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const InsightFacade_1 = __importDefault(require("../controller/InsightFacade"));
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const project_support_1 = require("@ubccpsc310/project-support");
const IInsightFacade_1 = require("../controller/IInsightFacade");
const OK = 200;
const created = 201;
const badRequest = 400;
const internalServerError = 500;
const notFound = 404;
class Server {
    facade;
    port;
    express;
    server;
    constructor(port) {
        project_support_1.Log.info(`Server::init(${port}) - Initiate the server`);
        this.facade = new InsightFacade_1.default();
        this.port = port;
        this.express = (0, express_1.default)();
        this.registerMiddleware();
        this.registerRoutes();
    }
    getExpress() {
        return this.express;
    }
    async start() {
        return new Promise((resolve, reject) => {
            this.server = this.express
                .listen(this.port, () => {
                project_support_1.Log.info(`Server::start() - Server starts on port: ${this.port}`);
                resolve();
            })
                .on("error", (err) => {
                project_support_1.Log.error(`Server::start() - Server fails to start.`);
                reject(err);
            });
        });
    }
    async stop() {
        return new Promise((resolve, reject) => {
            if (this.server) {
                this.server.close(() => {
                    project_support_1.Log.info("Server::stop() - Stop the server");
                    resolve();
                });
            }
            else {
                reject(new Error("Server not started"));
            }
        });
    }
    registerMiddleware() {
        this.express.use(express_1.default.json());
        this.express.use(express_1.default.raw({ type: "application/*", limit: "10mb" }));
        this.express.use((0, cors_1.default)());
    }
    registerRoutes() {
        project_support_1.Log.info(`Server::registerRoutes()`);
        this.express.get("/echo/:msg", Server.echo);
        this.express.put("/dataset/:id", this.addDatasetHandler.bind(this));
        this.express.delete("/dataset/:id", this.removeDatasetHandler.bind(this));
        this.express.get("/datasets", this.listDatasetHandler.bind(this));
        this.express.post("/query", this.performQueryHandler.bind(this));
    }
    static echo(req, res) {
        try {
            project_support_1.Log.trace(`Server::echo(..) - Testing the server`);
            const response = { input: req.params.msg };
            res.status(OK).json(response);
        }
        catch (err) {
            res.status(badRequest).json({ error: err });
        }
    }
    async addDatasetHandler(req, res) {
        try {
            const id = req.params.id;
            const content = Buffer.from(req.body).toString("base64");
            project_support_1.Log.trace(`Server::addDatasetHandler( ${id} ) - try to add dataset.`);
            const allAddedIDs = await this.facade.addDataset(id, content, IInsightFacade_1.InsightDatasetKind.Sections);
            res.status(created).json({ result: allAddedIDs });
        }
        catch (err) {
            if (err instanceof IInsightFacade_1.InsightError) {
                res.status(badRequest).json({ error: err.message });
            }
            else {
                res.status(internalServerError).json({ error: "Unknown server error occurred." });
            }
        }
    }
    async removeDatasetHandler(req, res) {
        try {
            const id = req.params.id;
            project_support_1.Log.trace(`Server::removeDatasetHandler( ${id} ) - try to remove dataset.`);
            const removeId = await this.facade.removeDataset(id);
            res.status(OK).json({ result: removeId });
        }
        catch (err) {
            if (err instanceof IInsightFacade_1.NotFoundError) {
                res.status(notFound).json({ error: err.message });
            }
            else if (err instanceof IInsightFacade_1.InsightError) {
                res.status(badRequest).json({ err: err.message });
            }
            else {
                res.status(internalServerError).json({ error: "Unknown server error occurred." });
            }
        }
    }
    async listDatasetHandler(req, res) {
        try {
            project_support_1.Log.trace(`Server::listDatasetHandler() - try to list datasets.`);
            const listed = await this.facade.listDatasets();
            res.status(OK).json({ result: listed });
        }
        catch (err) {
            if (err instanceof IInsightFacade_1.InsightError) {
                res.status(badRequest).json({ error: err.message });
            }
            else {
                res.status(internalServerError).json({ error: "Unknown server error occurred." });
            }
        }
    }
    async performQueryHandler(req, res) {
        try {
            project_support_1.Log.trace(`Server::performQueryHandler() - try to perform query on the dataset.`);
            const inputQuery = req.body;
            const resultTable = await this.facade.performQuery(inputQuery);
            res.status(OK).json({ result: resultTable });
        }
        catch (err) {
            if (err instanceof IInsightFacade_1.InsightError) {
                res.status(badRequest).json({ error: err.message });
            }
            else {
                res.status(internalServerError).json({ error: "Unknown server error occurred." });
            }
        }
    }
}
exports.default = Server;
//# sourceMappingURL=Server.js.map