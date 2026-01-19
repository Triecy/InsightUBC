"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomDataset = void 0;
class RoomDataset {
    kind = "room";
    insightDataset;
    rooms;
    constructor(rooms, insightDataset) {
        this.rooms = rooms;
        this.insightDataset = insightDataset;
    }
    getEntries() {
        return this.rooms;
    }
}
exports.RoomDataset = RoomDataset;
//# sourceMappingURL=RoomDataset.js.map