"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryWhereParser = void 0;
const IInsightFacade_1 = require("../../controller/IInsightFacade");
const QueryParser_1 = require("./QueryParser");
class QueryWhereParser {
    static parseWhere(whereContent) {
        const filterContent = whereContent;
        const filterKeys = Object.keys(filterContent);
        if (filterKeys.length === 0) {
            return {};
        }
        if (filterKeys.length !== 1) {
            throw new IInsightFacade_1.InsightError("WHERE should only contain one operator.");
        }
        const filterKey = filterKeys[0];
        const filterValue = filterContent[filterKey];
        if (filterKey === "AND" || filterKey === "OR") {
            return this.parseLogicComparison(filterKey, filterValue);
        }
        if (filterKey === "GT" || filterKey === "LT" || filterKey === "EQ") {
            return this.parseMComparison(filterKey, filterValue);
        }
        if (filterKey === "IS") {
            return this.parseSComparison(filterValue);
        }
        if (filterKey === "NOT") {
            return this.parseNegation(filterValue);
        }
        throw new IInsightFacade_1.InsightError("The 'WHERE' operator is invalid.");
    }
    static parseLogicComparison(filterKey, filterValue) {
        if (!Array.isArray(filterValue) || filterValue.length === 0) {
            throw new IInsightFacade_1.InsightError("'COLOMNS' content must be a non-empty array for a logic comparison.");
        }
        const subFilters = [];
        for (const subFilterValue of filterValue) {
            if (subFilterValue === null || typeof subFilterValue !== "object") {
                throw new IInsightFacade_1.InsightError("Each element must be a non-null object in logic comparison.");
            }
            subFilters.push(this.parseWhere(subFilterValue));
        }
        return { [filterKey]: subFilters };
    }
    static parseSComparison(filterValue) {
        if (typeof filterValue !== "object" || filterValue === null) {
            throw new IInsightFacade_1.InsightError(`IS content must be a non-null object.`);
        }
        const Iskeys = Object.keys(filterValue);
        if (Iskeys.length !== 1) {
            throw new IInsightFacade_1.InsightError(`IS content must contain exactly one key.`);
        }
        const Iskey = Iskeys[0];
        QueryParser_1.QueryParser.validateQueryKeyForm(Iskey);
        const IsValue = filterValue;
        const IsContent = IsValue[Iskey];
        if (typeof IsContent !== "string") {
            throw new IInsightFacade_1.InsightError("The value of IS must be a string.");
        }
        const numAsterisks = IsContent.split("*").length - 1;
        if (numAsterisks > 0) {
            if (numAsterisks === 1) {
                if (!IsContent.startsWith("*") && !IsContent.endsWith("*")) {
                    throw new IInsightFacade_1.InsightError("* must be either at the start or the end.");
                }
            }
            else if (numAsterisks === 2) {
                if (!(IsContent.startsWith("*") && IsContent.endsWith("*"))) {
                    throw new IInsightFacade_1.InsightError("* must be both at the start and the end.");
                }
            }
            else {
                throw new IInsightFacade_1.InsightError("SComparison can have at most two '*' wildcards");
            }
        }
        const skeyContent = { [Iskey]: IsContent };
        return { IS: skeyContent };
    }
    static parseMComparison(filterKey, filterValue) {
        if (typeof filterValue !== "object" || filterValue === null) {
            throw new IInsightFacade_1.InsightError(`${filterValue} content must be a non-null object.`);
        }
        const Mkeys = Object.keys(filterValue);
        if (Mkeys.length !== 1) {
            throw new IInsightFacade_1.InsightError("MComparison can also have one key.");
        }
        const Mkey = Mkeys[0];
        QueryParser_1.QueryParser.validateQueryKeyForm(Mkey);
        const MValue = filterValue;
        const MContent = MValue[Mkey];
        if (typeof MContent !== "number") {
            throw new IInsightFacade_1.InsightError(`The value of ${Mkey} must be a number.`);
        }
        const mkeyContent = { [Mkey]: MContent };
        return { [filterKey]: mkeyContent };
    }
    static parseNegation(filterValue) {
        if (typeof filterValue !== "object" || filterValue === null) {
            throw new IInsightFacade_1.InsightError("NOT content must be a non-null object.");
        }
        const notKey = Object.keys(filterValue);
        if (notKey.length !== 1) {
            throw new IInsightFacade_1.InsightError("NOT must contain a single filter.");
        }
        const notResult = this.parseWhere(filterValue);
        return { NOT: notResult };
    }
}
exports.QueryWhereParser = QueryWhereParser;
//# sourceMappingURL=QueryWhereParser.js.map