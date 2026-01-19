"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryValidator = void 0;
const IInsightFacade_1 = require("../controller/IInsightFacade");
const SECTIONS_MFIELDS = new Set(["avg", "pass", "fail", "audit", "year"]);
const SECTIONS_SFIELDS = new Set(["dept", "id", "instructor", "title", "uuid"]);
const ROOMS_MFIELDS = new Set(["lat", "lon", "seats"]);
const ROOMS_SFIELDS = new Set(["fullname", "shortname", "number", "name", "address", "type", "furniture", "href"]);
class QueryValidator {
    static validateQuery(query, inMemoryStore) {
        if (!inMemoryStore.has(query.id)) {
            throw new IInsightFacade_1.InsightError("Dataset is not found in the memory store.");
        }
        const dataset = inMemoryStore.get(query.id);
        let kind;
        if (dataset.kind === "section") {
            kind = IInsightFacade_1.InsightDatasetKind.Sections;
        }
        else {
            kind = IInsightFacade_1.InsightDatasetKind.Rooms;
        }
        this.validateTransformations(query, kind);
        this.validateOptions(query, kind);
        this.validateWhereKey(query.where, query.id, kind);
    }
    static validateTransformations(query, kind) {
        if (query.transformations) {
            const transKeys = new Set();
            for (const ele of query.transformations.GROUP) {
                transKeys.add(ele);
                this.validateGeneralKey(ele, query.id, kind);
            }
            for (const ele of query.transformations.APPLY) {
                const applyKey = Object.keys(ele)[0];
                const applyValue = ele[applyKey];
                transKeys.add(applyKey);
                if (applyValue.MAX) {
                    this.validateNumberKey(applyValue.MAX, query.id, kind);
                }
                else if (applyValue.MIN) {
                    this.validateNumberKey(applyValue.MIN, query.id, kind);
                }
                else if (applyValue.AVG) {
                    this.validateNumberKey(applyValue.AVG, query.id, kind);
                }
                else if (applyValue.SUM) {
                    this.validateNumberKey(applyValue.SUM, query.id, kind);
                }
                else if (applyValue.COUNT) {
                    this.validateGeneralKey(applyValue.COUNT, query.id, kind);
                }
            }
            for (const ele of query.options.COLUMNS) {
                if (!transKeys.has(ele)) {
                    throw new IInsightFacade_1.InsightError("all columns must be in group or apply block.");
                }
            }
        }
    }
    static validateOptions(query, kind) {
        for (const key of query.options.COLUMNS) {
            if (query.transformations) {
                if (key.includes("_")) {
                    this.validateGeneralKey(key, query.id, kind);
                }
            }
            else {
                this.validateGeneralKey(key, query.id, kind);
            }
        }
        if (query.options.SORT) {
            if (typeof query.options.SORT === "string") {
                if (!query.options.COLUMNS.includes(query.options.SORT)) {
                    throw new IInsightFacade_1.InsightError("SORT key must be in COLUMNS.");
                }
                if (!query.transformations) {
                    this.validateGeneralKey(query.options.SORT, query.id, kind);
                }
                else {
                    if (query.options.SORT.includes("_")) {
                        this.validateGeneralKey(query.options.SORT, query.id, kind);
                    }
                }
            }
            else {
                for (const key of query.options.SORT.keys) {
                    if (!query.options.COLUMNS.includes(key)) {
                        throw new IInsightFacade_1.InsightError("SORT keys must be in columns.");
                    }
                }
            }
        }
    }
    static validateWhereKey(where, queryID, kind) {
        const filterKeys = Object.keys(where);
        if (filterKeys.length === 0)
            return;
        const filterKey = filterKeys[0];
        const filterValue = where;
        if (filterKey === "AND" || filterKey === "OR") {
            const filterList = filterValue[filterKey];
            for (const subFilter of filterList) {
                this.validateWhereKey(subFilter, queryID, kind);
            }
        }
        else if (filterKey === "GT" || filterKey === "LT" || filterKey === "EQ") {
            const mContent = filterValue[filterKey];
            const mkey = Object.keys(mContent)[0];
            this.validateNumberKey(mkey, queryID, kind);
        }
        else if (filterKey === "IS") {
            const sContent = filterValue.IS;
            const skey = Object.keys(sContent)[0];
            this.validateStringKey(skey, queryID, kind);
        }
        else if (filterKey === "NOT") {
            const negation = filterValue.NOT;
            this.validateWhereKey(negation, queryID, kind);
        }
    }
    static validateGeneralKey(key, queryID, kind) {
        const [id, field] = key.split("_");
        if (id !== queryID) {
            throw new IInsightFacade_1.InsightError("Should only perform on one dataset.");
        }
        if (kind === IInsightFacade_1.InsightDatasetKind.Sections) {
            if (!SECTIONS_SFIELDS.has(field) && !SECTIONS_MFIELDS.has(field)) {
                throw new IInsightFacade_1.InsightError(`${field} should be a sections field.`);
            }
        }
        else {
            if (!ROOMS_SFIELDS.has(field) && !ROOMS_MFIELDS.has(field)) {
                throw new IInsightFacade_1.InsightError(`${field} should be a rooms field.`);
            }
        }
    }
    static validateStringKey(key, queryID, kind) {
        const [id, field] = key.split("_");
        if (id !== queryID) {
            throw new IInsightFacade_1.InsightError("Should only perform on one dataset.");
        }
        if (kind === IInsightFacade_1.InsightDatasetKind.Sections) {
            if (!SECTIONS_SFIELDS.has(field)) {
                throw new IInsightFacade_1.InsightError(`${field} should be a sections string field.`);
            }
        }
        else {
            if (!ROOMS_SFIELDS.has(field)) {
                throw new IInsightFacade_1.InsightError(`${field} should be a rooms string field.`);
            }
        }
    }
    static validateNumberKey(key, queryID, kind) {
        const [id, field] = key.split("_");
        if (id !== queryID) {
            throw new IInsightFacade_1.InsightError("Should only perform on one dataset.");
        }
        if (kind === IInsightFacade_1.InsightDatasetKind.Sections) {
            if (!SECTIONS_MFIELDS.has(field)) {
                throw new IInsightFacade_1.InsightError(`${field} should be a sections number field.`);
            }
        }
        else {
            if (!ROOMS_MFIELDS.has(field)) {
                throw new IInsightFacade_1.InsightError(`${field} should be a rooms number field.`);
            }
        }
    }
}
exports.QueryValidator = QueryValidator;
//# sourceMappingURL=QueryValidator.js.map