"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Server_1 = __importDefault(require("../src/rest/Server"));
const supertest_1 = __importDefault(require("supertest"));
const IInsightFacade_1 = require("../src/controller/IInsightFacade");
const chai_1 = require("chai");
const fs = __importStar(require("fs-extra"));
describe("Server Integration Tests", function () {
    let server;
    let app;
    let ubcContentBuffer;
    let testContentBuffer;
    before(async function () {
        server = new Server_1.default(4321);
        await server.start();
        app = (0, supertest_1.default)(server.getExpress());
        ubcContentBuffer = await fs.readFile("test/resources/archives/pair.zip");
        testContentBuffer = await fs.readFile("test/resources/archives/test_1.zip");
    });
    beforeEach(async function () {
        const listRes = await app.get("/datasets");
        const deleteDatasetPromises = [];
        if (listRes.status === 200 && listRes.body.result && Array.isArray(listRes.body.result)) {
            for (const ele of listRes.body.result) {
                deleteDatasetPromises.push(app.delete(`/dataset/${ele.id}`));
            }
        }
        await Promise.all(deleteDatasetPromises);
    });
    after(async function () {
        await server.stop();
    });
    it("should successfully add a sections dataset", async function () {
        const response = await app
            .put("/dataset/ubc")
            .send(ubcContentBuffer)
            .set("Content-Type", "application/x-zip-compressed");
        (0, chai_1.expect)(response.status).to.equal(201);
        (0, chai_1.expect)(response.body).to.have.property("result");
        (0, chai_1.expect)(response.body.result).to.have.members(["ubc"]);
    });
    it("should successfully remove a dataset", async function () {
        await app.put("/dataset/ut").send(ubcContentBuffer).set("Content-Type", "application/x-zip-compressed");
        const response = await app.delete("/dataset/ut");
        (0, chai_1.expect)(response.status).to.equal(200);
        (0, chai_1.expect)(response.body).to.have.property("result");
        (0, chai_1.expect)(response.body.result).to.deep.equal("ut");
        const listedRes = await app.get("/datasets");
        (0, chai_1.expect)(listedRes.body.result).to.deep.equal([]);
    });
    it("should successfully list datasets", async function () {
        await app.put("/dataset/ubc").send(ubcContentBuffer).set("Content-Type", "application/x-zip-compressed");
        const response = await app.get("/datasets");
        (0, chai_1.expect)(response.status).to.equal(200);
        (0, chai_1.expect)(response.body).to.have.property("result");
        const expected = [{ id: "ubc", kind: IInsightFacade_1.InsightDatasetKind.Sections, numRows: 64612 }];
        (0, chai_1.expect)(response.body.result).to.deep.equal(expected);
    });
    it("should successfully list all the datasets", async function () {
        await app.put("/dataset/ubc").send(ubcContentBuffer).set("Content-Type", "application/x-zip-compressed");
        await app.put("/dataset/test").send(testContentBuffer).set("Content-Type", "application/x-zip-compressed");
        const response = await app.get("/datasets");
        (0, chai_1.expect)(response.status).to.equal(200);
        (0, chai_1.expect)(response.body).to.have.property("result");
        const expected = [
            { id: "ubc", kind: IInsightFacade_1.InsightDatasetKind.Sections, numRows: 64612 },
            { id: "test", kind: IInsightFacade_1.InsightDatasetKind.Sections, numRows: 2 },
        ];
        (0, chai_1.expect)(response.body.result).to.deep.equal(expected);
    });
    it("should successfully perform a query on the dataset by bar chart", async function () {
        await app.put("/dataset/sections").send(ubcContentBuffer).set("Content-Type", "application/x-zip-compressed");
        const data = await fs.readFile("test/resources/queries/integration/bar.json", "utf-8");
        const query = JSON.parse(data);
        const response = await app.post("/query").send(query).set("Content-Type", "application/json");
        (0, chai_1.expect)(response.status).to.equal(200);
        (0, chai_1.expect)(response.body).to.have.property("result");
        const expected = [
            { sections_dept: "biol", count: 4 },
            { sections_dept: "chem", count: 16 },
            { sections_dept: "cpsc", count: 2 },
            { sections_dept: "econ", count: 5 },
            { sections_dept: "math", count: 8 },
            { sections_dept: "phys", count: 4 },
            { sections_dept: "psyc", count: 3 },
        ];
        (0, chai_1.expect)(response.body.result).to.have.deep.members(expected);
    });
    it("should successfully perform a query on the dataset by pie chart", async function () {
        await app.put("/dataset/sections").send(ubcContentBuffer).set("Content-Type", "application/x-zip-compressed");
        const data = await fs.readFile("test/resources/queries/integration/pie.json", "utf-8");
        const query = JSON.parse(data);
        const response = await app.post("/query").send(query).set("Content-Type", "application/json");
        (0, chai_1.expect)(response.status).to.equal(200);
        (0, chai_1.expect)(response.body).to.have.property("result");
        const expected = [{ countfail: 51, countpass: 234 }];
        (0, chai_1.expect)(response.body.result).to.have.deep.members(expected);
    });
    it("should successfully perform a query on the dataset by line chart", async function () {
        await app.put("/dataset/sections").send(ubcContentBuffer).set("Content-Type", "application/x-zip-compressed");
        const data = await fs.readFile("test/resources/queries/integration/line.json", "utf-8");
        const query = JSON.parse(data);
        const response = await app.post("/query").send(query).set("Content-Type", "application/json");
        (0, chai_1.expect)(response.status).to.equal(200);
        (0, chai_1.expect)(response.body).to.have.property("result");
        const expected = [
            { sections_year: 2011, yearAVG: 77.42 },
            { sections_year: 2012, yearAVG: 76.35 },
            { sections_year: 2013, yearAVG: 77.54 },
            { sections_year: 2014, yearAVG: 77.48 },
            { sections_year: 2015, yearAVG: 78.13 },
            { sections_year: 2016, yearAVG: 78.37 },
        ];
        (0, chai_1.expect)(response.body.result).to.have.deep.members(expected);
    });
});
//# sourceMappingURL=Server.spec.js.map