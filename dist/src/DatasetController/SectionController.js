"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SectionController = void 0;
const jszip_1 = __importDefault(require("jszip"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const IInsightFacade_1 = require("../controller/IInsightFacade");
const Section_1 = require("../DataSet/Section");
const SectionDataset_1 = require("../DataSet/SectionDataset");
class SectionController {
    async addKind(id, content, kind, inMemoryStore) {
        if (kind !== IInsightFacade_1.InsightDatasetKind.Sections)
            throw new IInsightFacade_1.InsightError("Kind does not matched");
        try {
            const zip = await jszip_1.default.loadAsync(Buffer.from(content, "base64"));
            const courseFolder = zip.folder("courses");
            if (!courseFolder)
                throw new IInsightFacade_1.InsightError("No 'courses' folder found");
            let sections = [];
            const promises = [];
            for (const file of Object.values(courseFolder.files)) {
                if (file.name.startsWith("courses/") && !file.dir) {
                    if (!file.name.includes("__MACOSX")) {
                        promises.push(file.async("string"));
                    }
                }
            }
            try {
                const fileStrings = await Promise.all(promises);
                for (const fileString of fileStrings) {
                    const fileContent = JSON.parse(fileString);
                    sections = this.parseSection(fileContent, sections);
                }
                if (sections.length === 0)
                    throw new IInsightFacade_1.InsightError("No valid sections found");
                return await this.writeSection(id, sections, kind, inMemoryStore);
            }
            catch (err) {
                throw new IInsightFacade_1.InsightError("Error parsing course files: " + err);
            }
        }
        catch (err) {
            throw new IInsightFacade_1.InsightError("Failed to parse section dataset: " + err.message);
        }
    }
    parseSection(fileContent, sections) {
        try {
            if (!fileContent?.result || !Array.isArray(fileContent.result)) {
                throw new IInsightFacade_1.InsightError("Invalid JSON structure");
            }
            if (fileContent.result.length === 0) {
                return sections;
            }
            for (const sec of fileContent.result) {
                if (this.checkInvalid(sec)) {
                    continue;
                }
                const OVERALL_YEAR = 1900;
                const yearValue = sec.Section === "overall" ? OVERALL_YEAR : Number(sec.Year);
                const section = new Section_1.Section(sec.id, sec.Course, sec.Title, sec.Professor, sec.Subject, yearValue, sec.Avg, sec.Pass, sec.Fail, sec.Audit);
                sections.push(section);
            }
            return sections;
        }
        catch (err) {
            throw new IInsightFacade_1.InsightError("Invalid course file: " + err.message);
        }
    }
    checkInvalid(sec) {
        return (sec.id === undefined ||
            sec.Course === undefined ||
            sec.Title === undefined ||
            sec.Professor === undefined ||
            sec.Subject === undefined ||
            sec.Year === undefined ||
            sec.Avg === undefined ||
            sec.Pass === undefined ||
            sec.Fail === undefined ||
            sec.Audit === undefined);
    }
    async writeSection(id, sections, kind, inMemoryStore) {
        const insightDataset = { id: id, numRows: sections.length, kind: kind };
        const dataSet = new SectionDataset_1.SectionDataset(sections, insightDataset);
        inMemoryStore.set(id, dataSet);
        const json = {
            insightDataset: dataSet.insightDataset,
            sections: dataSet.sections.map((s) => s.toJSON()),
        };
        await fs_extra_1.default.ensureDir("data");
        await fs_extra_1.default.writeFile("data/" + id + ".txt", JSON.stringify(json));
        return Array.from(inMemoryStore.keys());
    }
    async loadKind(rawData, inMemoryStore) {
        const parsed = JSON.parse(rawData);
        const data = parsed.sections;
        const insightDataset = parsed.insightDataset;
        const sections = data.map((s) => {
            const { uuid, id, title, instructor, dept, year, avg, pass, fail, audit } = s;
            return new Section_1.Section(uuid, id, title, instructor, dept, year, avg, pass, fail, audit);
        });
        const dataSet = new SectionDataset_1.SectionDataset(sections, insightDataset);
        inMemoryStore.set(insightDataset.id, dataSet);
    }
}
exports.SectionController = SectionController;
//# sourceMappingURL=SectionController.js.map