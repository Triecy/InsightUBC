"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSectionInfo = getSectionInfo;
exports.getRoomInfo = getRoomInfo;
const IInsightFacade_1 = require("../controller/IInsightFacade");
function getSectionInfo(key, section) {
    const field = key.split("_")[1];
    if (field === "uuid") {
        return section.getUuid();
    }
    else if (field === "id") {
        return section.getId();
    }
    else if (field === "title") {
        return section.getTitle();
    }
    else if (field === "instructor") {
        return section.getInstructor();
    }
    else if (field === "dept") {
        return section.getDept();
    }
    else if (field === "year") {
        return section.getYear();
    }
    else if (field === "avg") {
        return section.getAvg();
    }
    else if (field === "pass") {
        return section.getPass();
    }
    else if (field === "fail") {
        return section.getFail();
    }
    else if (field === "audit") {
        return section.getAudit();
    }
    else {
        throw new IInsightFacade_1.InsightError(`Unknown sections field: ${field}`);
    }
}
function getRoomInfo(key, room) {
    const field = key.split("_")[1];
    if (field === "fullname") {
        return room.getFullname();
    }
    else if (field === "shortname") {
        return room.getShortname();
    }
    else if (field === "number") {
        return room.getNumber();
    }
    else if (field === "name") {
        return room.getName();
    }
    else if (field === "address") {
        return room.getAddress();
    }
    else if (field === "type") {
        return room.getType();
    }
    else if (field === "furniture") {
        return room.getFurniture();
    }
    else if (field === "href") {
        return room.getHref();
    }
    else if (field === "lat") {
        return room.getLat();
    }
    else if (field === "lon") {
        return room.getLon();
    }
    else if (field === "seats") {
        return room.getSeats();
    }
    else {
        throw new IInsightFacade_1.InsightError(`Unknown rooms field: ${field}`);
    }
}
//# sourceMappingURL=QueryAST.js.map