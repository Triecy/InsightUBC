"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const IInsightFacade_1 = require("./IInsightFacade");
const fs_extra_1 = __importDefault(require("fs-extra"));
const SectionController_1 = require("../DatasetController/SectionController");
const RoomController_1 = require("../DatasetController/RoomController");
const Section_1 = require("../DataSet/Section");
const QueryParser_1 = require("../Query/Parser/QueryParser");
const QueryAST_1 = require("../Query/QueryAST");
const QueryValidator_1 = require("../Query/QueryValidator");
const QueryFilter_1 = require("../Query/QueryFilter");
const QueryTransformer_1 = require("../Query/QueryTransformer");
const QueryResult_1 = require("../Query/QueryResult");
const MAX_RESULT_NUM = 5000;
class InsightFacade {
    inMemoryStore;
    constructor() {
        this.inMemoryStore = new Map();
        this.loadDataset().catch((err) => {
            throw new Error("failed to load from disk.");
        });
    }
    async addDataset(id, content, kind) {
        await this.loadDataset();
        if (!id || id.trim() === "" || id.includes("_"))
            throw new IInsightFacade_1.InsightError("id invalid");
        if (this.inMemoryStore.has(id))
            throw new IInsightFacade_1.InsightError("Dataset id already exists");
        let controller = new SectionController_1.SectionController();
        if (kind === IInsightFacade_1.InsightDatasetKind.Rooms)
            controller = new RoomController_1.RoomController();
        try {
            return await controller.addKind(id, content, kind, this.inMemoryStore);
        }
        catch (err) {
            throw new IInsightFacade_1.InsightError("Failed to add dataset: " + err.message);
        }
    }
    async removeDataset(id) {
        if (!id || id.trim() === "" || id.includes("_"))
            throw new IInsightFacade_1.InsightError("id invalid");
        await this.loadDataset();
        if (!this.inMemoryStore.has(id))
            throw new IInsightFacade_1.NotFoundError("Dataset id does not exists");
        this.inMemoryStore.delete(id);
        const filePath = `data/${id}.txt`;
        try {
            const exists = await fs_extra_1.default.pathExists(filePath);
            if (exists) {
                await fs_extra_1.default.remove(filePath);
            }
        }
        catch (err) {
            throw new IInsightFacade_1.InsightError("Failed to remove dataset from disk: " + err.message);
        }
        return id;
    }
    async listDatasets() {
        await this.loadDataset();
        const datasets = [];
        for (const [id, dataSet] of this.inMemoryStore.entries()) {
            datasets.push({
                id: id,
                kind: dataSet.insightDataset.kind,
                numRows: dataSet.insightDataset.numRows,
            });
        }
        return datasets;
    }
    async performQuery(query) {
        await this.loadDataset();
        try {
            const queryAST = QueryParser_1.QueryParser.parseQuery(query);
            QueryValidator_1.QueryValidator.validateQuery(queryAST, this.inMemoryStore);
            const targetDataset = this.inMemoryStore.get(queryAST.id);
            const originalData = targetDataset.getEntries();
            const filteredData = QueryFilter_1.QueryFilter.filterData(queryAST.where, originalData);
            let transData = [];
            if (!queryAST.transformations) {
                for (const entry of filteredData) {
                    const insightRow = {};
                    for (const key of queryAST.options.COLUMNS) {
                        let value;
                        if (entry instanceof Section_1.Section)
                            value = (0, QueryAST_1.getSectionInfo)(key, entry);
                        else
                            value = (0, QueryAST_1.getRoomInfo)(key, entry);
                        insightRow[key] = value;
                    }
                    transData.push(insightRow);
                }
            }
            else {
                transData = QueryTransformer_1.QueryTransformer.transformData(queryAST.transformations, filteredData);
            }
            if (transData.length > MAX_RESULT_NUM) {
                throw new IInsightFacade_1.ResultTooLargeError("The result is larger than maximum limit.");
            }
            const finalResults = QueryResult_1.QueryResult.resultQuery(transData, queryAST.options);
            return Promise.resolve(finalResults);
        }
        catch (err) {
            if (err instanceof IInsightFacade_1.InsightError || err instanceof IInsightFacade_1.ResultTooLargeError) {
                throw err;
            }
            throw new IInsightFacade_1.InsightError("An unexpected error occurred during query execution:" + err.message);
        }
    }
    async loadDataset() {
        const dir = "./data";
        if (!(await fs_extra_1.default.pathExists(dir)))
            return;
        const files = await fs_extra_1.default.readdir(dir);
        const readPromises = files
            .filter((file) => file.endsWith(".txt"))
            .map(async (file) => {
            try {
                const rawData = await fs_extra_1.default.readFile(`${dir}/${file}`, "utf-8");
                const parsed = JSON.parse(rawData);
                const kind = parsed.insightDataset.kind;
                let controller = new SectionController_1.SectionController();
                if (kind === IInsightFacade_1.InsightDatasetKind.Rooms)
                    controller = new RoomController_1.RoomController();
                await controller.loadKind(rawData, this.inMemoryStore);
            }
            catch (_err) { }
        });
        await Promise.all(readPromises);
    }
}
exports.default = InsightFacade;
//# sourceMappingURL=InsightFacade.js.map