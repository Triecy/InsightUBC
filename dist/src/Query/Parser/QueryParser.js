"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryParser = void 0;
const IInsightFacade_1 = require("../../controller/IInsightFacade");
const QueryWhereParser_1 = require("./QueryWhereParser");
const QueryTransformationsParser_1 = require("./QueryTransformationsParser");
const QueryOptionsParser_1 = require("./QueryOptionsParser");
const SHORT_KEY_LENGTH = 2;
const LONG_KEY_LENGTH = 3;
class QueryParser {
    static parseQuery(query) {
        if (typeof query !== "object" || query === null) {
            throw new IInsightFacade_1.InsightError("Query should be a non-null object.");
        }
        const keys = Object.keys(query);
        this.validateQueryKeys(keys);
        const whereContent = query.WHERE;
        const optionsContent = query.OPTIONS;
        if (typeof whereContent !== "object" || whereContent === null) {
            throw new IInsightFacade_1.InsightError("'WHERE' content must be a non-null object.");
        }
        if (typeof optionsContent !== "object" || optionsContent === null) {
            throw new IInsightFacade_1.InsightError("'OPTIONS' content must be a non-null object.");
        }
        let transformations;
        if (keys.includes("TRANSFORMATIONS")) {
            const transformationsContent = query.TRANSFORMATIONS;
            if (typeof transformationsContent !== "object" || transformationsContent === null) {
                throw new IInsightFacade_1.InsightError("'TRANSFORMATIONS' content must be a non-null object.");
            }
            transformations = QueryTransformationsParser_1.QueryTransformationsParser.parseTransformations(transformationsContent);
        }
        else {
            transformations = undefined;
        }
        const options = QueryOptionsParser_1.QueryOptionsParser.parseOptions(optionsContent, transformations);
        const where = QueryWhereParser_1.QueryWhereParser.parseWhere(whereContent);
        const id = this.parseID(where, options, transformations);
        return { id, where, options, transformations };
    }
    static validateQueryKeys(keys) {
        if (keys.length !== SHORT_KEY_LENGTH && keys.length !== LONG_KEY_LENGTH) {
            throw new IInsightFacade_1.InsightError("Query must have 2 or 3 keys.");
        }
        if (!keys.includes("WHERE") || !keys.includes("OPTIONS")) {
            throw new IInsightFacade_1.InsightError("Query must contain 'WHERE' and 'OPTIONS' keys.");
        }
        if (keys.length === LONG_KEY_LENGTH && !keys.includes("TRANSFORMATIONS")) {
            throw new IInsightFacade_1.InsightError("Query must contain 'TRANSFORMATIONS' key.");
        }
    }
    static validateQueryKeyForm(key) {
        if (!key.includes("_") || key.endsWith("_") || key.startsWith("_")) {
            throw new IInsightFacade_1.InsightError(`Invalid key format ${key}, since keys must be idstring_field.`);
        }
        const keyParts = key.split("_");
        if (keyParts.length !== 2) {
            throw new IInsightFacade_1.InsightError("Keys must contain exactly 2 parts and 1 underscore like idstring_field.");
        }
    }
    static validateOptionsKeyForm(transformations, element) {
        if (!transformations) {
            this.validateQueryKeyForm(element);
        }
        else {
            if (element.includes("_")) {
                this.validateQueryKeyForm(element);
            }
            else {
                if (!/^[^_]+$/.test(element)) {
                    throw new IInsightFacade_1.InsightError(`Invalid element in COLUMNS ${element}`);
                }
            }
        }
    }
    static parseID(where, options, transformations) {
        const queryKeys = new Set();
        this.getWhereQueryKey(where, queryKeys);
        this.getOptionsKey(options, queryKeys);
        this.getTransformationsKey(transformations, queryKeys);
        if (queryKeys.size === 0) {
            throw new IInsightFacade_1.InsightError("No keys for the dataset.");
        }
        const ids = new Set();
        for (const key of queryKeys) {
            if (key.includes("_")) {
                this.validateQueryKeyForm(key);
                const id = key.split("_")[0];
                ids.add(id);
            }
        }
        if (ids.size > 1) {
            throw new IInsightFacade_1.InsightError("Cannot perform query on multiple datasets.");
        }
        if (ids.size === 0) {
            throw new IInsightFacade_1.InsightError("Cannot get a valid dataset ID from the keys.");
        }
        let datasetID = "";
        for (const id of ids) {
            datasetID = id;
            break;
        }
        return datasetID;
    }
    static getWhereQueryKey(where, queryKeys) {
        const filterKeys = Object.keys(where);
        if (filterKeys.length === 0)
            return;
        const filterKey = filterKeys[0];
        if (filterKey === "AND" || filterKey === "OR") {
            const filterList = where[filterKey];
            if (filterList) {
                for (const subFilter of filterList) {
                    this.getWhereQueryKey(subFilter, queryKeys);
                }
            }
        }
        else if (filterKey === "NOT") {
            const notFilter = where.NOT;
            this.getWhereQueryKey(notFilter, queryKeys);
        }
        else if (filterKey === "GT" || filterKey === "LT" || filterKey === "EQ") {
            const mContent = where[filterKey];
            if (mContent) {
                const mkey = Object.keys(mContent)[0];
                queryKeys.add(mkey);
            }
        }
        else if (filterKey === "IS") {
            const sContent = where.IS;
            const skey = Object.keys(sContent)[0];
            queryKeys.add(skey);
        }
        else {
            throw new IInsightFacade_1.InsightError("Invalid filter Key.");
        }
    }
    static getOptionsKey(options, queryKeys) {
        for (const element of options.COLUMNS) {
            queryKeys.add(element);
        }
        if (options.SORT) {
            if (typeof options.SORT === "string") {
                queryKeys.add(options.SORT);
            }
            else {
                for (const element of options.SORT.keys) {
                    queryKeys.add(element);
                }
            }
        }
    }
    static getTransformationsKey(transformations, queryKeys) {
        if (transformations) {
            for (const element of transformations.GROUP) {
                queryKeys.add(element);
            }
            for (const element of transformations.APPLY) {
                const applyKeys = Object.keys(element);
                const applyKey = applyKeys[0];
                const applyValue = element[applyKey];
                if (applyValue.AVG) {
                    queryKeys.add(applyValue.AVG);
                }
                else if (applyValue.MIN) {
                    queryKeys.add(applyValue.MIN);
                }
                else if (applyValue.MAX) {
                    queryKeys.add(applyValue.MAX);
                }
                else if (applyValue.SUM) {
                    queryKeys.add(applyValue.SUM);
                }
                else if (applyValue.COUNT) {
                    queryKeys.add(applyValue.COUNT);
                }
            }
        }
    }
}
exports.QueryParser = QueryParser;
//# sourceMappingURL=QueryParser.js.map