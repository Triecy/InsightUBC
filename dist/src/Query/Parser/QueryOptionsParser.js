"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryOptionsParser = void 0;
const IInsightFacade_1 = require("../../controller/IInsightFacade");
const QueryParser_1 = require("./QueryParser");
class QueryOptionsParser {
    static parseOptions(optionsContent, transformations) {
        const optionKeys = Object.keys(optionsContent);
        if (!optionKeys.includes("COLUMNS") || (optionKeys.length !== 1 && optionKeys.length !== 2)) {
            throw new IInsightFacade_1.InsightError("OPTIONS content must contain 'COLUMNS' and optionally 'ORDER' keys.");
        }
        const columnsContent = optionsContent.COLUMNS;
        if (!Array.isArray(columnsContent) || columnsContent.length === 0) {
            throw new IInsightFacade_1.InsightError("'COLUMNS' must be a non-empty array.");
        }
        for (const element of columnsContent) {
            if (typeof element !== "string") {
                throw new IInsightFacade_1.InsightError("All elements in 'COLUMNS' must be strings.");
            }
            QueryParser_1.QueryParser.validateOptionsKeyForm(transformations, element);
        }
        const optionsResult = { COLUMNS: columnsContent };
        if (optionKeys.includes("ORDER")) {
            const orderContent = optionsContent.ORDER;
            if (typeof orderContent === "string") {
                QueryParser_1.QueryParser.validateOptionsKeyForm(transformations, orderContent);
                optionsResult.SORT = orderContent;
            }
            else {
                if (typeof orderContent !== "object" || orderContent === null) {
                    throw new IInsightFacade_1.InsightError("order should be a non-null object");
                }
                optionsResult.SORT = this.parseOrderContent(orderContent, transformations);
            }
        }
        return optionsResult;
    }
    static parseOrderContent(orderContent, transformations) {
        const orderKeys = Object.keys(orderContent);
        if (orderKeys.length !== 2 || !orderKeys.includes("dir") || !orderKeys.includes("keys")) {
            throw new IInsightFacade_1.InsightError("Order must have dir and keys");
        }
        const dirContent = orderContent.dir;
        const keysContent = orderContent.keys;
        if (dirContent !== "DOWN" && dirContent !== "UP") {
            throw new IInsightFacade_1.InsightError("Order dir should be either DOWN or UP.");
        }
        if (!Array.isArray(keysContent) || keysContent.length === 0) {
            throw new IInsightFacade_1.InsightError("Order keys should be a non-null array.");
        }
        for (const ele of keysContent) {
            if (typeof ele !== "string") {
                throw new IInsightFacade_1.InsightError("Order Keys must all be strings");
            }
            QueryParser_1.QueryParser.validateOptionsKeyForm(transformations, ele);
        }
        return { dir: dirContent, keys: keysContent };
    }
}
exports.QueryOptionsParser = QueryOptionsParser;
//# sourceMappingURL=QueryOptionsParser.js.map