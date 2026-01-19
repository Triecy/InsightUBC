"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SectionDataset = void 0;
class SectionDataset {
    kind = "section";
    insightDataset;
    sections;
    constructor(sections, insightDataset) {
        this.sections = sections;
        this.insightDataset = insightDataset;
    }
    getEntries() {
        return this.sections;
    }
}
exports.SectionDataset = SectionDataset;
//# sourceMappingURL=SectionDataset.js.map