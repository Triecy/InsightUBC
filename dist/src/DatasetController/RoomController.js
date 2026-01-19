"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomController = void 0;
const jszip_1 = __importDefault(require("jszip"));
const fs_extra_1 = __importDefault(require("fs-extra"));
const IInsightFacade_1 = require("../controller/IInsightFacade");
const RoomDataset_1 = require("../DataSet/RoomDataset");
const Room_1 = require("../DataSet/Room");
const parse5_1 = __importDefault(require("parse5"));
class RoomController {
    async addKind(id, content, kind, inMemoryStore) {
        if (kind !== IInsightFacade_1.InsightDatasetKind.Rooms)
            throw new IInsightFacade_1.InsightError("Kind does not matched");
        try {
            const zip = await jszip_1.default.loadAsync(Buffer.from(content, "base64"));
            const indexFile = zip.file("index.htm");
            if (!indexFile)
                throw new IInsightFacade_1.InsightError("No index.htm found in rooms dataset");
            const indexContent = await indexFile.async("string");
            const buildingLinks = this.parseIndexFile(indexContent);
            if (buildingLinks.length === 0)
                throw new IInsightFacade_1.InsightError("No valid building links in index");
            let rooms = [];
            const buildingPromises = buildingLinks.map(async (link) => {
                const cleanHref = link.href.startsWith("./") ? link.href.substring(2) : link.href;
                const buildingFile = zip.file(cleanHref);
                if (!buildingFile)
                    return [];
                const buildingContent = await buildingFile.async("string");
                return await this.parseBuildingFile(buildingContent, link);
            });
            const buildingResults = await Promise.all(buildingPromises);
            rooms = buildingResults.flat();
            if (rooms.length === 0)
                throw new IInsightFacade_1.InsightError("No valid rooms found");
            return await this.writeRooms(id, rooms, kind, inMemoryStore);
        }
        catch (err) {
            throw new IInsightFacade_1.InsightError("Failed to parse rooms dataset: " + err.message);
        }
    }
    parseIndexFile(content) {
        const document = parse5_1.default.parse(content);
        const tables = this.getAllElementsByTag(document, "table");
        const buildingLinks = [];
        for (const table of tables) {
            const rows = this.getAllElementsByTag(table, "tr");
            for (const row of rows) {
                const cells = this.getAllElementsByTag(row, "td");
                let fullName = "";
                let shortName = "";
                let href = "";
                let address = "";
                for (const cell of cells) {
                    const classAttr = this.getAttribute(cell, "class") || "";
                    if (classAttr.includes("views-field views-field-title")) {
                        const a = this.getAllElementsByTag(cell, "a")[0];
                        if (a) {
                            fullName = this.getTextContent(a).trim();
                            href = this.getAttribute(a, "href") || "";
                        }
                    }
                    else if (classAttr.includes("views-field views-field-field-building-code")) {
                        shortName = this.getTextContent(cell).trim();
                    }
                    else if (classAttr.includes("views-field views-field-field-building-address")) {
                        address = this.getTextContent(cell).trim();
                    }
                }
                if (fullName && shortName && href && address) {
                    buildingLinks.push({ fullName, shortName, href, address });
                }
            }
        }
        return buildingLinks;
    }
    async parseBuildingFile(content, buildingInfo) {
        const document = parse5_1.default.parse(content);
        const tables = this.getAllElementsByTag(document, "table");
        const rooms = [];
        const geo = await this.getGeo(buildingInfo.address);
        if (!geo)
            return rooms;
        for (const table of tables) {
            const rows = this.getAllElementsByTag(table, "tr");
            for (const row of rows) {
                const cells = this.getAllElementsByTag(row, "td");
                const hasRequiredFields = this.hasRoomFields(cells);
                if (!hasRequiredFields)
                    continue;
                const room = this.parseRoomRow(row, buildingInfo, geo);
                if (room)
                    rooms.push(room);
            }
        }
        return rooms;
    }
    hasRoomFields(cells) {
        const requiredFields = [
            "views-field views-field-field-room-number",
            "views-field views-field-field-room-capacity",
            "views-field views-field-field-room-furniture",
            "views-field views-field-field-room-type",
        ];
        for (const field of requiredFields) {
            if (!cells.some((c) => {
                const classAttr = this.getAttribute(c, "class") || "";
                return classAttr.includes(field);
            })) {
                return false;
            }
        }
        return true;
    }
    parseRoomRow(row, buildingInfo, geo) {
        const cells = this.getAllElementsByTag(row, "td");
        if (cells.length === 0)
            return null;
        const roomData = { number: "", seats: 0, type: "", furniture: "", href: "" };
        for (const cell of cells) {
            const cls = this.getAttribute(cell, "class") || "";
            const text = this.getTextContent(cell).trim();
            this.extractRoomData(cls, text, cell, roomData);
        }
        if (!roomData.number || isNaN(roomData.seats) || roomData.seats < 0) {
            return null;
        }
        const name = `${buildingInfo.shortName}_${roomData.number}`;
        console.log(roomData.number);
        return new Room_1.Room(buildingInfo.fullName, buildingInfo.shortName, roomData.number, name, buildingInfo.address, geo.lat, geo.lon, roomData.seats, roomData.type, roomData.furniture, roomData.href);
    }
    extractRoomData(classAttr, text, cell, roomData) {
        if (classAttr.includes("views-field views-field-field-room-number")) {
            const aTag = this.getAllElementsByTag(cell, "a")[0];
            if (aTag) {
                roomData.number = this.getTextContent(aTag).trim();
                roomData.href = this.getAttribute(aTag, "href") || "";
            }
        }
        else if (classAttr.includes("views-field views-field-field-room-capacity")) {
            const parsed = Number(text);
            roomData.seats = isNaN(parsed) ? 0 : parsed;
        }
        else if (classAttr.includes("views-field views-field-field-room-furniture")) {
            roomData.furniture = text;
        }
        else if (classAttr.includes("views-field views-field-field-room-type")) {
            roomData.type = text;
        }
    }
    async getGeo(address) {
        const encoded = encodeURIComponent(address);
        const url = `http://cs310.students.cs.ubc.ca:11316/api/v1/project_team038/${encoded}`;
        try {
            const response = await fetch(url);
            if (!response.ok) {
                return null;
            }
            const data = (await response.json());
            if (data.error || data.lat === undefined || data.lon === undefined) {
                return null;
            }
            return { lat: data.lat, lon: data.lon };
        }
        catch {
            return null;
        }
    }
    async writeRooms(id, rooms, kind, inMemoryStore) {
        const insightDataset = { id, numRows: rooms.length, kind };
        const dataSet = new RoomDataset_1.RoomDataset(rooms, insightDataset);
        inMemoryStore.set(id, dataSet);
        const json = {
            insightDataset: dataSet.insightDataset,
            rooms: dataSet.rooms.map((r) => r.toJSON()),
        };
        await fs_extra_1.default.ensureDir("data");
        await fs_extra_1.default.writeFile(`data/${id}.txt`, JSON.stringify(json));
        return Array.from(inMemoryStore.keys());
    }
    getAllElementsByTag(node, tag) {
        let result = [];
        if (node.tagName === tag) {
            result.push(node);
        }
        if (node.childNodes) {
            for (const child of node.childNodes) {
                result = result.concat(this.getAllElementsByTag(child, tag));
            }
        }
        return result;
    }
    getTextContent(node) {
        if (node.nodeName === "#text") {
            return node.value || "";
        }
        if (!node.childNodes) {
            return "";
        }
        let text = "";
        for (const child of node.childNodes) {
            text += this.getTextContent(child);
        }
        return text;
    }
    getAttribute(node, attr) {
        if (!node.attrs)
            return null;
        const found = node.attrs.find((a) => a.name === attr);
        return found ? found.value : null;
    }
    async loadKind(rawData, inMemoryStore) {
        const parsed = JSON.parse(rawData);
        const data = parsed.rooms;
        const insightDataset = parsed.insightDataset;
        const rooms = data.map((r) => {
            const { fullname, shortname, number, name, address, lat, lon, seats, type, furniture, href } = r;
            return new Room_1.Room(fullname, shortname, number, name, address, lat, lon, seats, type, furniture, href);
        });
        const dataSet = new RoomDataset_1.RoomDataset(rooms, insightDataset);
        inMemoryStore.set(insightDataset.id, dataSet);
    }
}
exports.RoomController = RoomController;
//# sourceMappingURL=RoomController.js.map