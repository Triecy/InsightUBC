"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryTransformer = void 0;
const QueryAST_1 = require("./QueryAST");
const Section_1 = require("../DataSet/Section");
const decimal_js_1 = __importDefault(require("decimal.js"));
class QueryTransformer {
    static transformData(transformations, fData) {
        if (fData.length === 0) {
            return [];
        }
        const result = [];
        const groups = this.group(transformations, fData);
        for (const [groupKey, groupValue] of groups) {
            const attrKeys = transformations.GROUP;
            const keyValues = groupKey.split("+++");
            const resultRow = {};
            for (let i = 0; i < attrKeys.length; i++) {
                const attrKey = attrKeys[i];
                const attrValue = keyValues[i];
                let attrFinal;
                if (this.isStringField(attrKey)) {
                    attrFinal = attrValue;
                }
                else {
                    attrFinal = Number(attrValue);
                }
                resultRow[attrKey] = attrFinal;
            }
            for (const apply of transformations.APPLY) {
                const applyKey = Object.keys(apply)[0];
                const applyValue = apply[applyKey];
                const applyToken = Object.keys(applyValue)[0];
                const applyValueRecord = applyValue;
                const applyTokenTo = applyValueRecord[applyToken];
                const applyResult = this.calculate(applyToken, applyTokenTo, groupValue);
                resultRow[applyKey] = applyResult;
            }
            result.push(resultRow);
        }
        return result;
    }
    static group(transformations, fData) {
        const groups = new Map();
        for (const entry of fData) {
            const realKeys = [];
            let realKey;
            for (const attr of transformations.GROUP) {
                if (entry instanceof Section_1.Section) {
                    realKey = (0, QueryAST_1.getSectionInfo)(attr, entry);
                }
                else {
                    realKey = (0, QueryAST_1.getRoomInfo)(attr, entry);
                }
                if (typeof realKey === "number") {
                    realKey.toString();
                }
                realKeys.push(realKey);
            }
            const realGroupKey = realKeys.join("+++");
            if (!groups.has(realGroupKey)) {
                groups.set(realGroupKey, []);
            }
            groups.get(realGroupKey).push(entry);
        }
        return groups;
    }
    static calculate(token, tokenTo, groupValue) {
        const entryValues = [];
        for (const each of groupValue) {
            let entryValue;
            if (each instanceof Section_1.Section) {
                entryValue = (0, QueryAST_1.getSectionInfo)(tokenTo, each);
            }
            else {
                entryValue = (0, QueryAST_1.getRoomInfo)(tokenTo, each);
            }
            entryValues.push(entryValue);
        }
        return this.handleToken(token, entryValues);
    }
    static handleToken(token, entryValues) {
        let result = 0;
        if (token === "MAX") {
            result = Math.max(...entryValues);
        }
        else if (token === "MIN") {
            result = Math.min(...entryValues);
        }
        else if (token === "COUNT") {
            const uniqueValues = new Set(entryValues);
            result = uniqueValues.size;
        }
        else if (token === "SUM") {
            let total = new decimal_js_1.default(0);
            for (const each of entryValues) {
                const deci = new decimal_js_1.default(each);
                total = total.add(deci);
            }
            result = Number(total.toFixed(2));
        }
        else if (token === "AVG") {
            let total = new decimal_js_1.default(0);
            for (const each of entryValues) {
                const deci = new decimal_js_1.default(each);
                total = total.add(deci);
            }
            const numRows = entryValues.length;
            const avg = total.toNumber() / numRows;
            result = Number(avg.toFixed(2));
        }
        return result;
    }
    static isStringField(key) {
        return (key.includes("_id") ||
            key.includes("_dept") ||
            key.includes("_instructor") ||
            key.includes("_uuid") ||
            key.includes("_title") ||
            key.includes("_number") ||
            key.includes("_name") ||
            key.includes("_address") ||
            key.includes("_fullname") ||
            key.includes("_shortname") ||
            key.includes("_type") ||
            key.includes("_furniture") ||
            key.includes("_href"));
    }
}
exports.QueryTransformer = QueryTransformer;
//# sourceMappingURL=QueryTransformer.js.map