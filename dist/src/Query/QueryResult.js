"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryResult = void 0;
class QueryResult {
    static resultQuery(groupedData, options) {
        const selectedData = this.handleColumns(groupedData, options);
        const result = this.handleOrder(selectedData, options);
        return result;
    }
    static handleColumns(groupedData, options) {
        const result = [];
        for (const each of groupedData) {
            const newEntry = {};
            for (const realKey of Object.keys(each)) {
                if (options.COLUMNS.includes(realKey)) {
                    newEntry[realKey] = each[realKey];
                }
            }
            result.push(newEntry);
        }
        return result;
    }
    static handleOrder(selectedData, options) {
        const orderContent = options.SORT;
        if (!orderContent) {
            return selectedData;
        }
        let orderKeys;
        let orderDir;
        if (typeof orderContent === "string") {
            orderKeys = [orderContent];
            orderDir = "UP";
        }
        else {
            orderKeys = orderContent.keys;
            orderDir = orderContent.dir;
        }
        function compare(x, y) {
            let valX;
            let valY;
            let result;
            for (const eachKey of orderKeys) {
                valX = x[eachKey];
                valY = y[eachKey];
                if (valX < valY)
                    result = -1;
                else if (valX > valY)
                    result = 1;
                else
                    result = 0;
                if (result !== 0) {
                    if (orderDir === "UP")
                        return result;
                    else
                        return -result;
                }
            }
            return 0;
        }
        selectedData.sort(compare);
        return selectedData;
    }
}
exports.QueryResult = QueryResult;
//# sourceMappingURL=QueryResult.js.map