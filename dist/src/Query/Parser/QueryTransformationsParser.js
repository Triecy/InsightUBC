"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryTransformationsParser = void 0;
const IInsightFacade_1 = require("../../controller/IInsightFacade");
const QueryParser_1 = require("./QueryParser");
class QueryTransformationsParser {
    static parseTransformations(transformationsContent) {
        const transKeys = Object.keys(transformationsContent);
        if (transKeys.length !== 2 || !transKeys.includes("GROUP") || !transKeys.includes("APPLY")) {
            throw new IInsightFacade_1.InsightError("TRANSFORMATIONS must contain 'GROUP' and 'APPLY' keys.");
        }
        const groupContent = transformationsContent.GROUP;
        const applyContent = transformationsContent.APPLY;
        if (!Array.isArray(groupContent) || groupContent.length === 0) {
            throw new IInsightFacade_1.InsightError("GROUP content must be a non-empty array.");
        }
        const group = this.parseGroup(groupContent);
        if (!Array.isArray(applyContent)) {
            throw new IInsightFacade_1.InsightError("APPLY content must be an array.");
        }
        const apply = this.parseApply(applyContent);
        return { GROUP: group, APPLY: apply };
    }
    static parseGroup(groupContent) {
        for (const g of groupContent) {
            if (typeof g !== "string") {
                throw new IInsightFacade_1.InsightError("GROUP must contain strings");
            }
            QueryParser_1.QueryParser.validateQueryKeyForm(g);
        }
        return groupContent;
    }
    static parseApply(applyContent) {
        const applyKeysContainer = [];
        const apply = [];
        for (const rule of applyContent) {
            if (typeof rule !== "object" || rule === null) {
                throw new IInsightFacade_1.InsightError("APPLY element must be a non-null object.");
            }
            const applyKeys = Object.keys(rule);
            if (applyKeys.length !== 1) {
                throw new IInsightFacade_1.InsightError("APPLYRULE must contain one applyKey.");
            }
            const applyKey = applyKeys[0];
            if (!/^[^_]+$/.test(applyKey)) {
                throw new IInsightFacade_1.InsightError(`Invalid applykey format: ${applyKey}`);
            }
            if (applyKeysContainer.includes(applyKey)) {
                throw new IInsightFacade_1.InsightError("ApplyKeys must be unique.");
            }
            applyKeysContainer.push(applyKey);
            const applyValues = rule[applyKey];
            if (typeof applyValues !== "object" || applyValues === null) {
                throw new IInsightFacade_1.InsightError("applyValues must be non-null object.");
            }
            const applyTokens = Object.keys(applyValues);
            const applyToken = this.parseApplyTokens(applyTokens);
            const applyTokenKey = applyValues[applyToken];
            if (typeof applyTokenKey !== "string" || applyTokenKey === "") {
                throw new IInsightFacade_1.InsightError("apply Key must be a non-empty single string");
            }
            QueryParser_1.QueryParser.validateQueryKeyForm(applyTokenKey);
            apply.push({ [applyKey]: { [applyToken]: applyTokenKey } });
        }
        return apply;
    }
    static parseApplyTokens(applyTokens) {
        if (applyTokens.length !== 1) {
            throw new IInsightFacade_1.InsightError("applyToken must have one value");
        }
        const applyToken = applyTokens[0];
        if (applyToken !== "MAX" &&
            applyToken !== "MIN" &&
            applyToken !== "AVG" &&
            applyToken !== "SUM" &&
            applyToken !== "COUNT") {
            throw new IInsightFacade_1.InsightError("applyToken is invalid.");
        }
        return applyToken;
    }
}
exports.QueryTransformationsParser = QueryTransformationsParser;
//# sourceMappingURL=QueryTransformationsParser.js.map