"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryFilter = void 0;
const Section_1 = require("../DataSet/Section");
const QueryAST_1 = require("./QueryAST");
const IInsightFacade_1 = require("../controller/IInsightFacade");
class QueryFilter {
    static filterData(where, data) {
        if (Object.keys(where).length === 0) {
            return data;
        }
        const filteredData = [];
        for (const element of data) {
            if (this.recursion(where, element)) {
                filteredData.push(element);
            }
        }
        return filteredData;
    }
    static recursion(where, element) {
        const filterKey = Object.keys(where)[0];
        let strategy;
        if (filterKey === "AND" || filterKey === "OR") {
            strategy = new LogicComparison(filterKey);
        }
        else if (filterKey === "NOT") {
            strategy = new NegationComparison();
        }
        else if (filterKey === "GT" || filterKey === "LT" || filterKey === "EQ") {
            strategy = new MComparison(filterKey);
        }
        else if (filterKey === "IS") {
            strategy = new SComparison();
        }
        else {
            throw new IInsightFacade_1.InsightError("Invalid filter operator.");
        }
        return strategy.apply(where, element);
    }
}
exports.QueryFilter = QueryFilter;
class LogicComparison {
    type;
    constructor(type) {
        this.type = type;
    }
    apply(where, element) {
        const block = where[this.type];
        if (this.type === "AND") {
            for (const each of block) {
                if (!QueryFilter.recursion(each, element)) {
                    return false;
                }
            }
            return true;
        }
        else {
            for (const each of block) {
                if (QueryFilter.recursion(each, element)) {
                    return true;
                }
            }
            return false;
        }
    }
}
class NegationComparison {
    apply(filter, element) {
        return !QueryFilter.recursion(filter.NOT, element);
    }
}
class MComparison {
    type;
    constructor(type) {
        this.type = type;
    }
    apply(filter, element) {
        const block = filter[this.type];
        const key = Object.keys(block)[0];
        const expectNumber = block[key];
        let realNumber;
        if (element instanceof Section_1.Section) {
            realNumber = (0, QueryAST_1.getSectionInfo)(key, element);
        }
        else {
            realNumber = (0, QueryAST_1.getRoomInfo)(key, element);
        }
        if (this.type === "GT") {
            return realNumber > expectNumber;
        }
        else if (this.type === "LT") {
            return realNumber < expectNumber;
        }
        else if (this.type === "EQ") {
            return realNumber === expectNumber;
        }
        else {
            throw new IInsightFacade_1.InsightError("Invalid MComparison operator.");
        }
    }
}
class SComparison {
    apply(filter, element) {
        const block = filter.IS;
        const key = Object.keys(block)[0];
        const expectString = block[key];
        let realString;
        if (element instanceof Section_1.Section) {
            realString = (0, QueryAST_1.getSectionInfo)(key, element);
        }
        else {
            realString = (0, QueryAST_1.getRoomInfo)(key, element);
        }
        if (expectString.startsWith("*") && expectString.endsWith("*")) {
            const inner = expectString.slice(1, -1);
            return realString.includes(inner);
        }
        else if (expectString.startsWith("*")) {
            const inner = expectString.slice(1);
            return realString.endsWith(inner);
        }
        else if (expectString.endsWith("*")) {
            const inner = expectString.slice(0, -1);
            return realString.startsWith(inner);
        }
        else {
            return realString === expectString;
        }
    }
}
//# sourceMappingURL=QueryFilter.js.map