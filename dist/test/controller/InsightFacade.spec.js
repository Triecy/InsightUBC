"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const IInsightFacade_1 = require("../../src/controller/IInsightFacade");
const InsightFacade_1 = __importDefault(require("../../src/controller/InsightFacade"));
const Section_1 = require("../../src/DataSet/Section");
const TestUtil_1 = require("../TestUtil");
const chai_1 = require("chai");
const chai_as_promised_1 = __importDefault(require("chai-as-promised"));
const Room_1 = require("../../src/DataSet/Room");
(0, chai_1.use)(chai_as_promised_1.default);
describe("InsightFacade", function () {
    let facade;
    let sections;
    let sectionsTest1;
    let sectionsTest2;
    let sectionsInvalidContent;
    let sectionsInvalidRoot;
    let section;
    let rooms;
    let roomsTest1;
    let roomsTest2;
    let roomsInvalidContent;
    let roomsInvalidIndex;
    let roomsInvalidIndex1;
    let roomsInvalidRoot;
    let room;
    before(async function () {
        sections = await (0, TestUtil_1.getContentFromArchives)("pair.zip");
        sectionsTest1 = await (0, TestUtil_1.getContentFromArchives)("test_1.zip");
        sectionsTest2 = await (0, TestUtil_1.getContentFromArchives)("test_2.zip");
        sectionsInvalidContent = await (0, TestUtil_1.getContentFromArchives)("invalidContent.zip");
        sectionsInvalidRoot = await (0, TestUtil_1.getContentFromArchives)("invalidRoot.zip");
        section = new Section_1.Section("uuid", "ubc", "testSection", "prof", "cpsc", 2020, 90, 50, 2, 40);
        rooms = await (0, TestUtil_1.getContentFromArchives)("campus.zip");
        roomsTest1 = await (0, TestUtil_1.getContentFromArchives)("room_1.zip");
        roomsTest2 = await (0, TestUtil_1.getContentFromArchives)("room_2.zip");
        roomsInvalidContent = await (0, TestUtil_1.getContentFromArchives)("invalidRooms.zip");
        roomsInvalidIndex = await (0, TestUtil_1.getContentFromArchives)("invalidIndex.zip");
        roomsInvalidIndex1 = await (0, TestUtil_1.getContentFromArchives)("invalidIndex1.zip");
        roomsInvalidRoot = await (0, TestUtil_1.getContentFromArchives)("invalidRoomRoot.zip");
        room = new Room_1.Room("Fullname", "Shortname", "1012", "name", "address", 49.2606, -123.249, 120, "type", "furniture", "href");
        await (0, TestUtil_1.clearDisk)();
    });
    beforeEach(async function () {
    });
    describe("AddDataset", function () {
        beforeEach(async function () {
            await (0, TestUtil_1.clearDisk)();
            facade = new InsightFacade_1.default();
        });
        it("should add data to the disk when new instance", async function () {
            const result = await facade.addDataset("ubc", sectionsTest1, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(result).to.have.members(["ubc"]);
            facade = new InsightFacade_1.default();
            const resultTwo = await facade.addDataset("bar", sectionsTest2, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(resultTwo).to.have.members(["ubc", "bar"]);
        });
        it("should reject with an empty dataset id", async function () {
            try {
                await facade.addDataset("", sections, IInsightFacade_1.InsightDatasetKind.Sections);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("should reject with a whitespace (two)", async function () {
            try {
                await facade.addDataset(" ", sections, IInsightFacade_1.InsightDatasetKind.Sections);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("should reject with an invalid content", async function () {
            try {
                await facade.addDataset("foo", sectionsInvalidContent, IInsightFacade_1.InsightDatasetKind.Sections);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("should reject with an invalid root", async function () {
            try {
                await facade.addDataset("bar", sectionsInvalidRoot, IInsightFacade_1.InsightDatasetKind.Sections);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("should successfully add a dataset (one)", async function () {
            const result = await facade.addDataset("ubc", sections, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(result).to.have.members(["ubc"]);
        });
        it("should successfully add a dataset (two)", async function () {
            const result = await facade.addDataset("ubc", sectionsTest1, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(result).to.have.members(["ubc"]);
            const resultTwo = await facade.addDataset("bar", sectionsTest2, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(resultTwo).to.have.members(["ubc", "bar"]);
        });
        it("should not add a dataset with the same id of an already added dataset", async function () {
            const result = await facade.addDataset("ubc", sectionsTest1, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(result).to.have.members(["ubc"]);
            try {
                await facade.addDataset("ubc", sectionsTest2, IInsightFacade_1.InsightDatasetKind.Sections);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("should reject with an underscore id", async function () {
            try {
                await facade.addDataset("_ubc", sections, IInsightFacade_1.InsightDatasetKind.Sections);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("should reject with an invalid kind", async function () {
            try {
                await facade.addDataset("foo", sections, IInsightFacade_1.InsightDatasetKind.Rooms);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("should reject with an whitespace id", async function () {
            try {
                await facade.addDataset("	", sections, IInsightFacade_1.InsightDatasetKind.Sections);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("ROOM: should successfully add a valid rooms dataset", async function () {
            const result = await facade.addDataset("campus", rooms, IInsightFacade_1.InsightDatasetKind.Rooms);
            (0, chai_1.expect)(result).to.have.members(["campus"]);
        });
        it("ROOM: should successfully add multiple room datasets", async function () {
            const result = await facade.addDataset("campus", roomsTest1, IInsightFacade_1.InsightDatasetKind.Rooms);
            (0, chai_1.expect)(result).to.have.members(["campus"]);
            const resultTwo = await facade.addDataset("north", roomsTest2, IInsightFacade_1.InsightDatasetKind.Rooms);
            (0, chai_1.expect)(resultTwo).to.have.members(["campus", "north"]);
        });
        it("ROOM: should reject an empty dataset id", async function () {
            try {
                await facade.addDataset("", rooms, IInsightFacade_1.InsightDatasetKind.Rooms);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("ROOM: should reject a whitespace id", async function () {
            try {
                await facade.addDataset(" ", rooms, IInsightFacade_1.InsightDatasetKind.Rooms);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("ROOM: should reject an underscore id", async function () {
            try {
                await facade.addDataset("_campus", rooms, IInsightFacade_1.InsightDatasetKind.Rooms);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("ROOM: should reject invalid room content", async function () {
            try {
                await facade.addDataset("campus", roomsInvalidContent, IInsightFacade_1.InsightDatasetKind.Rooms);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("ROOM: should reject no index file", async function () {
            try {
                await facade.addDataset("campus", roomsInvalidRoot, IInsightFacade_1.InsightDatasetKind.Rooms);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("ROOM: should reject invalid index file", async function () {
            try {
                await facade.addDataset("campus", roomsInvalidIndex, IInsightFacade_1.InsightDatasetKind.Rooms);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("ROOM: should reject invalid index file", async function () {
            try {
                await facade.addDataset("campus", roomsInvalidIndex1, IInsightFacade_1.InsightDatasetKind.Rooms);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("ROOM: should not add a dataset with the same id again", async function () {
            const result = await facade.addDataset("campus", roomsTest1, IInsightFacade_1.InsightDatasetKind.Rooms);
            (0, chai_1.expect)(result).to.have.members(["campus"]);
            try {
                await facade.addDataset("campus", roomsTest2, IInsightFacade_1.InsightDatasetKind.Rooms);
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("ROOM: should persist rooms dataset on disk and reload correctly", async function () {
            const result = await facade.addDataset("campus", roomsTest1, IInsightFacade_1.InsightDatasetKind.Rooms);
            (0, chai_1.expect)(result).to.have.members(["campus"]);
            facade = new InsightFacade_1.default();
            const resultTwo = await facade.addDataset("east", roomsTest2, IInsightFacade_1.InsightDatasetKind.Rooms);
            (0, chai_1.expect)(resultTwo).to.have.members(["campus", "east"]);
        });
    });
    describe("RemoveDataset", function () {
        beforeEach(async function () {
            await (0, TestUtil_1.clearDisk)();
            facade = new InsightFacade_1.default();
        });
        it("should successfully remove a dataset", async function () {
            const result = await facade.addDataset("foo", sections, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(result).to.have.members(["foo"]);
            const removeId = await facade.removeDataset("foo");
            (0, chai_1.expect)(removeId).to.deep.equal("foo");
            const listAll = await facade.listDatasets();
            (0, chai_1.expect)(listAll).to.deep.equal([]);
        });
        it("should remove the data in the disk even when new instance", async function () {
            const result = await facade.addDataset("foo", sections, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(result).to.have.members(["foo"]);
            facade = new InsightFacade_1.default();
            const removeId = await facade.removeDataset("foo");
            (0, chai_1.expect)(removeId).to.deep.equal("foo");
        });
        it("should reject a valid id was not yet added)", async function () {
            const result = await facade.addDataset("foo", sections, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(result).to.have.members(["foo"]);
            try {
                await facade.removeDataset("bar");
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.NotFoundError);
            }
        });
        it("should not remove a database twice)", async function () {
            const result = await facade.addDataset("foo", sections, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(result).to.have.members(["foo"]);
            await facade.removeDataset("foo");
            try {
                await facade.removeDataset("foo");
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.NotFoundError);
            }
        });
        it("should reject an invalid id (with underscore)", async function () {
            const result = await facade.addDataset("foo", sections, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(result).to.have.members(["foo"]);
            try {
                await facade.removeDataset("_foo");
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("should reject an invalid id (with space)", async function () {
            const result = await facade.addDataset("foo", sections, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(result).to.have.members(["foo"]);
            try {
                await facade.removeDataset("	");
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("should reject an invalid id (empty id)", async function () {
            const result = await facade.addDataset("foo", sections, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(result).to.have.members(["foo"]);
            try {
                await facade.removeDataset("");
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("ROOM: should successfully remove a rooms dataset", async function () {
            const result = await facade.addDataset("campus", rooms, IInsightFacade_1.InsightDatasetKind.Rooms);
            (0, chai_1.expect)(result).to.have.members(["campus"]);
            const removed = await facade.removeDataset("campus");
            (0, chai_1.expect)(removed).to.equal("campus");
        });
        it("ROOM: should remove dataset even after reloading instance", async function () {
            await facade.addDataset("campus", rooms, IInsightFacade_1.InsightDatasetKind.Rooms);
            facade = new InsightFacade_1.default();
            const removed = await facade.removeDataset("campus");
            (0, chai_1.expect)(removed).to.equal("campus");
        });
        it("ROOM: should reject removal of non-existent id", async function () {
            await facade.addDataset("campus", rooms, IInsightFacade_1.InsightDatasetKind.Rooms);
            try {
                await facade.removeDataset("north");
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.NotFoundError);
            }
        });
        it("ROOM: should reject invalid id with underscore", async function () {
            await facade.addDataset("campus", rooms, IInsightFacade_1.InsightDatasetKind.Rooms);
            try {
                await facade.removeDataset("_campus");
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("ROOM: should reject invalid id with space", async function () {
            await facade.addDataset("campus", rooms, IInsightFacade_1.InsightDatasetKind.Rooms);
            try {
                await facade.removeDataset("  ");
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("ROOM: should reject empty id", async function () {
            await facade.addDataset("campus", rooms, IInsightFacade_1.InsightDatasetKind.Rooms);
            try {
                await facade.removeDataset("");
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
            }
        });
        it("ROOM: should not remove dataset twice", async function () {
            await facade.addDataset("campus", rooms, IInsightFacade_1.InsightDatasetKind.Rooms);
            await facade.removeDataset("campus");
            try {
                await facade.removeDataset("campus");
                chai_1.expect.fail("Should have thrown!");
            }
            catch (err) {
                (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.NotFoundError);
            }
        });
    });
    describe("listDatasets", function () {
        beforeEach(async function () {
            await (0, TestUtil_1.clearDisk)();
            facade = new InsightFacade_1.default();
        });
        it("should successfully list empty dataset", async function () {
            const result = await facade.listDatasets();
            (0, chai_1.expect)(result).to.deep.equal([]);
        });
        it("should successfully list one dataset", async function () {
            const result = await facade.addDataset("ubc", sections, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(result).to.have.members(["ubc"]);
            const listAll = await facade.listDatasets();
            const expected = [{ id: "ubc", kind: IInsightFacade_1.InsightDatasetKind.Sections, numRows: 64612 }];
            (0, chai_1.expect)(listAll).to.deep.equal(expected);
        });
        it("should successfully list one dataset (second)", async function () {
            const result = await facade.addDataset("foo", sectionsTest1, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(result).to.have.members(["foo"]);
            const listAll = await facade.listDatasets();
            const expected = [{ id: "foo", kind: IInsightFacade_1.InsightDatasetKind.Sections, numRows: 2 }];
            (0, chai_1.expect)(listAll).to.deep.equal(expected);
        });
        it("should successfully list two datasets", async function () {
            const result = await facade.addDataset("foo", sectionsTest1, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(result).to.have.members(["foo"]);
            const resultTwo = await facade.addDataset("bar", sectionsTest2, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(resultTwo).to.have.members(["foo", "bar"]);
            const listAll = await facade.listDatasets();
            const myDataset1 = { id: "foo", kind: IInsightFacade_1.InsightDatasetKind.Sections, numRows: 2 };
            const myDataset2 = { id: "bar", kind: IInsightFacade_1.InsightDatasetKind.Sections, numRows: 2 };
            (0, chai_1.expect)(listAll).to.have.deep.members([myDataset1, myDataset2]);
        });
        it("should not list removed dataset", async function () {
            const result = await facade.addDataset("foo", sectionsTest1, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(result).to.have.members(["foo"]);
            const resultTwo = await facade.addDataset("bar", sectionsTest2, IInsightFacade_1.InsightDatasetKind.Sections);
            (0, chai_1.expect)(resultTwo).to.have.members(["foo", "bar"]);
            await facade.removeDataset("foo");
            const listAll = await facade.listDatasets();
            const myDataset2 = [{ id: "bar", kind: IInsightFacade_1.InsightDatasetKind.Sections, numRows: 2 }];
            (0, chai_1.expect)(listAll).to.deep.equal(myDataset2);
        });
        it("ROOM: should list one rooms dataset correctly", async function () {
            await facade.addDataset("campus", roomsTest1, IInsightFacade_1.InsightDatasetKind.Rooms);
            const list = await facade.listDatasets();
            const expected = [{ id: "campus", kind: IInsightFacade_1.InsightDatasetKind.Rooms, numRows: 6 }];
            (0, chai_1.expect)(list).to.deep.equal(expected);
        });
        it("ROOM: should list multiple room datasets correctly", async function () {
            await facade.addDataset("campus", roomsTest1, IInsightFacade_1.InsightDatasetKind.Rooms);
            await facade.addDataset("north", roomsTest2, IInsightFacade_1.InsightDatasetKind.Rooms);
            const list = await facade.listDatasets();
            const expected = [
                { id: "campus", kind: IInsightFacade_1.InsightDatasetKind.Rooms, numRows: 6 },
                { id: "north", kind: IInsightFacade_1.InsightDatasetKind.Rooms, numRows: 11 },
            ];
            (0, chai_1.expect)(list).to.have.deep.members(expected);
        });
        it("ROOM: should not list removed dataset", async function () {
            await facade.addDataset("campus", roomsTest1, IInsightFacade_1.InsightDatasetKind.Rooms);
            await facade.addDataset("north", roomsTest2, IInsightFacade_1.InsightDatasetKind.Rooms);
            await facade.removeDataset("campus");
            const list = await facade.listDatasets();
            const expected = [{ id: "north", kind: IInsightFacade_1.InsightDatasetKind.Rooms, numRows: 11 }];
            (0, chai_1.expect)(list).to.deep.equal(expected);
        });
    });
    describe("PerformQuery", function () {
        async function checkQuery() {
            if (!this.test) {
                throw new Error("Invalid call to checkQuery." +
                    "Usage: 'checkQuery' must be passed as the second parameter of Mocha's it(..) function." +
                    "Do not invoke the function directly.");
            }
            const { input, expected, errorExpected } = await (0, TestUtil_1.loadTestQuery)(this.test.title);
            let result = [];
            try {
                result = await facade.performQuery(input);
            }
            catch (err) {
                if (!errorExpected) {
                    chai_1.expect.fail(`performQuery threw unexpected error: ${err}`);
                }
                if (expected === "InsightError") {
                    (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.InsightError);
                }
                else if (expected === "ResultTooLargeError") {
                    (0, chai_1.expect)(err).to.be.instanceOf(IInsightFacade_1.ResultTooLargeError);
                }
                return;
            }
            if (errorExpected) {
                chai_1.expect.fail(`performQuery resolved when it should have rejected with ${expected}`);
            }
            (0, chai_1.expect)(result).to.have.deep.members(expected);
        }
        before(async function () {
            facade = new InsightFacade_1.default();
            const loadDatasetPromises = [
                facade.addDataset("sections", sections, IInsightFacade_1.InsightDatasetKind.Sections),
                facade.addDataset("rooms", rooms, IInsightFacade_1.InsightDatasetKind.Rooms),
            ];
            try {
                await Promise.all(loadDatasetPromises);
            }
            catch (err) {
                throw new Error(`In PerformQuery Before hook, dataset(s) failed to be added. \n${err}`);
            }
        });
        after(async function () {
            await (0, TestUtil_1.clearDisk)();
        });
        it("[valid/simple.json] SELECT dept, avg WHERE avg > 97", checkQuery);
        it("[invalid/invalid.json] Query missing WHERE", checkQuery);
        it("[valid/complex.json] SELECT dept, id, avg WHERE avg > 90 AND dept = adhe, or avg = 95", checkQuery);
        it("[valid/selectEqual.json] SELECT dept, fail WHERE fail = 97", checkQuery);
        it("[valid/selectLess.json] SELECT dept, avg WHERE avg < 50", checkQuery);
        it("[valid/selectAND.json] SELECT dept, avg including AND", checkQuery);
        it("[valid/selectOR.json] SELECT dept, avg including OR", checkQuery);
        it("[valid/selectNOT.json] SELECT dept, avg including NOT", checkQuery);
        it("[valid/noOrder.json] SELECT dept, avg dont include Order", checkQuery);
        it("[valid/wildcard1.json] SELECT dept, avg WHERE dept is sta*", checkQuery);
        it("[valid/wildcard2.json] SELECT dept, avg WHERE dept is stat", checkQuery);
        it("[valid/wildcard3.json] SELECT dept, avg WHERE dept is *tat", checkQuery);
        it("[valid/wildcard4.json] SELECT dept, avg WHERE dept is *ta*", checkQuery);
        it("[invalid/wildcard5.json] SELECT dept, *", checkQuery);
        it("[invalid/wrongWildcard.json] Query improper *", checkQuery);
        it("[invalid/noColumns.json] Query missing column", checkQuery);
        it("[invalid/wrongOrder.json] Query ORDER not in COLUMNS", checkQuery);
        it("[invalid/noOption.json] Query missing OPTION", checkQuery);
        it("[invalid/invalidColumns.json] Query invalid COLUMNS key", checkQuery);
        it("[invalid/invalidWHERE.json] Query invalid WHERE key", checkQuery);
        it("[invalid/invalidOpWHERE.json] Query invalid WHERE Op", checkQuery);
        it("[invalid/invalidWHEREkey.json] Query invalid WHERE key as string", checkQuery);
        it("[invalid/invalidGT.json] invalid GT", checkQuery);
        it("[invalid/resultTooMuch.json] SELECT dept, avg WHERE avg > 10", checkQuery);
        it("[invalid/resultTooLarge.json] throw error", checkQuery);
        it("[invalid/datasetNotAdded.json] SELECT dept, avg WHERE avg > 98", checkQuery);
        it("[invalid/referManyDataset.json] SELECT dept, avg WHERE avg > 96", checkQuery);
        it("[valid/simpleSORT.json] sort with dir", checkQuery);
        it("[invalid/wrongDir.json] wrong dir", checkQuery);
        it("[valid/complexSORT.json] sort with multiple keys", checkQuery);
        it("[invalid/wrongKeys.json] sort with wrong keys", checkQuery);
        it("[valid/roomTrans.json] transform", checkQuery);
        it("[valid/roomTrans1.json] transform1", checkQuery);
        it("[valid/roomTrans2.json] transform2", checkQuery);
        it("[valid/roomTrans3.json] transform3", checkQuery);
        it("[valid/roomTrans4.json] transform4", checkQuery);
        it("[valid/roomTrans5.json] transform5", checkQuery);
        it("[valid/roomTrans6.json] transform6", checkQuery);
        it("[valid/1900.json] 1900", checkQuery);
        it("[invalid/roomTrans1.json] invalid transform1", checkQuery);
        it("[invalid/roomTrans2.json] invalid transform2", checkQuery);
        it("[invalid/roomTrans3.json] invalid transform3", checkQuery);
        it("[invalid/roomTrans4.json] invalid transform4", checkQuery);
        it("[invalid/roomTrans5.json] invalid transform5", checkQuery);
        it("[invalid/roomTrans6.json] invalid transform6", checkQuery);
        it("[invalid/roomTrans7.json] invalid transform7", checkQuery);
        it("[invalid/roomTrans8.json] invalid transform8", checkQuery);
        it("[invalid/roomTrans9.json] invalid transform9", checkQuery);
        it("[invalid/roomTrans10.json] invalid transform10", checkQuery);
        it("[invalid/roomTrans11.json] invalid transform11", checkQuery);
        it("[invalid/roomTrans12.json] invalid transform12", checkQuery);
        it("[invalid/roomTrans13.json] invalid transform13", checkQuery);
        it("[invalid/roomTrans14.json] invalid transform14", checkQuery);
        it("[invalid/roomTrans15.json] invalid transform15", checkQuery);
        it("[valid/roomTrans7.json] transform7", checkQuery);
    });
    describe("Section Getter Methods", function () {
        it("should return correct uuid", function () {
            (0, chai_1.expect)(section.getUuid()).to.equal("uuid");
        });
        it("should return correct id", function () {
            (0, chai_1.expect)(section.getId()).to.equal("ubc");
        });
        it("should return correct title", function () {
            (0, chai_1.expect)(section.getTitle()).to.equal("testSection");
        });
        it("should return correct instructor", function () {
            (0, chai_1.expect)(section.getInstructor()).to.equal("prof");
        });
        it("should return correct dept", function () {
            (0, chai_1.expect)(section.getDept()).to.equal("cpsc");
        });
        it("should return correct year", function () {
            (0, chai_1.expect)(section.getYear()).to.equal(2020);
        });
        it("should return correct avg", function () {
            (0, chai_1.expect)(section.getAvg()).to.equal(90);
        });
        it("should return correct pass", function () {
            (0, chai_1.expect)(section.getPass()).to.equal(50);
        });
        it("should return correct fail", function () {
            (0, chai_1.expect)(section.getFail()).to.equal(2);
        });
        it("should return correct audit", function () {
            (0, chai_1.expect)(section.getAudit()).to.equal(40);
        });
    });
    describe("Room Getter Methods", function () {
        it("should return correct fullname", function () {
            (0, chai_1.expect)(room.getFullname()).to.equal("Fullname");
        });
        it("should return correct shortname", function () {
            (0, chai_1.expect)(room.getShortname()).to.equal("Shortname");
        });
        it("should return correct number", function () {
            (0, chai_1.expect)(room.getNumber()).to.equal("1012");
        });
        it("should return correct name", function () {
            (0, chai_1.expect)(room.getName()).to.equal("name");
        });
        it("should return correct address", function () {
            (0, chai_1.expect)(room.getAddress()).to.equal("address");
        });
        it("should return correct latitude", function () {
            (0, chai_1.expect)(room.getLat()).to.equal(49.2606);
        });
        it("should return correct longitude", function () {
            (0, chai_1.expect)(room.getLon()).to.equal(-123.249);
        });
        it("should return correct seats", function () {
            (0, chai_1.expect)(room.getSeats()).to.equal(120);
        });
        it("should return correct type", function () {
            (0, chai_1.expect)(room.getType()).to.equal("type");
        });
        it("should return correct furniture", function () {
            (0, chai_1.expect)(room.getFurniture()).to.equal("furniture");
        });
        it("should return correct href", function () {
            (0, chai_1.expect)(room.getHref()).to.equal("href");
        });
    });
});
//# sourceMappingURL=InsightFacade.spec.js.map